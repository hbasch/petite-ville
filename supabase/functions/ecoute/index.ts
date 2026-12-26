// Chatterville · fonction Supabase « ecoute »
// Reçoit un court enregistrement de la voix du joueur, le fait reconnaître et renvoie le texte.
// Les clés restent ici, dans les secrets Supabase : jamais dans la page.
//
// Trois services, dans cet ordre ; seuls ceux dont la clé est posée servent :
//   1. Cloudflare Workers AI, Whisper large v3 turbo (choix de l'utilisateur, 25/12) : secrets CLOUDFLARE_ACCOUNT_ID et CLOUDFLARE_API_TOKEN ;
//      gratuit jusqu'à 10 000 « neurons » par jour, environ 2 500 phrases ; au-delà, l'offre gratuite refuse et la phrase part chez le suivant ;
//   2. Google, Gemini Transcribe : secret GEMINI_API_KEY ;
//   3. ElevenLabs, Scribe v2 : secret ELEVENLABS_API_KEY.
// Quand l'un refuse (clé, crédits, panne), la même phrase part aussitôt chez le suivant, et le service refusé est laissé de côté
// quelques minutes. Sans les nouvelles clés, tout marche comme avant.
//
// Garde-fous : seul le site du jeu peut appeler (origine), le joueur doit avoir une session Supabase (compte ou invité anonyme),
// 600 Ko au plus par extrait (≈ 15 s), 400 extraits par joueur et par jour (table stt_usage, voir supabase/sql/ecoute.sql).
// Plafond ultime : la limite de crédits posée sur la clé dans ElevenLabs, et le plafond de dépense du projet dans Google AI Studio.
//
// Mise en ligne : Supabase → Edge Functions → « ecoute », vérification JWT désactivée (on vérifie la session ici).

import { createClient } from 'npm:@supabase/supabase-js@2';
import { Buffer } from 'node:buffer';

const ORIGINS = ['https://hbasch.github.io', 'https://hadrienbasch.com', 'https://www.hadrienbasch.com', 'https://chatterville.com', 'https://www.chatterville.com', 'http://localhost', 'http://127.0.0.1', 'http://pv.test']; /* (30/11) chatterville.com prévu ; (11/12) hadrienbasch.com ajouté : le site y redirige, le micro ElevenLabs y était refusé (Firefox retombait sur son téléchargement de 140 Mo) */
const MAX_BYTES = 600_000;
const MAX_PER_DAY = 400;
const EL_URL = Deno.env.get('ELEVENLABS_URL') || 'https://api.elevenlabs.io'; // remplaçables pour les tests locaux
const CF_URL = Deno.env.get('CLOUDFLARE_URL') || 'https://api.cloudflare.com';
const G_URL = Deno.env.get('GEMINI_URL') || 'https://generativelanguage.googleapis.com';

/* une phrase à reconnaître : l'extrait, le code court de la langue (« fr ») et les réponses attendues, qui aident la reconnaissance */
type Phrase = { file: File; lang: string; terms: string[] };

const base64 = async (file: File) => Buffer.from(await file.arrayBuffer()).toString('base64');

/* ---------- Cloudflare : https://developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo ---------- */
async function cloudflare(key: string, { file, lang, terms }: Phrase): Promise<Response> {
  return await fetch(`${CF_URL}/client/v4/accounts/${(Deno.env.get('CLOUDFLARE_ACCOUNT_ID') || '').trim()}/ai/run/@cf/openai/whisper-large-v3-turbo`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(7000),
    // les réponses attendues servent de contexte : Whisper en garde l'orthographe et les prénoms. Une seule phrase courte : rien à enchaîner, et une seule piste suivie (beam_size), pour répondre plus vite.
    body: JSON.stringify({ audio: await base64(file), language: lang, initial_prompt: terms.join('. ').slice(0, 400), condition_on_previous_text: false, beam_size: 1 }),
  });
}

/* ---------- Google : https://aistudio.google.com/docs/transcribe ---------- */
const PAYS: Record<string, string> = { en: 'en-GB', es: 'es-419', fr: 'fr-FR', it: 'it-IT', ja: 'ja-JP', pl: 'pl-PL', pt: 'pt-BR', sv: 'sv-SE', tr: 'tr-TR', zh: 'cmn-Hans-CN' };
async function google(key: string, { file, lang, terms }: Phrase): Promise<Response> {
  let type = (file.type || 'audio/webm').split(';')[0].replace(/^video\//, 'audio/');
  if (type === 'audio/mp4') type = 'audio/m4a'; // Safari : même format, Google ne connaît que ce nom
  return await fetch(G_URL + '/v1beta/interactions', {
    method: 'POST',
    headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(7000),
    body: JSON.stringify({
      model: 'gemini-transcribe-1',
      store: false, // Google ne garde pas l'échange
      input: [{ type: 'audio', mime_type: type, data: await base64(file) }],
      generation_config: { transcription_config: { language_codes: PAYS[lang] ? [PAYS[lang]] : [], custom_vocabulary: terms } },
    }),
  });
}
// deno-lint-ignore no-explicit-any
const texteGoogle = (d: any) => (d.steps || []).filter((e: any) => e.type === 'model_output').flatMap((e: any) => e.content || []).map((c: any) => c.text || '').join(' ');

/* ---------- ElevenLabs ---------- */
async function elevenlabs(key: string, { file, lang, terms }: Phrase): Promise<Response> {
  const send = (full: boolean) => {
    const fd = new FormData();
    fd.append('model_id', 'scribe_v2');
    fd.append('file', file, file.name || 'voix.webm');
    fd.append('language_code', lang);
    fd.append('tag_audio_events', 'false');
    if (full) {
      fd.append('no_verbatim', 'true');
      terms.forEach((t) => fd.append('keyterms', t));
    }
    return fetch(EL_URL + '/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': key }, body: fd, signal: AbortSignal.timeout(7000) });
  };
  const r = await send(true);
  if (r.status !== 422) return r;
  // 422 = réglage refusé (mots-clés, no_verbatim) : pas facturé, on réessaie au plus simple
  console.warn('réglages refusés :', (await r.text()).slice(0, 300));
  return await send(false);
}

