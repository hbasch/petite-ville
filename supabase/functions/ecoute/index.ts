// Chatterville · fonction Supabase « ecoute »
// Reçoit un court enregistrement de la voix du joueur, l'envoie à la reconnaissance vocale d'ElevenLabs (Scribe v2)
// et renvoie le texte. La clé ElevenLabs reste ici, dans les secrets Supabase (ELEVENLABS_API_KEY) : jamais dans la page.
//
// Garde-fous : seul le site du jeu peut appeler (origine), le joueur doit avoir une session Supabase (compte ou invité anonyme),
// 600 Ko au plus par extrait (≈ 15 s), 400 extraits par joueur et par jour (table stt_usage, voir supabase/sql/ecoute.sql).
// Plafond ultime : la limite de crédits posée sur la clé dans ElevenLabs.
//
// Mise en ligne : Supabase → Edge Functions → « ecoute », vérification JWT désactivée (on vérifie la session ici).

import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://hbasch.github.io', 'https://hadrienbasch.com', 'https://www.hadrienbasch.com', 'https://chatterville.com', 'https://www.chatterville.com', 'http://localhost', 'http://127.0.0.1', 'http://pv.test']; /* (30/11) chatterville.com prévu ; (11/12) hadrienbasch.com ajouté : le site y redirige, le micro ElevenLabs y était refusé (Firefox retombait sur son téléchargement de 140 Mo) */
const MAX_BYTES = 600_000;
const MAX_PER_DAY = 400;
const MODEL = 'scribe_v2';
const EL_URL = Deno.env.get('ELEVENLABS_URL') || 'https://api.elevenlabs.io'; // remplaçable pour les tests locaux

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

  // 4. ElevenLabs
  const key = Deno.env.get('ELEVENLABS_API_KEY');
  if (!key) return json(500, { error: 'key' });
  const lang = String(form.get('lang') || 'en').toLowerCase().replace(/[^a-z]/g, '').slice(0, 3) || 'en';
  let terms: string[] = [];
  try { const t = JSON.parse(String(form.get('terms') || '[]')); if (Array.isArray(t)) terms = t; } catch { /* aucun */ }
  terms = [...new Set(terms.map((t) => String(t).replace(/\s+/g, ' ').trim()))]
    .filter((t) => t && t.length <= 50 && t.split(' ').length <= 5).slice(0, 100);

  const send = (full: boolean) => {
    const fd = new FormData();
    fd.append('model_id', MODEL);
    fd.append('file', file, file.name || 'voix.webm');
    fd.append('language_code', lang);
    fd.append('tag_audio_events', 'false');
    if (full) {
      fd.append('no_verbatim', 'true');
      terms.forEach((t) => fd.append('keyterms', t));
    }
    return fetch(EL_URL + '/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': key }, body: fd });
  };
  let r = await send(true);
  // 422 = réglage refusé (mots-clés, no_verbatim) : pas facturé, on réessaie au plus simple
  if (r.status === 422) { console.warn('réglages refusés :', (await r.text()).slice(0, 300)); r = await send(false); }
  if (!r.ok) {
    console.error('elevenlabs', r.status, (await r.text()).slice(0, 300));
    return json(502, { error: 'stt', status: r.status });
  }
  const d = await r.json();
  return json(200, { text: String(d.text || '').trim(), dur: d.audio_duration_secs ?? null, lang: d.language_code ?? lang, n });
});
