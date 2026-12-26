// Chatterville · fonction Supabase « boutique »
// Ouvre la page de paiement de Stripe, vérifie qu'une ville est payée, et reçoit les messages de Stripe.
// Les clés restent ici, dans les secrets Supabase : jamais dans la page.
//   STRIPE_SECRET_KEY      clé de Stripe. sk_test_… ou rk_test_… : boutique en test, aucune carte débitée.
//   STRIPE_WEBHOOK_SECRET  whsec_…, donné par Stripe quand on y inscrit l'adresse de cette fonction (paiements et remboursements).
//   BOUTIQUE_URL           adresse de la boutique, avec la barre finale ; à poser le jour où elle change de site.
//   STRIPE_GERE            « 1 » : Stripe Managed Payments (Stripe s'occupe de la TVA dans le monde), une fois activé dans son compte.
//
// La page envoie { action } :
//   payer  { ville, langue, accord } → { url }    la page de paiement ; le prix est fixé ici, jamais par la page ; sans l'accord, pas de paiement
//   ouvrir { achat, code? }   → { ville, etat }   « paye », « rembourse » ou « attente » ; relie l'achat à la partie dont on a le code
//   villes { code }           → { villes }        les villes payées de cette partie, avec leur numéro d'achat
//   chapitre { achat, ville, n } → { contenu, sons } un chapitre payant et les adresses de ses voix, valables un jour ; { refuse } si l'achat ne vaut rien
//                               Les fichiers sont dans l'espace de stockage privé « chapitres » (outils/site/chapitres.mjs).
//
// Mise en ligne : Supabase → Edge Functions → « boutique », vérification JWT désactivée. Mode d'emploi : supabase/LISEZMOI.md.

import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://hadrienbasch.com', 'https://www.hadrienbasch.com', 'https://boutique.hadrienbasch.com', 'http://localhost', 'http://127.0.0.1'];
const PRIX = 799, DEVISE = 'eur'; // en centimes, toutes taxes comprises ; à garder d'accord avec boutique/config.js
const VILLES: Record<string, string> = { edimbourg: 'Edinburgh', coyoacan: 'Coyoacán', paris: 'Montmartre', perouse: 'Perugia', paraty: 'Paraty', suzhou: 'Suzhou', stockholm: 'Stockholm', istanbul: 'Istanbul' };
const STRIPE = Deno.env.get('STRIPE_URL') || 'https://api.stripe.com'; // remplaçable pour les essais

