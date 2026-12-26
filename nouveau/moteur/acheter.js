/* Les villes achetées. La boutique (dossier boutique/, sur son propre site) vend la suite d'une ville ; ici on ouvre ce qui est payé.
   Au retour, l'adresse du jeu porte « #achat=<numéro> » : le service dit si c'est payé, et relie l'achat au code de la partie, pour les autres appareils.
   Réglages : config.js, clé « boutique ». Sans elle (versions itch.io), rien de tout cela n'apparaît.
     adresse  la boutique ; service  false = répétition sans Stripe ; visible  false = le bouton d'achat ne se montre qu'aux appareils passés par « ?boutique ».
     prives  true = les chapitres payants ne sont plus sur le site : le service ne les envoie qu'avec un numéro d'achat valable (outils/site/LISEZMOI.md).
   Tant que « prives » est à false, on peut lire les chapitres 2 et 3 sans payer. À passer à true avant d'ouvrir. */
import { texteJson } from './reseau.js';
const CFG = window.PV_CONFIG || {}, B = CFG.boutique, CLE = 'chatter_achats', VILLE = /^[a-z]{2,20}$/;
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };
if (B && /[?&]boutique\b/.test(location.search)) garder('chatter_boutique', 1);
/* { ville : [numéro d'achat, 1 si relié à la partie en ligne] } ; un essai ne vaut que pendant la répétition */
const achats = () => lire(CLE, {}), vaut = a => !!a && (B?.service ? a[0].startsWith('cs_') : a[0].startsWith('essai_'));
/* la version à télécharger (itch.io) garde ses chapitres avec elle */
export const prives = !!B?.prives && location.hostname === 'hadrienbasch.com';
export const possede = v => !!B && vaut(achats()[v]);
export const vend = !!B, enVente = () => !!B && (B.visible || !!lire('chatter_boutique', 0));
export const lien = (v, aide) => `${B.adresse}?l=${aide}&ville=${v}`;
export const prix = aide => new Intl.NumberFormat({ en: 'en-IE', fr: 'fr-FR', es: 'es-ES', tr: 'tr-TR' }[aide] || 'en-IE', { style: 'currency', currency: 'EUR' }).format(B.prix);

async function appeler(corps, ms) {
  const r = await fetch(`${CFG.url}/functions/v1/boutique`, { method: 'POST', headers: { apikey: CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(corps), signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('boutique ' + r.status); return r.json();
}
const code = () => { const s = lire('chatter_partie', {}); return s.rev && !s.non ? s.code : undefined; };
const poser = (v, a) => { const l = achats(); if (a) l[v] = a; else delete l[v]; garder(CLE, l); };
/* rend la ville si l'achat est bon ; un achat remboursé referme la ville ; sans réponse, rien ne change */
async function verifier(a, ms) {
  if (!B.service) { const v = /^essai_([a-z]+)$/.exec(a)?.[1]; if (v) poser(v, [a, 0]); return v; }
  const r = await appeler({ action: 'ouvrir', achat: a, code: code() }, ms);
  if (r.etat === 'paye' && VILLE.test(r.ville)) { poser(r.ville, [a, r.lie ? 1 : 0]); return r.ville; }
  if (r.etat === 'rembourse' && achats()[r.ville]?.[0] === a) poser(r.ville, null);
}
/* un chapitre payant : { h: le déroulé, t: les répliques }, demandé une fois par visite. « refuse » : l'achat ne vaut plus rien, la ville se referme. */
const recus = {}, sons = {};
export const son = f => sons[f];
export function chapitre(v, n) {
  const k = v + '-' + n, demander = async () => {
    for (let i = 0; ; i++) try {
      const r = await appeler({ action: 'chapitre', achat: achats()[v]?.[0] || '', ville: v, n }, 20000); if (r.refuse) { poser(v, null); throw Object.assign(new Error('achat refusé'), { refuse: 1 }); }
      Object.assign(sons, r.sons); const c = texteJson(r.contenu); return { h: c.histoire, t: c.textes };
    } catch (e) { if (e.refuse || i === 3) throw e; await new Promise(s => setTimeout(s, 500 * (i + 1))); }
  };
  return recus[k] = recus[k] || demander().catch(e => { delete recus[k]; throw e; });
}
/* avant le jeu, après sauvegarde.js qui a posé la partie */
export async function debut() {
  if (!B) return; const m = /^#achat=(cs_\w+|essai_[a-z]+)$/.exec(location.hash), l = new URLSearchParams(location.search).get('l'); if (/^(en|fr|es)$/.test(l || '') && !localStorage.getItem('chatter_aide')) localStorage.setItem('chatter_aide', l);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search); let v = null; for (let n = 0; n < 2 && !v; n++) try { v = await verifier(m[1], 8000); break; } catch (e) { /* on redemande une fois */ }
    /* le chapitre 1 est fini : on entre dans le deuxième */
    if (v) { history.replaceState(null, '', location.pathname + location.search + '#' + v); if (lire('chatter_fini_' + v, 0) && lire('chatter_chapitre_' + v, 1) < 2) garder('chatter_chapitre_' + v, 2); }
  }
  if (B.service) rapporter().catch(() => {});
}
/* sans faire attendre le jeu : les villes payées depuis un autre appareil, les achats à relier, les remboursements */
async function rapporter() {
  for (const [a] of Object.values(achats())) if (a.startsWith('cs_')) await verifier(a, 12000).catch(() => {});
  if (!code()) return; const { villes } = await appeler({ action: 'villes', code: code() }, 12000); for (const [v, a] of Object.entries(villes || {})) if (VILLE.test(v) && !possede(v)) poser(v, [a, 1]);
}
