// La boutique sans rien dépenser : la vraie fonction « boutique » et le vrai SQL (PostgreSQL d'essai), avec un faux Stripe.
// PG="postgresql://…/base_vide" node outils/tests/boutique.mjs   (Node 22.13 ou plus récent)
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { stripTypeScriptTypes } from 'node:module'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { createHmac } from 'node:crypto';
const ici = f => new URL('../../' + f, import.meta.url), lire = f => readFileSync(ici(f), 'utf8'), PG = process.env.PG; if (!PG) { console.error('PG manque : une base PostgreSQL d\'essai, vide'); process.exit(1); }
let mal = 0; const dire = (n, ok, plus = '') => { if (!ok) mal++; console.log(ok ? 'ok   ' : 'RATÉ ', n, ok ? '' : plus); };

/* ---------- la page et le jeu disent la même chose ---------- */
const { VILLES, ORDRE, T } = await import(ici('boutique/textes.js')), nb = JSON.parse(lire('nouveau/histoires/chapitres.json')), src = lire('supabase/functions/boutique/index.ts');
for (const [v, V] of Object.entries(VILLES)) { const m = Array.from({ length: nb[v] }, (_, i) => JSON.parse(lire(`nouveau/histoires/${v}-${i + 1}.json`)).etapes.length).reduce((a, b) => a + b); dire(v + ' : chapitres et missions', V.chapitres === nb[v] && V.missions === m, `${nb[v]} ${m}`); }
dire('mêmes villes partout', Object.keys(VILLES).sort().join() === Object.keys(nb).sort().join() && Object.keys(VILLES).every(v => src.includes(`${v}: '`)));
for (const l in ORDRE) dire('villes en ' + l, ORDRE[l].slice().sort().join() === Object.keys(VILLES).filter(v => VILLES[v].aides.includes(l) && VILLES[v][l]).sort().join());
const cles = o => JSON.stringify(Object.keys(o).sort()); dire('mêmes textes dans les trois langues', cles(T.en) === cles(T.fr) && cles(T.en) === cles(T.es));
const p1 = /prix: ([\d.]+)/, prix = Math.round(p1.exec(lire('boutique/config.js'))[1] * 100); dire('même prix partout', prix === +/PRIX = (\d+)/.exec(src)[1] && prix === Math.round(p1.exec(lire('config.js'))[1] * 100));

/* ---------- le SQL ---------- */
const psql = (q, role) => execFileSync('psql', [PG, '-qtAX', '-v', 'ON_ERROR_STOP=1'], { input: (role ? `set role ${role};\n` : '') + q, stdio: ['pipe', 'pipe', 'pipe'] }).toString().trim(), cite = v => v == null ? 'null' : typeof v === 'boolean' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'", refuse = (q, r) => { try { psql(q, r); return false; } catch (e) { return true; } };
psql("do $$declare r text; begin foreach r in array array['anon','authenticated','service_role'] loop begin execute 'create role '||r; exception when duplicate_object then null; end; end loop; end$$; drop table if exists public.achats_parties, public.achats, public.parties cascade;");
for (let i = 0; i < 2; i++) for (const f of ['parties', 'achats']) execFileSync('psql', [PG, '-qX', '-v', 'ON_ERROR_STOP=1', '-f', fileURLToPath(ici(`supabase/sql/${f}.sql`))], { stdio: ['ignore', 'ignore', 'pipe'] });
dire('la page ne peut ni lire ni écrire un achat', refuse('select * from public.achats', 'anon') && refuse("select public.achat_noter('cs_test_a','paris','pi',true)", 'anon') && refuse("select public.achats_de('ABCDEFGHJKLM',true)", 'anon') && refuse("select public.achat_lier('cs_test_a','ABCDEFGHJKLM')", 'authenticated'));

