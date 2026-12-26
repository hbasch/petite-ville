// Essai de la fonction « ecoute » (Cloudflare, Google, puis ElevenLabs), sans rien dépenser : la vraie fonction, de faux services, un faux Supabase.
// node outils/tests/ecoute_services.mjs   (Node 22.13 ou plus récent)
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { stripTypeScriptTypes } from 'node:module'; import { pathToFileURL } from 'node:url';
const src = readFileSync(new URL('../../supabase/functions/ecoute/index.ts', import.meta.url), 'utf8').replace(/^import .*supabase-js.*$/m, 'const createClient = globalThis.FAUX_SB;');
const env = { SUPABASE_URL: 'http://sb', SUPABASE_ANON_KEY: 'pub', ELEVENLABS_URL: 'http://el', GEMINI_URL: 'http://g', CLOUDFLARE_URL: 'http://cf' }; let servir, appels = [], recu = null, cf = 200, g = 200, el = 200, mal = 0;
globalThis.Deno = { env: { get: k => env[k] }, serve: f => { servir = f; } };
globalThis.FAUX_SB = () => ({ auth: { getUser: async () => ({ data: { user: { id: 'x' } } }) }, rpc: async () => ({ data: 1 }) });
const non = (st, m = 'non') => new Response(JSON.stringify({ error: { message: m } }), { status: st });
globalThis.fetch = async (u, o) => {
  if (u === 'http://cf/client/v4/accounts/abc/ai/run/@cf/openai/whisper-large-v3-turbo') { appels.push('cloudflare'); recu = { cle: o.headers.Authorization, ...JSON.parse(o.body) }; return cf === 200 ? Response.json({ result: { text: ' Bonjour, madame.' }, success: true, errors: [] }) : cf === 'fini' ? new Response('{"errors":[{"code":3036,"message":"you have used up your daily free allocation of 10,000 neurons"}],"success":false}', { status: 429 }) : non(cf); }
  if (u === 'http://g/v1beta/interactions') { appels.push('google'); recu = { cle: o.headers['x-goog-api-key'], ...JSON.parse(o.body) }; if (g === 'coupé') throw new Error('délai dépassé'); if (g === 'fausse clé') return non(400, 'API_KEY_INVALID'); return g === 200 ? Response.json({ id: 'i', status: 'completed', steps: [{ type: 'model_output', content: [{ type: 'text', text: 'Bonjour,' }, { type: 'text', text: ' madame.' }] }] }) : non(g); }
  if (u === 'http://el/v1/speech-to-text') { const plein = o.body.has('no_verbatim'); appels.push('eleven' + (plein ? '' : '-simple')); return el === 200 || (el === 422 && !plein) ? Response.json({ text: ' bonjour ' }) : non(el); }
  throw new Error('adresse inconnue ' + u);
};
console.error = console.warn = (...x) => { if (/cle-/.test(x.join(' '))) { mal++; console.log('RATÉ  une clé dans le journal'); } };
const f = join(mkdtempSync(join(tmpdir(), 'ecoute-')), 'f.mjs'); writeFileSync(f, stripTypeScriptTypes(src)); await import(pathToFileURL(f));
const parler = async (lang = 'fr', type = 'audio/webm;codecs=opus', origin = 'https://hadrienbasch.com') => { appels = []; const d = new FormData(); d.append('file', new File([new Uint8Array(2000).fill(7)], 'voix.webm', { type })); d.append('lang', lang); d.append('terms', '["bonjour madame"]'); const r = await servir(new Request('http://f/ecoute', { method: 'POST', headers: { origin, authorization: 'Bearer j' }, body: d })); return r.status + ' ' + JSON.stringify(await r.json()) + ' ' + appels.join('>'); };
const vrai = (n, r, re) => { const ok = re.test(r); if (!ok) mal++; console.log(ok ? 'ok   ' : 'RATÉ ', n, '|', r); };
let avance = 0; const vraiDate = Date.now; Date.now = () => vraiDate() + avance; const plusTard = () => { avance += 11 * 60e3; };
vrai('aucune clé', await parler(), /^500 .*key/);
env.ELEVENLABS_API_KEY = 'cle-el'; vrai('ElevenLabs seul, comme avant', await parler(), /^200 .*bonjour.* eleven$/);
el = 422; vrai('réglage refusé puis accepté', await parler(), /^200 .* eleven>eleven-simple$/); el = 401; vrai('ElevenLabs seul, vide', await parler(), /^502 .*401.* eleven$/); plusTard();
env.GEMINI_API_KEY = 'cle-g\n'; vrai('Google d’abord', await parler(), /^200 .*Bonjour, madame\.".*google.* google$/);
vrai('la demande faite à Google', JSON.stringify({ ...recu, input: recu.input.map(i => ({ ...i, data: Buffer.from(i.data, 'base64').length })) }), /"cle":"cle-g","model":"gemini-transcribe-1","store":false,"input":\[\{"type":"audio","mime_type":"audio\/webm","data":2000\}\].*"language_codes":\["fr-FR"\],"custom_vocabulary":\["bonjour madame"\]/);
for (const [l, c] of Object.entries({ en: 'en-GB', es: 'es-419', it: 'it-IT', sv: 'sv-SE', tr: 'tr-TR', pt: 'pt-BR', ja: 'ja-JP', zh: 'cmn-Hans-CN' })) { await parler(l, 'audio/mp4'); vrai('langue ' + l + ', son d’iPhone', recu.generation_config.transcription_config.language_codes[0] + ' ' + recu.input[0].mime_type, new RegExp('^' + c + ' audio/m4a$')); }
el = 200; g = 'coupé'; vrai('Google muet : ElevenLabs prend la phrase', await parler(), /^200 .* google>eleven$/);
g = 'fausse clé'; vrai('clé Google refusée', await parler(), /^200 .* google>eleven$/); vrai('puis Google est laissé de côté', await parler(), /^200 .* eleven$/);
el = 401; vrai('les deux refusent', await parler(), /^502 .* eleven>google$/); plusTard(); g = 429; vrai('un refus passager l’emporte', await parler(), /^502 .*429.* google>eleven$/);
plusTard(); g = 200; vrai('Google revient', await parler(), /^200 .* google$/); vrai('autre site refusé', await parler('fr', 'audio/webm', 'https://exemple.fr'), /^403/);
delete env.GEMINI_API_KEY; el = 200; plusTard(); env.CLOUDFLARE_API_TOKEN = 'cle-cf\n'; env.CLOUDFLARE_ACCOUNT_ID = ' abc ';
vrai('Cloudflare d’abord', await parler('zh', 'audio/mp4'), /^200 .*Bonjour, madame\.".*"par":"cloudflare","ms":\d+.* cloudflare$/);
vrai('la demande faite à Cloudflare', JSON.stringify({ ...recu, audio: Buffer.from(recu.audio, 'base64').length }), /"cle":"Bearer cle-cf","audio":2000,"language":"zh"/);
cf = 'fini'; vrai('part gratuite finie : ElevenLabs prend la phrase', await parler(), /^200 .* cloudflare>eleven$/); vrai('puis directement', await parler(), /^200 .* eleven$/); el = 401; vrai('tout est vide : le jeu passe au navigateur', await parler(), /^502 .* eleven>cloudflare$/);
avance += 31 * 60e3; cf = 200; vrai('Cloudflare revient', await parler(), /^200 .* cloudflare$/); avance += 31 * 60e3; cf = 403; el = 200; vrai('clé Cloudflare refusée', await parler(), /^200 .* cloudflare>eleven$/);
console.log(mal ? mal + ' raté(s)' : 'tout passe'); process.exit(mal ? 1 : 0);