const secret = (n: string) => (Deno.env.get(n) || '').trim();
const enTest = () => /^(sk|rk)_test_/.test(secret('STRIPE_SECRET_KEY'));
const base = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
async function sql(nom: string, args: Record<string, unknown>) {
  const { data, error } = await base().rpc(nom, args);
  if (error) throw new Error(nom + ' : ' + error.message);
  return data;
}
async function stripe(chemin: string, corps?: Record<string, string>) {
  const r = await fetch(STRIPE + '/v1/' + chemin, {
    method: corps ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + secret('STRIPE_SECRET_KEY'), ...(corps ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: corps && new URLSearchParams(corps),
    signal: AbortSignal.timeout(15000),
  });
  const d = await r.json();
  if (!r.ok) throw Object.assign(new Error('stripe ' + r.status + ' ' + (d.error?.code || d.error?.type || '')), { status: r.status });
  return d;
}

// Vente sans rétractation (Code de la consommation, L221-28, 13°) : l'acheteur coche l'accord sur la boutique, Stripe en garde la date, et le reçu le lui confirme.
const CONFIRME: Record<string, string> = {
  en: 'Access opened right away at your request: you agreed to lose your 14-day right to withdraw from this purchase.',
  fr: 'Accès ouvert tout de suite à ta demande : tu as accepté de perdre ton droit de rétractation de 14 jours pour cet achat.',
  es: 'Acceso abierto de inmediato a petición tuya: aceptaste perder tu derecho de desistimiento de 14 días para esta compra.',
};
async function payer(ville: string, langue: string) {
  const boutique = secret('BOUTIQUE_URL') || 'https://hadrienbasch.com/petite-ville/boutique/';
  const l = ['en', 'fr', 'es'].includes(langue) ? langue : 'en';
  const s = await stripe('checkout/sessions', {
    mode: 'payment',
    locale: l,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': DEVISE,
    'line_items[0][price_data][unit_amount]': String(PRIX),
    'line_items[0][price_data][tax_behavior]': 'inclusive',
    'line_items[0][price_data][product_data][name]': 'Chatterville · ' + VILLES[ville],
    'line_items[0][price_data][product_data][tax_code]': 'txcd_10201000', // jeu vidéo, accès permanent
    'metadata[ville]': ville,
    'metadata[accord]': new Date().toISOString() + ' ' + l,
    'payment_intent_data[description]': 'Chatterville · ' + VILLES[ville] + '. ' + CONFIRME[l],
    success_url: `${boutique}?l=${l}&achat={CHECKOUT_SESSION_ID}`,
    cancel_url: `${boutique}?l=${l}&ville=${ville}&annule=1`,
    ...(secret('STRIPE_GERE') === '1' ? { 'managed_payments[enabled]': 'true' } : {}),
  });
  return s.url as string;
}
// deno-lint-ignore no-explicit-any
async function noter(s: any): Promise<{ ville: string; etat: string }> {
  const ville = String(s.metadata?.ville || '');
  // le compte Stripe peut servir à d'autres ventes (le kit de dumbphones.fr) : on ne garde que les nôtres
  if (!Object.hasOwn(VILLES, ville)) return { ville: '', etat: 'inconnu' };
  if (s.payment_status !== 'paid') return { ville, etat: 'attente' };
  const etat = await sql('achat_noter', { numero: s.id, ville, paiement: s.payment_intent || null, test: !s.livemode });
  return { ville, etat };
}

// un achat « cs_auteur_… » est posé à la main dans la table (supabase/LISEZMOI.md) : il ne passe pas par Stripe
const auteur = (achat: string) => achat.startsWith('cs_auteur_');
async function chapitre(achat: string, ville: string, n: number) {
  const a = await sql('achat_lire', { numero: achat });
  if (!a || a.ville !== ville || a.etat !== 'paye' || (!auteur(achat) && a.test !== enTest())) return { refuse: true };
  const s = base().storage.from('chapitres'), { data, error } = await s.download(`${ville}-${n}.json`);
  if (error) throw new Error('stockage : ' + error.message);
  const contenu = await data.text(), voix: string[] = JSON.parse(contenu).sons || [], sons: Record<string, string> = {};
  if (voix.length) {
    const r = await s.createSignedUrls(voix.map((v) => 'audio/' + v), 86400);
    if (r.error) throw new Error('stockage : ' + r.error.message);
    r.data.forEach((x: { signedUrl: string }, i: number) => { if (x.signedUrl) sons[voix[i]] = x.signedUrl; });
  }
  return { contenu, sons };
}

// le message vient-il bien de Stripe ? https://docs.stripe.com/webhooks#verify-manually
async function signe(corps: string, entete: string) {
  const cle = secret('STRIPE_WEBHOOK_SECRET'), t = /(?:^|,)t=(\d+)/.exec(entete)?.[1];
  if (!cle || !t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(cle), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const m of entete.matchAll(/(?:^|,)v1=([0-9a-f]{64})/g)) {
    const s = Uint8Array.from(m[1].match(/../g)!, (x) => parseInt(x, 16));
    if (await crypto.subtle.verify('HMAC', k, s, new TextEncoder().encode(t + '.' + corps))) return true;
  }
  return false;
}
async function recevoir(req: Request) {
  const corps = await req.text();
  if (!await signe(corps, req.headers.get('stripe-signature') || '')) return new Response('signature', { status: 400 });
  const e = JSON.parse(corps), o = e.data.object;
  if (e.livemode === enTest()) return new Response('autre mode'); // un message de test ne touche pas la vraie boutique, ni l'inverse
  if (e.type === 'checkout.session.completed' || e.type === 'checkout.session.async_payment_succeeded') await noter(o);
  if (e.type === 'charge.refunded' && o.refunded && o.payment_intent) {
    // le remboursement peut arriver avant que l'achat soit noté
    if (!await sql('achat_rembourser', { numero: o.payment_intent })) {
      const l = await stripe('checkout/sessions?payment_intent=' + encodeURIComponent(o.payment_intent));
      if (l.data?.[0] && (await noter(l.data[0])).ville) await sql('achat_rembourser', { numero: o.payment_intent });
    }
  }
  return new Response('ok');
}

Deno.serve(async (req) => {
  if (req.headers.get('stripe-signature')) {
    // une erreur ici fait renvoyer le message plus tard par Stripe
    try { return await recevoir(req); } catch (e) { console.error('message de Stripe :', (e as Error).message); return new Response('erreur', { status: 500 }); }
  }
  const origin = req.headers.get('origin') || '';
  const okOrigin = ORIGINS.some((o) => origin === o || (o.startsWith('http://') && origin.startsWith(o + ':')));
  const cors = { 'Access-Control-Allow-Origin': okOrigin ? origin : ORIGINS[0], 'Access-Control-Allow-Headers': 'apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' };
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!okOrigin) return json(403, { error: 'origin' });
  if (!secret('STRIPE_SECRET_KEY')) return json(503, { error: 'fermee' });

  let d: Record<string, unknown>;
  try { d = await req.json(); } catch { return json(400, { error: 'json' }); }
  const code = String(d?.code || '');
  const codeBon = /^[2-9A-HJ-NP-Z]{12}$/.test(code);
  try {
    if (d.action === 'payer') {
      const ville = String(d.ville || '');
      if (!Object.hasOwn(VILLES, ville)) return json(400, { error: 'ville' });
      if (d.accord !== true) return json(400, { error: 'accord' });
      return json(200, { url: await payer(ville, String(d.langue || 'en')) });
    }
    if (d.action === 'ouvrir') {
      const achat = String(d.achat || '');
      if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(achat)) return json(400, { error: 'achat' });
      const r = auteur(achat) ? await sql('achat_lire', { numero: achat }) || { ville: '', etat: 'inconnu' } : await noter(await stripe('checkout/sessions/' + achat));
      const lie = r.etat === 'paye' && codeBon && await sql('achat_lier', { numero: achat, code });
      return json(200, { ...r, lie: !!lie });
    }
    if (d.action === 'chapitre') {
      const achat = String(d.achat || ''), ville = String(d.ville || ''), n = Number(d.n);
      if (!Object.hasOwn(VILLES, ville) || !Number.isInteger(n) || n < 2 || n > 9) return json(400, { error: 'chapitre' });
      return json(200, /^cs_[A-Za-z0-9_]{10,200}$/.test(achat) ? await chapitre(achat, ville, n) : { refuse: true });
    }
    if (d.action === 'villes') return json(200, { villes: codeBon ? await sql('achats_de', { code, test: enTest() }) : {} });
    return json(400, { error: 'action' });
  } catch (e) {
    console.error(d.action, (e as Error).message);
    if ((e as { status?: number }).status === 404) return json(200, { ville: '', etat: 'inconnu' });
    return json(502, { error: 'service' });
  }
});
