/* Étape 2 : à coller dans la page https://aistudio.google.com/generate-speech, avec deux blocs de texte ouverts (deux voix au plus par prise).
   await lance('istanbul', 2, [['belkis', [1], 'Gacrux', 'consigne…'], ['levent', [1], 'Charon', 'consigne…']])   puis, 40 s après,   await finir('istanbul-belkis-levent')
   2 = nombre de chapitres de la ville ; [1] = chapitres à dire. Les textes viennent du dépôt public ; une réplique qui a déjà sa voix est sautée.
   Rester sous 2 700 signes par prise. « Connection interrupted » : relancer. « Quota limit reached » : attendre le lendemain, 9 h à Paris. */
const zz = ms => new Promise(r => setTimeout(r, ms));
const setv = (e, v) => { const p = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement; e.focus(); Object.getOwnPropertyDescriptor(p.prototype, 'value').set.call(e, v); for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); };
const blocs = () => [...document.querySelectorAll('[aria-label="Speech block"]')], bouton = re => [...document.querySelectorAll('button')].filter(b => re.test(b.textContent.trim())).at(-1);
/* la lecture automatique reste muette sur le PC de l'utilisateur */
const relier = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...r) { if (!(d instanceof AudioDestinationNode)) return relier.call(this, d, ...r); const g = this.context.createGain(); g.gain.value = 0; relier.call(this, g); return relier.call(g, d); };
async function lignes(v, n) {
  const T = {}; for (let k = 1; k <= n; k++) {
    const r = await fetch(`https://raw.githubusercontent.com/hbasch/petite-ville/main/nouveau/langues/chapitres/${v}-${k}.json`); if (!r.ok) continue; const d = await r.json();
    const add = (q, x) => { if (['joueur', 'chat', 'misse', 'tangyuan', 'cacao', 'pirata'].includes(q) || d.voix[q + '|' + x] || x.includes('{')) return; const t = T[q] ??= {}; if (!Object.values(t).some(l => l.includes(x))) (t[k] ??= []).push(x); };
    for (const r of Object.values(d.repliques)) for (const t of r.niveaux) add(r.qui, t[0]); for (const [q, l] of Object.entries(d.bavardages)) for (const m of l) for (const t of m) add(q, t[0]);
  } return T; }
async function choisir(i, nom) { document.querySelectorAll('[aria-label="Open voice settings"]')[i].click(); await zz(1500); setv(document.querySelector('input[aria-label="Search voices"]'), nom); await zz(1800);
  const b = [...document.querySelectorAll('button.voice-card-content')].find(b => b.querySelector('.voice-name').textContent.trim() === nom); if (!b) return 'absente : ' + nom; b.click(); await zz(500);
  [...document.querySelectorAll('.cdk-overlay-container button')].find(b => /Fermer|Close/.test(b.getAttribute('aria-label') || ''))?.click(); await zz(800); return nom; }
async function consigne(i, t) { blocs()[i].querySelectorAll('button')[1].click(); await zz(800); setv(document.querySelector('.cdk-overlay-container textarea'), t); await zz(300); document.querySelector('.cdk-overlay-backdrop')?.click(); await zz(600); }
async function lance(ville, n, A) { const T = await lignes(ville, n), out = []; for (const [i, [q, ch, v, st]] of A.entries()) { const r = await choisir(i, v); await consigne(i, st); const l = ch.flatMap(k => T[q][k] || []); setv(blocs()[i].querySelector('textarea'), l.join('\n\n')); out.push([q, r, l.length, l.join('').length]); } await zz(300); bouton(/^Run/).click(); return out; }
/* attend la fin, saute au bout de la lecture (le son complet n'existe qu'après), puis garde la prise dans `garde` ; le bouton blanc en haut l'enregistre dans Téléchargements */
const garde = {}, faits = new Set();
async function finir(nom) { for (let k = 0; k < 30 && !bouton(/^Run/); k++) await zz(1000); await zz(1500); const s = document.querySelector('input[aria-label="Seek audio position"]'), max = +(s?.max || 0); if (max < 30) return 'ratée';
  setv(s, String(max - 1)); await zz(500); const p = document.querySelector('button.play-pause-button'); if (/play/.test(p.textContent)) p.click();
  for (let k = 0; k < 15; k++) { await zz(700); const a = document.querySelector('audio'); if (a.duration > max * .9) { garde[nom] = a.src; return a.duration; } } return 'pas finie'; }
const b = document.createElement('button'); b.textContent = 'Enregistrer la prise'; b.style.cssText = 'position:fixed;left:500px;top:8px;z-index:99999;width:220px;height:34px;background:#fff;color:#000'; document.body.append(b);
b.onclick = () => { const n = Object.keys(garde).find(k => !faits.has(k)); if (!n) return; faits.add(n); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Uint8Array.from(atob(garde[n].split(',')[1]), c => c.charCodeAt(0))], { type: 'audio/wav' })); a.download = `voix-${n}.wav`; a.click(); b.textContent = n; };
Object.assign(window, { lance, finir, garde, faits });
