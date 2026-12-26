/* Étape 2 : à exécuter dans la page https://aistudio.google.com/generate-speech, après « Create new dialog ».
   L('istanbul', ['belkis', '12', 'Gacrux', 'consigne…'], ['levent', '1', 'Charon', 'consigne…'])   ajoute une prise à la file (deux voix au plus ; '12' = chapitres 1 et 2)
   P('istanbul', 'belkis12 levent1')   fait la même chose avec les voix déjà choisies
   tourne()   enregistre toute la file et télécharge chaque prise (voix-istanbul-belkis-levent.wav) ; suivre avec   [log, Q.length, stop]
   Les textes viennent du dépôt public, une réplique qui a déjà sa voix est sautée. Rester sous 2 700 signes par prise. Une prise ratée est relancée une fois ; la limite du jour met `stop` à 1. */
(() => {
const ACCENTS = { istanbul: 'Istanbul Turkish', coyoacan: 'Mexican Spanish', paris: 'Parisian French', edimbourg: 'Scottish', perouse: 'Italian', paraty: 'Brazilian Portuguese', suzhou: 'Mandarin Chinese', stockholm: 'Swedish', onomichi: 'Japanese', wroclaw: 'Polish' };
const zz = ms => new Promise(r => setTimeout(r, ms));
const setv = (e, v) => { const p = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement; e.focus(); Object.getOwnPropertyDescriptor(p.prototype, 'value').set.call(e, v); for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); };
const blocs = () => [...document.querySelectorAll('[aria-label="Speech block"]')], bouton = re => [...document.querySelectorAll('button')].filter(b => re.test(b.textContent.trim())).at(-1);
/* la lecture automatique reste muette sur le PC de l'utilisateur */
if (!window.relier) { window.relier = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (!(d instanceof AudioDestinationNode)) return relier.call(this, d, ...r); const g = this.context.createGain(); g.gain.value = 0; relier.call(this, g); return relier.call(g, d); }; }
async function lignes(v) {
  const T = {}; for (let k = 1; k <= 3; k++) {
    const r = await fetch(`https://raw.githubusercontent.com/hbasch/petite-ville/main/nouveau/langues/chapitres/${v}-${k}.json`); if (!r.ok) continue; const d = await r.json();
    const add = (q, x) => { if (['joueur', 'chat', 'misse', 'tangyuan', 'cacao', 'pirata'].includes(q) || d.voix[q + '|' + x] || x.includes('{')) return; const t = T[q] ??= {}; if (!Object.values(t).some(l => l.includes(x))) (t[k] ??= []).push(x); };
    for (const r of Object.values(d.repliques)) for (const t of r.niveaux) add(r.qui, t[0]); for (const [q, l] of Object.entries(d.bavardages)) for (const m of l) for (const t of m) add(q, t[0]);
  } return T; }
async function choisir(i, nom) {
  document.querySelectorAll('[aria-label="Open voice settings"]')[i].click(); await zz(1500); setv(document.querySelector('input[aria-label="Search voices"]'), nom); await zz(1800);
  const b = [...document.querySelectorAll('button.voice-card-content')].find(b => b.querySelector('.voice-name').textContent.trim() === nom); if (b) { b.click(); await zz(500); }
  [...document.querySelectorAll('.cdk-overlay-container button')].find(b => /Fermer|Close/.test(b.getAttribute('aria-label') || ''))?.click(); await zz(800); if (!b) throw new Error('voix absente ' + nom); }
