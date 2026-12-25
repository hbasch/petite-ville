// Mesure un modèle de reconnaissance libre sur les voix d'essai, avec les règles du jeu (comprendre.js). Voir docs/ecoute-du-micro.md.
// Dans un dossier de travail : npm i @huggingface/transformers ; python3 <ici>/donnees.py ; node <ici>/banc.mjs onnx-community/whisper-base [q8|q4]
import { createRequire } from 'node:module'; const { AutoProcessor, WhisperForConditionalGeneration, AutoTokenizer, env } = createRequire(process.cwd() + '/')('@huggingface/transformers'); import { readFileSync, writeFileSync } from 'node:fs';
import { comprendre, mots } from '../../moteur/comprendre.js';
const id = process.argv[2], dtype = process.argv[3] || 'q8', L = JSON.parse(readFileSync('liste.json')); env.cacheDir = './cache';
const son = f => { const b = readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const proc = await AutoProcessor.from_pretrained(id), tok = await AutoTokenizer.from_pretrained(id), mod = await WhisperForConditionalGeneration.from_pretrained(id, { dtype, device: 'cpu', session_options: { intraOpNumThreads: 2 } });
const plat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
const dist = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
const S = {}; let rnd = 42; const hasard = n => (rnd = (rnd * 1103515245 + 12345) % 2147483648) % n;
for (const x of L) {
  const s = S[x.jeu] ??= { n: 0, choix: 0, seule: 0, faux: 0, err: 0, tot: 0, ms: 0, ex: [] }, pairs = L.filter(y => y.jeu === x.jeu && y.texte !== x.texte), audio = son(x.f), t0 = performance.now();
  const inp = await proc(audio), out = await mod.generate({ ...inp, language: x.lang, task: 'transcribe', max_new_tokens: 90 }), dit = tok.batch_decode(out, { skip_special_tokens: true })[0].trim(); s.ms += performance.now() - t0; s.n++;
  const zh = x.lang === 'zh', a = zh ? [...plat(x.texte).replace(/ /g, '')] : plat(x.texte).split(' '), b = zh ? [...plat(dit).replace(/ /g, '')] : plat(dit).split(' '); s.err += Math.min(a.length, dist(a, b)); s.tot += a.length;
  if (!zh) { const autres = [pairs[hasard(pairs.length)].texte, pairs[hasard(pairs.length)].texte], l = [autres[0], x.texte, autres[1]]; if (comprendre(dit, l, (x.lang === 'pt' ? 'es' : x.lang)) === 1) s.choix++; else if (s.ex.length < 4) s.ex.push(x.texte + ' => ' + dit); if (comprendre(dit, [x.texte], (x.lang === 'pt' ? 'es' : x.lang)) === 0) s.seule++; if (comprendre(dit, [autres[0]], (x.lang === 'pt' ? 'es' : x.lang)) === 0) s.faux++; }
}
console.log('\n' + id, dtype); for (const [k, s] of Object.entries(S)) console.log(k.padEnd(18), 'n', s.n, '| bon choix parmi 3 :', Math.round(100 * s.choix / s.n) + '%', '| phrase seule reconnue :', Math.round(100 * s.seule / s.n) + '%', '| fausse acceptée :', Math.round(100 * s.faux / s.n) + '%', '| mots faux :', Math.round(100 * s.err / s.tot) + '%', '|', Math.round(s.ms / s.n), 'ms'); for (const [k, s] of Object.entries(S)) for (const e of s.ex.slice(0, 3)) console.log('  ', k, ':', e.slice(0, 150));
