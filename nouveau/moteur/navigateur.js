/* La réserve du micro : quand le service d'écoute refuse (crédits épuisés, panne), le navigateur reconnaît lui-même la phrase, sans rien coûter.
   Chrome et Edge passent par leur service, Safari par Apple. Brave coupe cette fonction sans le dire et Firefox télécharge 140 Mo : là, pas de réserve. */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, UA = navigator.userAgent;
const PAYS = { en: 'en-GB', es: 'es-MX', fr: 'fr-FR', it: 'it-IT', ja: 'ja-JP', pl: 'pl-PL', pt: 'pt-BR', sv: 'sv-SE', tr: 'tr-TR', zh: 'zh-CN' };
export const possible = () => !!SR && !navigator.brave && !/Firefox|FxiOS/.test(UA);
/* au téléphone, le mode continu répète ou se fige (leçon du jeu d'origine) : une phrase à la fois */
const CONTINU = !/iPhone|iPad|iPod|Android/.test(UA) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* même contrat que micro.ecouter : { fini, stop, annuler }. `fini` donne { texte, autres } ou { erreur : refus, micro, rien, sourd, annule } ;
   « sourd » = cette reconnaissance ne marche pas ici, inutile d'insister. */
let muets = 0;
export function ecouter({ langue, etat }) {
  let rendu, clos = false, dits = [], pret = false, calme = 0; const r = new SR(), fini = new Promise(f => { rendu = f; });
  const fin = x => { if (clos) return; clos = true; clearTimeout(calme); clearTimeout(garde); clearTimeout(limite); try { r.abort(); } catch (e) { /* */ } rendu(x); };
  /* rien entendu trois fois de suite : sur certains iPhone, la reconnaissance démarre et n'entend jamais rien */
  const conclure = () => { if (dits.length) { muets = 0; fin({ texte: dits[0], autres: dits.slice(1) }); } else fin({ erreur: ++muets >= 3 ? (muets = 0, 'sourd') : 'rien' }); };
  const garde = setTimeout(() => { if (!pret) fin({ erreur: 'sourd' }); }, 15000); let limite = 0; /* 15 s : la première fois, Safari demande l'autorisation */
  const ecoute = () => { if (pret || clos) return; pret = true; limite = setTimeout(conclure, 8000); etat('ecoute', .25); };
  r.lang = PAYS[langue] || langue; r.interimResults = true; r.maxAlternatives = 5; r.continuous = CONTINU;
  r.onstart = () => setTimeout(ecoute, 700); r.onaudiostart = ecoute; r.onspeechstart = () => { ecoute(); if (!clos) etat('ecoute', .8); }; r.onspeechend = () => { if (!clos) etat('ecoute', .25); };
  r.onresult = e => {
    if (clos) return; ecoute(); const l = [...e.results], der = l[l.length - 1]; if (!der) return;
    /* les morceaux déjà entendus, puis chaque variante du dernier */
    const avant = l.slice(0, -1).map(q => q[0].transcript.trim()).join(' '), d = [...new Set([...der].map(q => (avant + ' ' + q.transcript).replace(/\s+/g, ' ').trim()).filter(Boolean))]; if (!d.length) return;
    dits = d; clearTimeout(limite); clearTimeout(calme); if (der.isFinal && !CONTINU) return conclure(); calme = setTimeout(conclure, der.isFinal ? 1100 : 1900);
  };
  r.onerror = e => {
    if (clos || e.error === 'aborted') return; if (e.error === 'no-speech' || dits.length) return conclure(); console.warn('écoute du navigateur', e.error);
    fin({ erreur: { 'not-allowed': 'refus', 'audio-capture': 'micro' }[e.error] || 'sourd' });
  };
  r.onend = () => { if (!clos) conclure(); };
  etat('ouvre', 0); try { r.start(); } catch (e) { setTimeout(fin, 0, { erreur: 'sourd' }); }
  return { fini, annuler: () => fin({ erreur: 'annule' }), stop: () => pret ? conclure() : fin({ erreur: 'annule' }) };
}