async function consigne(i, t) { blocs()[i].querySelectorAll('button')[1].click(); await zz(800); setv(document.querySelector('.cdk-overlay-container textarea'), t); await zz(300); document.querySelector('.cdk-overlay-backdrop')?.click(); await zz(600); }
const telecharge = n => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Uint8Array.from(atob(garde[n].split(',')[1]), c => c.charCodeAt(0))], { type: 'audio/wav' })); a.download = `voix-${n}.wav`; a.click(); };
const limite = () => /Quota limit/i.test(document.body.innerText); let derniere = '';
async function prise(ville, A) {
  const T = await lignes(ville), nom = ville + '-' + A.map(a => a[0] + a[1]).join('-'); let signes = 0;
  for (const [i, [q, ch, voix, style]] of A.entries()) { const t = [...ch].flatMap(k => T[q]?.[k] || []).join('\n\n'); if (!t) return [nom, 'rien à dire pour ' + q]; await choisir(i, voix); await consigne(i, `${style}, native ${ACCENTS[ville]} accent, clear and unhurried`); signes += t.length; setv(blocs()[i].querySelector('textarea'), t); }
  await zz(300); bouton(/^Run/).click(); await zz(6000);
  for (let k = 0; k < 150 && !bouton(/^Run/) && !limite(); k++) await zz(1000); await zz(1500);
  if (limite()) { stop = 1; return [nom, 'limite du jour']; }
  const s = document.querySelector('input[aria-label="Seek audio position"]'), max = +(s?.max || 0); if (max < 5) return [nom, 'ratée', signes, max];
  /* le son complet n'existe dans la page qu'une fois la lecture finie : sauter à la fin */
  setv(s, String(max - 1)); await zz(500); const p = document.querySelector('button.play-pause-button'); if (/play/.test(p.textContent)) p.click();
  for (let k = 0; k < 25; k++) { await zz(700); const a = document.querySelector('audio'); if (a && a.duration > max * .9 && a.src !== derniere) { derniere = garde[nom] = a.src; telecharge(nom); return [nom, 'ok', signes, Math.round(a.duration)]; } }
  return [nom, 'pas finie', signes, max]; }
async function tourne() {
  if (window.marche) return; window.marche = 1; if (blocs().length < 2) { bouton(/Add speech block/).click(); await zz(1200); }
  while (Q.length && !stop) { const j = Q.shift(); for (let e = 0; e < 2; e++) { let r; try { r = await prise(...j); } catch (x) { r = [j[0], 'erreur ' + x.message]; } log.push([new Date().toTimeString().slice(0, 8), ...r]); if (stop) Q.unshift(j); if (stop || r[1] === 'ok' || /^rien/.test(r[1])) break; } }
  window.marche = 0; }
/* la voix de chacun, pour P('paris', 'leo23 jones3') */
const V = { maya: ['Leda', 'Young woman, friendly and quick'], okafor: ['Sadaltager', 'Calm pharmacist'], leo: ['Charon', 'Old man, calm and tender'], rosa: ['Despina', 'Woman, composed and warm'], tom: ['Achird', 'Cheerful baker'], pemberton: ['Algenib', 'Old gentleman, dignified and dry'], jones: ['Orus', 'Policeman, direct but good-natured'], fiona: ['Aoede', 'Woman shopkeeper, lively'], sam: ['Puck', 'Cheerful market seller'], brodie: ['Gacrux', 'Old lady, warm and funny'],
  belkis: ['Gacrux', 'Old woman, warm and nostalgic'], levent: ['Charon', 'Old sea captain, gruff and tender'], eleni: ['Vindemiatrix', 'Woman in her seventies, gentle and moved'], niko: ['Zubenelgenubi', 'Young man, casual'], lupita: ['Sulafat', 'Aunt who runs a small restaurant, warm and expressive'], meche: ['Vindemiatrix', 'Old lady, gentle'], beto: ['Schedar', 'Old man, stern then moved'], turista: ['Achernar', 'Young foreign tourist, polite and a bit lost'], diego: ['Zubenelgenubi', 'Young man, nervous and funny'],
  garnier: ['Schedar', 'Plumber, laconic and dry'], delage: ['Kore', 'Neighbour, dignified'], basile: ['Zubenelgenubi', 'Young man, ashamed and sincere'], sacha: ['Achernar', 'Young traveller, polite and tired'], macleod: ['Vindemiatrix', 'Elderly lady, sweet'], fraser: ['Schedar', 'Busy tradesman, brisk'], crane: ['Iapetus', 'Businessman, cold and polite'], arthur: ['Charon', 'Very old man, tender'], finn: ['Zubenelgenubi', 'Young man, cheerful apprentice'], jack: ['Leda', 'Little boy, eight years old'],
  thief: ['Zubenelgenubi', 'Young man, nervous and sincere'], enfant: ['Zephyr', 'Boy, eight years old, high voice, full of energy'], haru: ['Achernar', 'Woman in her forties, moved, low soft voice'], petite: ['Leda', 'Little girl, seven years old, high voice'] };
const P = (v, s) => L(v, ...s.split(' ').map(x => { const [, q, c] = x.match(/([a-z]+)(\d+)/); return [q, c, ...(v === 'edimbourg' && q === 'tom' ? ['Algenib', 'Warm baker'] : ['suzhou', 'onomichi'].includes(v) && q === 'thief' ? V.enfant : V[q])]; }));
Object.assign(window, { Q: [], log: [], garde: {}, stop: 0, L: (v, ...A) => Q.push([v, A]), P, tourne, telecharge });
})();