/* ---------- la fonction ---------- */
const env = { SUPABASE_URL: 'http://sb', SUPABASE_SERVICE_ROLE_KEY: 'srv', STRIPE_URL: 'http://stripe' }, sessions = {}; let servir, recu = null;
globalThis.Deno = { env: { get: k => env[k] }, serve: f => { servir = f; } };
globalThis.FAUX_SB = () => ({ rpc: async (nom, a) => { try { const r = psql(`select to_jsonb(public.${nom}(${Object.entries(a).map(([k, v]) => `${k} => ${cite(v)}`).join(', ')}));`, 'service_role'); return { data: r === '' ? null : JSON.parse(r) }; } catch (e) { return { error: { message: String(e.stderr || e) } }; } } });
globalThis.fetch = async (u, o) => {
  recu = { u, cle: o.headers.Authorization, corps: o.body && Object.fromEntries(o.body) }; if (u === 'http://stripe/v1/checkout/sessions') return Response.json({ id: 'cs_test_1', url: 'https://checkout.stripe.com/c/pay/cs_test_1' });
  const pi = /payment_intent=(\w+)/.exec(u)?.[1]; if (pi) return Response.json({ data: Object.values(sessions).filter(s => s.payment_intent === pi) });
  const s = sessions[u.split('/').pop()]; return s ? Response.json(s) : Response.json({ error: { code: 'resource_missing' } }, { status: 404 });
};
console.error = (...x) => { if (/_cle_/.test(x.join(' '))) { mal++; console.log('RATÉ  une clé dans le journal'); } };
const f = join(mkdtempSync(join(tmpdir(), 'boutique-')), 'f.mjs'); writeFileSync(f, stripTypeScriptTypes(src.replace(/^import .*supabase-js.*$/m, 'const createClient = globalThis.FAUX_SB;'))); await import(pathToFileURL(f));
const demander = async (corps, origin = 'https://hadrienbasch.com') => { const r = await servir(new Request('http://f/', { method: 'POST', headers: { origin }, body: JSON.stringify(corps) })); return { status: r.status, ...await r.json() }; };
const message = async (type, object, { cle = 'whsec_cle_', age = 0, livemode = false } = {}) => { const c = JSON.stringify({ type, livemode, data: { object } }), t = Math.floor(Date.now() / 1000) - age; return (await servir(new Request('http://f/', { method: 'POST', headers: { 'stripe-signature': `t=${t},v1=${createHmac('sha256', cle).update(t + '.' + c).digest('hex')}` }, body: c }))).status; };
const session = (id, ville, plus = {}) => sessions[id] = { id, metadata: { ville }, payment_status: 'paid', payment_intent: 'pi_' + id, livemode: false, ...plus };

dire('sans clé, la boutique est fermée', (await demander({ action: 'payer', accord: true, ville: 'paris' })).status === 503); env.STRIPE_SECRET_KEY = 'sk_test_cle_\n'; env.STRIPE_WEBHOOK_SECRET = 'whsec_cle_';
let r = await demander({ action: 'payer', accord: true, ville: 'paris', langue: 'fr', prix: 1 }); dire('page de paiement', r.url?.startsWith('https://checkout.stripe.com/') && recu.cle === 'Bearer sk_test_cle_' && recu.corps['line_items[0][price_data][unit_amount]'] === '799' && recu.corps['metadata[ville]'] === 'paris' && /^\d{4}-.* fr$/.test(recu.corps['metadata[accord]']) && /rétractation/.test(recu.corps['payment_intent_data[description]']) && recu.corps.success_url.endsWith('?l=fr&achat={CHECKOUT_SESSION_ID}') && !recu.corps['managed_payments[enabled]'], JSON.stringify([r, recu]));
env.STRIPE_GERE = '1'; await demander({ action: 'payer', accord: true, ville: 'paris' }); dire('Managed Payments sur demande', recu.corps['managed_payments[enabled]'] === 'true');
dire('sans accord, pas de paiement', (await demander({ action: 'payer', ville: 'paris' })).status === 400 && (await demander({ action: 'payer', ville: 'paris', accord: 'non' })).status === 400);
dire('ville inconnue refusée', (await demander({ action: 'payer', ville: 'constructor' })).status === 400); dire('autre site refusé', (await demander({ action: 'payer', accord: true, ville: 'paris' }, 'https://hadrienbasch.com.exemple.fr')).status === 403 && (await demander({ action: 'payer', accord: true, ville: 'paris' }, 'https://hadrienbasch.com:1')).status === 403);

