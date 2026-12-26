// Prépare les fichiers à déposer dans l'espace privé « chapitres » de Supabase. Mode d'emploi : outils/site/LISEZMOI.md
//   node outils/site/chapitres.mjs <dossier vide>
import fs from 'node:fs'; import path from 'node:path'; import { DEPOT, lire, PAYANTS } from './commun.mjs';
const S = process.argv[2] && path.resolve(process.argv[2]); if (!S || (fs.existsSync(S) && fs.readdirSync(S).length)) { console.error('node outils/site/chapitres.mjs <dossier vide>'); process.exit(1); }
if (!path.relative(DEPOT, S).startsWith('..')) { console.error('Un dossier hors du dépôt, sinon ces fichiers risquent d\'être publiés.'); process.exit(1); }
fs.mkdirSync(S, { recursive: true }); let voix = 0;
for (const c of PAYANTS) {
  fs.writeFileSync(path.join(S, c.nom + '.json'), JSON.stringify({ histoire: JSON.parse(lire(c.histoire)), textes: JSON.parse(lire(c.textes)), sons: c.sons }));
  for (const f of c.sons) { const v = path.join(S, 'audio', f); fs.mkdirSync(path.dirname(v), { recursive: true }); fs.copyFileSync(path.join(DEPOT, 'audio', f), v); voix++; }
}
console.log(PAYANTS.length, 'chapitres,', voix, 'voix :', S);
