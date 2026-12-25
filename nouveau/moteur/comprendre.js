/* Quelle réponse le joueur a-t-il dite ? Tolérant comme dans le jeu d'origine : l'accent, les petits mots avalés et les pluriels ne comptent pas. */
const NOMBRES = {
  en: 'zero one two three four five six seven eight nine ten eleven twelve', fr: 'zero un deux trois quatre cinq six sept huit neuf dix onze douze', sv: 'noll en tva tre fyra fem sex sju atta nio tio elva tolv', tr: 'sifir bir iki uc dort bes alti yedi sekiz dokuz on', it: 'zero uno due tre quattro cinque sei sette otto nove dieci undici dodici', pt: 'zero um dois tres quatro cinco seis sete oito nove dez onze doze', es: 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce' };
const LEGERS = { en: 'a an the is am are to of and it you please oh so well um uh can have would will ll ve re not', fr: 'le la les l un une des de du et je tu vous il est c ce s te plait plaît oh euh bien', es: 'el la los las un una y o de por favor es son me te se eh pues que si ya', it: 'il lo la i gli le l un una uno di del della da a al alla e o ma mi ti si ci io tu lei per in con che non per favore allora ecco eh ah oh', pt: 'o a os as um uma uns umas do da de dos das no na nos nas e ou eu me se te voce ele ela meu minha seu sua ao com em por que nao favor entao ah oh hum ih ne', sv: 'en ett den det de jag du vi ni ar och att i pa till fran har som ha vill kan sa mig snalla tack ja', tr: 'bir bu su o ve de da ki mi mu ben sen siz biz ya e ama icin cok lutfen iste yani hani' };
const PAREILS = { en: { goodbye: 'bye', hi: 'hello', hey: 'hello', thanks: 'thank', yeah: 'yes', okay: 'ok' }, fr: { ok: 'accord' }, es: { vale: 'claro' }, it: { ok: 'bene', okay: 'bene', salve: 'buongiorno', une: 'una' }, pt: { ola: 'oi', ta: 'esta', to: 'estou', tou: 'estou', ce: 'voce', pra: 'para', pro: 'para', duas: 'dois', uma: 'um', brigado: 'obrigado', brigada: 'obrigada', okay: 'claro' }, sv: { hejsan: 'hej', tjena: 'hej', ett: 'en', okej: 'ok', mej: 'mig', dom: 'de', e: 'ar' }, tr: { selam: 'merhaba', tesekkurler: 'tesekkur', sagol: 'sag', evet: 'tamam' } };
const plat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
export function mots(s, l) { const n = (NOMBRES[l] || '').split(' '); return plat(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).map(m => n[m] || PAREILS[l]?.[m] || m); }
function ecart(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
const racine = m => m.length > 3 ? m.replace(/(es|s)$/, '') : m;
const pareil = (a, b) => { if (a === b || racine(a) === racine(b)) return true; const n = Math.min(a.length, b.length), g = Math.max(a.length, b.length); return (n >= 5 && a.slice(0, 5) === b.slice(0, 5)) || (n >= 4 && ecart(a, b) <= (g >= 8 ? 2 : 1)); };
/* ---------- le chinois : on compare des syllabes sans leurs tons ---------- */
/* le micro écrit un autre caractère qui se dit pareil, ou des chiffres : seul le son compte. La table (langues/syllabes-zh.json, faite par atelier/polices.py) donne la syllabe de chaque caractère courant ; elle n'est chargée que pour une ville chinoise */
let SYL = null; export const syllabaire = t => { SYL = new Map(Object.entries(t).flatMap(([s, c]) => [...c].map(x => [x, s]))); }, sait = () => !!SYL;
const CHIFFRES = '零一二三四五六七八九', enChinois = n => n.length > 2 ? [...n].map(c => CHIFFRES[c]).join('') : (d => (+n > 9 ? (d > 1 ? CHIFFRES[d] : '') + '十' : '') + (+n % 10 || +n === 0 ? CHIFFRES[n % 10] : ''))(Math.floor(n / 10));
/* ce que les débutants confondent : zh, ch, sh et z, c, s ; -ng et -n ; et 两, 二, qui disent tous deux « deux » */
const doux = s => s.replace(/^([zcs])h/, '$1').replace(/ng$/, 'n').replace(/^yi(?=.)/, 'y').replace(/^lian$/, 'er');
export function syllabes(s, noms = []) { const n = new Set(noms.flatMap(x => plat(x).split(/[^a-z]+/))); return [...plat(s).replace(/\d+/g, enChinois).matchAll(/\p{Script=Han}|[a-z]+/gu)].map(([x]) => SYL.get(x) || x).filter(x => !n.has(x)).map(doux); }
const commune = (a, b) => { let p = Array(b.length + 1).fill(0); for (const x of a) { const q = [0]; for (let j = 1; j <= b.length; j++) q[j] = x === b[j - 1] ? p[j - 1] + 1 : Math.max(p[j], q[j - 1]); p = q; } return p[b.length]; };
function chinois(dit, phrases, noms) {
  const a = syllabes(dit, noms), B = phrases.map(p => syllabes(p, noms)); if (!a.length) return -1; const juste = B.findIndex(b => b.join(' ') === a.join(' ')); if (juste >= 0) return juste;
  const notes = B.map((b, i) => ({ i, n: 2 * commune(a, b) / (a.length + b.length || 1) })).sort((x, y) => y.n - x.n); return notes[0].n >= .6 && (B.length < 2 || notes[0].n - notes[1].n >= .1) ? notes[0].i : -1;
}
/* renvoie le numéro de la réponse comprise, ou -1 */
export function comprendre(dit, phrases, l, noms = []) {
  if (l === 'zh') return chinois(dit, phrases, noms);
  const legers = new Set([...LEGERS[l].split(' '), ...noms.map(plat)]), leger = m => m.length < 2 || legers.has(m), B = phrases.map(p => mots(p, l)); let a = mots(dit, l);
  for (const b of B) for (let k = 0; k + 1 < b.length; k++) a = a.flatMap(m => m === b[k] + b[k + 1] ? [b[k], b[k + 1]] : [m]); /* « goodnight » pour « good night » */
  if (!a.length) return -1; const juste = B.findIndex(b => b.join(' ') === a.join(' ')); if (juste >= 0) return juste; /* mot pour mot : l'ordre et les prénoms comptent (« prima la pentola, poi la ricetta », « è stato Leo ») */
  const notes = B.map((b, i) => { const forts = b.filter(m => !leger(m)), vises = forts.length ? forts : b; return { i, n: vises.filter(m => a.some(q => pareil(q, m))).length / vises.length }; }).sort((x, y) => y.n - x.n);
  return notes[0].n >= (B.length > 1 ? .6 : .5) && (B.length < 2 || notes[0].n - notes[1].n >= .15) ? notes[0].i : -1;
}
