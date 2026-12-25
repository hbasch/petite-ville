// Essai de la fonction « ecoute » avec deux comptes ElevenLabs, sans rien dépenser : la vraie fonction, un faux ElevenLabs, un faux Supabase.
// node outils/tests/ecoute_comptes.mjs   (Node 22.6 ou plus récent)
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { stripTypeScriptTypes } from 'node:module'; import { pathToFileURL } from 'node:url';
const src = readFileSync(new URL('../../supabase/functions/ecoute/index.ts', import.meta.url), 'utf8').replace(/^import .*supabase-js.*$/m, 'const createClient = globalThis.FAUX_SB;');
const env = { SUPABASE_URL: 'http://sb', SUPABASE_ANON_KEY: 'pub', ELEVENLABS_URL: 'http://el' }; let servir, appels = [], compte = {}, mal = 0;
globalThis.Deno = { env: { get: k => env[k] }, serve: f => { servir = f; } };
globalThis.FAUX_SB = () => ({ auth: { getUser: async () => ({ data: { user: { id: 'x' } } }) }, rpc: async () => ({ data: 1 }) });
globalThis.fetch = async (u, o) => { const k = o.headers['xi-api-key'], s = compte[k]; appels.push(k + (o.body.has('no_verbatim') ? '' : '-simple')); const st = typeof s === 'function' ? s(o) : s; return st === 200 ? Response.json({ text: ' bonjour ', audio_duration_secs: 1 }) : new Response('{"detail":"non"}', { status: st }); };
const muet = f => async (...a) => { const e = console.error, w = console.warn; console.error = console.warn = (...x) => { if (x.join(' ').includes('cle')) { mal++; console.log('RATÉ  une clé dans le journal'); } }; try { return await f(...a); } finally { console.error = e; console.warn = w; } };
const f = join(mkdtempSync(join(tmpdir(), 'ecoute-')), 'f.mjs'); writeFileSync(f, stripTypeScriptTypes(src)); await import(pathToFileURL(f));
const parler = muet(async () => { appels = []; const d = new FormData(); d.append('file', new File([new Uint8Array(2000)], 'voix.webm')); d.append('lang', 'fr'); d.append('terms', '["bonjour"]'); const r = await servir(new Request('http://f/ecoute', { method: 'POST', headers: { origin: 'https://hadrienbasch.com', authorization: 'Bearer j' }, body: d })); return r.status + ' ' + JSON.stringify(await r.json()) + ' ' + appels.join('>'); });
const vrai = (n, r, re) => { const ok = re.test(r); if (!ok) mal++; console.log(ok ? 'ok   ' : 'RATÉ ', n, '|', r); };
vrai('aucune clé', await parler(), /^500 .*key/);
env.ELEVENLABS_API_KEY = 'cle1'; compte = { cle1: 200, cle2: 200 }; vrai('une seule clé', await parler(), /^200 .*bonjour.* cle1$/);
compte.cle1 = 401; vrai('une seule clé, vide', await parler(), /^502 .*401.* cle1$/);
env.ELEVENLABS_API_KEY_2 = 'cle2\n'; vrai('le premier est en pause : le second répond tout de suite', await parler(), /^200 .* cle2$/);
compte.cle2 = 402; vrai('les deux sont vides', await parler(), /^502 .*401.* cle2>cle1$/);
compte.cle1 = 200; vrai('le premier est revenu avant la fin de la pause', await parler(), /^200 .* cle1$/);
compte.cle1 = 401; compte.cle2 = 200; vrai('bascule dans la même phrase', await parler(), /^200 .* cle1>cle2$|^200 .* cle1$/); if (appels.join('>') !== 'cle1>cle2') vrai('bascule', appels.join('>'), /^cle1>cle2$/);
const vraiDate = Date.now; Date.now = () => vraiDate() + 11 * 60e3; compte.cle1 = 500; vrai('panne chez ElevenLabs : on n’essaie pas l’autre', await parler(), /^502 .*500.* cle1$/);
compte.cle1 = o => o.body.has('no_verbatim') ? 422 : 200; vrai('réglage refusé puis accepté', await parler(), /^200 .* cle1>cle1-simple$/);
compte.cle1 = 429; vrai('trop de demandes : l’autre compte', await parler(), /^200 .* cle1>cle2$/);
console.log(mal ? mal + ' raté(s)' : 'tout passe'); process.exit(mal ? 1 : 0);