const SERVICES = [
  // deno-lint-ignore no-explicit-any
  { nom: 'cloudflare', secret: 'CLOUDFLARE_API_TOKEN', envoyer: cloudflare, lire: (d: any) => String(d.result?.text || '') },
  { nom: 'google', secret: 'GEMINI_API_KEY', envoyer: google, lire: texteGoogle },
  // deno-lint-ignore no-explicit-any
  { nom: 'elevenlabs', secret: 'ELEVENLABS_API_KEY', envoyer: elevenlabs, lire: (d: any) => String(d.text || '') },
];
/* jusqu'à quand chaque service est laissé de côté après un refus (en ms) : longtemps si la clé ou les crédits sont en cause, peu si c'est passager */
const repos = new Map<string, number>();
const pause = (status: number, corps: string) => [401, 402, 403].includes(status) || /API_KEY/.test(corps) ? 10 * 60_000 : /\b3036\b/.test(corps) ? 30 * 60_000 : status === 429 ? 60_000 : 0; // 3036 : la part gratuite du jour chez Cloudflare est finie, elle revient à minuit (heure universelle)

function corsFor(origin: string) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') || '';
  const okOrigin = ORIGINS.some((o) => origin === o || origin.startsWith(o + ':'));
  const cors = corsFor(okOrigin ? origin : ORIGINS[0]);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!okOrigin) return json(403, { error: 'origin' });

  // 1. qui parle ? (compte ou invité anonyme ; la session est vérifiée par le serveur d'authentification)
  const auth = req.headers.get('authorization') || '';
  const pub = Deno.env.get('SUPABASE_ANON_KEY') || req.headers.get('apikey') || '';
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, pub, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: who, error: whoErr } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ''));
  if (whoErr || !who?.user) return json(401, { error: 'auth' });

  // 2. l'extrait
  let form: FormData;
  try { form = await req.formData(); } catch { return json(400, { error: 'form' }); }
  const file = form.get('file');
  if (!(file instanceof File) || file.size < 800) return json(400, { error: 'file' });
  if (file.size > MAX_BYTES) return json(413, { error: 'big' });

  // 3. quota du jour (si la table manque, on laisse passer et on le note dans les journaux)
  const { data: n, error: qErr } = await sb.rpc('stt_bump', { b: file.size });
  if (qErr) console.error('quota indisponible :', qErr.message);
  else if (typeof n === 'number' && n > MAX_PER_DAY) return json(429, { error: 'quota' });

  // 4. la reconnaissance
  const services = SERVICES.map((s) => ({ ...s, key: (Deno.env.get(s.secret) || '').trim() })).filter((s) => s.key);
  if (!services.length) return json(500, { error: 'key' });
  const lang = String(form.get('lang') || 'en').toLowerCase().replace(/[^a-z]/g, '').slice(0, 3) || 'en';
  let terms: string[] = [];
  try { const t = JSON.parse(String(form.get('terms') || '[]')); if (Array.isArray(t)) terms = t; } catch { /* aucun */ }
  terms = [...new Set(terms.map((t) => String(t).replace(/\s+/g, ' ').trim()))]
    .filter((t) => t && t.length <= 50 && t.split(' ').length <= 5).slice(0, 100);

  /* les services laissés de côté passent en dernier : si tous le sont, on réessaie quand même */
  const libre = (nom: string) => (repos.get(nom) || 0) <= Date.now();
  const refus: number[] = [];
  for (const s of [...services.filter((s) => libre(s.nom)), ...services.filter((s) => !libre(s.nom))]) {
    const t0 = Date.now();
    try {
      const r = await s.envoyer(s.key, { file, lang, terms });
      if (r.ok) {
        const text = s.lire(await r.json()).replace(/\s+/g, ' ').trim();
        repos.delete(s.nom);
        return json(200, { text, par: s.nom, ms: Date.now() - t0, n });
      }
      const corps = (await r.text()).slice(0, 300);
      console.error(s.nom, r.status, corps);
      repos.set(s.nom, Date.now() + pause(r.status, corps));
      refus.push(r.status);
    } catch (e) {
      console.error(s.nom, 'ne répond pas :', (e as Error).message);
      refus.push(504);
    }
  }
  // un refus passager compte plus qu'un compte vide : la page réessaiera plus tôt
  return json(502, { error: 'stt', status: refus.find((s) => s === 429 || s >= 500) ?? refus.at(-1) });
});