const A = 'ABCDEFGHJKLM'; psql(`select public.partie_garder('${A}',0,'{"v":1}')`, 'anon'); const mes = async c => JSON.stringify((await demander({ action: 'villes', code: c })).villes);
session('cs_test_paris00001', 'paris', { payment_status: 'unpaid' }); r = await demander({ action: 'ouvrir', achat: 'cs_test_paris00001', code: A }); dire('pas payé, pas ouvert', r.etat === 'attente' && !r.lie && await mes(A) === '{}');
session('cs_test_paris00001', 'paris'); r = await demander({ action: 'ouvrir', achat: 'cs_test_paris00001', code: A }); dire('payé : ouvert et relié à la partie', r.etat === 'paye' && r.lie && await mes(A) === '{"paris":"cs_test_paris00001"}', JSON.stringify(r));
dire('numéro inventé', (await demander({ action: 'ouvrir', achat: 'cs_test_invente0001' })).etat === 'inconnu' && (await demander({ action: 'ouvrir', achat: '../charges' })).status === 400);
session('cs_test_kit000001', undefined); dire('une autre vente du même compte n\'ouvre rien', (await demander({ action: 'ouvrir', achat: 'cs_test_kit000001' })).etat === 'inconnu');
const lies = []; for (const c of 'NPQRST') { const k = c.repeat(12); psql(`select public.partie_garder('${k}',0,'{"v":1}')`, 'anon'); lies.push((await demander({ action: 'ouvrir', achat: 'cs_test_paris00001', code: k })).lie); } dire('cinq parties au plus par achat', lies.join() === 'true,true,true,true,false,false', lies.join());
dire('message mal signé ou trop vieux refusé', await message('checkout.session.completed', session('cs_test_suzhou0001', 'suzhou'), { cle: 'autre' }) === 400 && await message('checkout.session.completed', sessions.cs_test_suzhou0001, { age: 900 }) === 400 && !psql("select 1 from public.achats where ville='suzhou'"));
dire('message de Stripe : achat noté', await message('checkout.session.completed', sessions.cs_test_suzhou0001) === 200 && psql("select etat from public.achats where ville='suzhou'") === 'paye');
dire('message de l\'autre mode ignoré', await message('checkout.session.completed', session('cs_live_paraty0001', 'paraty', { livemode: true }), { livemode: true }) === 200 && !psql("select 1 from public.achats where ville='paraty'"));
await message('charge.refunded', { refunded: false, payment_intent: 'pi_cs_test_paris00001' }); dire('remboursé en partie : reste ouvert', await mes(A) !== '{}');
await message('charge.refunded', { refunded: true, payment_intent: 'pi_cs_test_paris00001' }); dire('remboursé : refermé, et le reste', await mes(A) === '{}' && (await demander({ action: 'ouvrir', achat: 'cs_test_paris00001', code: A })).etat === 'rembourse');
session('cs_test_perouse001', 'perouse'); await message('charge.refunded', { refunded: true, payment_intent: 'pi_cs_test_perouse001' }); dire('remboursement arrivé avant l\'achat', (await demander({ action: 'ouvrir', achat: 'cs_test_perouse001', code: A })).etat === 'rembourse');
await demander({ action: 'ouvrir', achat: 'cs_test_suzhou0001', code: A }); psql(`select public.partie_effacer('${A}')`, 'anon'); dire('partie effacée : l\'achat reste', (await demander({ action: 'ouvrir', achat: 'cs_test_suzhou0001' })).etat === 'paye');
env.STRIPE_SECRET_KEY = 'sk_live_cle_'; dire('un achat d\'essai ne vaut rien une fois la vraie clé posée', await mes('NNNNNNNNNNNN') === '{}');
console.log(mal ? mal + ' raté(s)' : 'tout est bon'); process.exit(mal ? 1 : 0);
