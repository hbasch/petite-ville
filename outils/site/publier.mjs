// Le site public, sans rien de ce qui se vend. Mode d'emploi : outils/site/LISEZMOI.md
//   node outils/site/publier.mjs <dossier vide>
// Seuls les fichiers suivis par git et nommés ici partent : un dossier nouveau reste privé tant qu'il n'est pas ajouté.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { DEPOT, lire, PAYANTS } from './commun.mjs';
const S = process.argv[2] && path.resolve(process.argv[2]); if (!S || (fs.existsSync(S) && fs.readdirSync(S).length)) { console.error('node outils/site/publier.mjs <dossier vide>'); process.exit(1); }
// L'ancien jeu (la racine du dépôt) et sa page de présentation (site/) ne partent pas : il raconte une bonne part du chapitre 2 d'Édimbourg. Son adresse mène au jeu.
const DOSSIERS = ['assets/musique', 'assets/sons', 'assets/icon-', 'audio', 'boutique', 'nouveau'], RACINE = ['config.js'], prive = new Set(PAYANTS.flatMap(c => [c.histoire, c.textes, ...c.sons.map(f => 'audio/' + f)]));
const part = f => !prive.has(f) && !/\.(md|py|sh)$/.test(f) && !f.startsWith('nouveau/atelier/') && f !== 'boutique/package.json' && !/^audio\/.*\.json$/.test(f) && (RACINE.includes(f) || DOSSIERS.some(d => f.startsWith(d.endsWith('-') ? d : d + '/')));
const fichiers = execFileSync('git', ['ls-files', '-z'], { cwd: DEPOT, maxBuffer: 1e8 }).toString().split('\0').filter(f => f && part(f));
let taille = 0; for (const f of fichiers) { const v = path.join(S, f); fs.mkdirSync(path.dirname(v), { recursive: true }); fs.copyFileSync(path.join(DEPOT, f), v); taille += fs.statSync(v).size; }
fs.writeFileSync(path.join(S, 'index.html'), '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Chatterville</title><meta http-equiv="refresh" content="0;url=/chatterville/play/"><a href="/chatterville/play/">Chatterville</a></html>\n');

/* contrôle : aucune phrase d'un chapitre payant dans ce qui part, sauf une phrase de tous les jours, déjà dans un chapitre 1 ou dans les textes d'une langue */
const phrases = o => typeof o === 'string' ? (o.length > 34 && /\s/.test(o) ? [o] : []) : o && typeof o === 'object' ? Object.values(o).flatMap(phrases) : [];
const parti = fichiers.filter(f => /\.(js|json|html)$/.test(f) && !/\/lib\/|decor3d/.test(f)).map(f => [f, fs.readFileSync(path.join(S, f), 'utf8')]), un = parti.filter(([f]) => /-1\.json$|nouveau\/langues\/[a-z]{2}\.json$/.test(f)).map(([, t]) => t).join('\n');
const fuites = {}; let lues = 0; for (const c of PAYANTS) for (const p of new Set([c.histoire, c.textes].flatMap(f => phrases(JSON.parse(lire(f)))))) { const q = JSON.stringify(p).slice(1, -1); lues++; if (un.includes(q)) continue; for (const [f, t] of parti) if (t.includes(q)) (fuites[f] = fuites[f] || []).push(c.nom + ' : ' + p); }
console.log(fichiers.length, 'fichiers,', (taille / 1048576).toFixed(0), 'Mo ;', lues, 'phrases payantes cherchées');
for (const f in fuites) console.log('PAYANT DANS', f, fuites[f].length, '\n   ', fuites[f].slice(0, 3).join('\n    '));
if (!/prives: true/.test(lire('config.js'))) console.log('Attention : « prives » est à false dans config.js, le jeu cherchera les chapitres payants sur le site et ne les trouvera pas.');
process.exit(Object.keys(fuites).length ? 1 : 0);
