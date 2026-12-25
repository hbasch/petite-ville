// La liste des modules que index.html fait vérifier au chargement est-elle complète ? node nouveau/atelier/essais/fraicheur.mjs
import { readdirSync, readFileSync } from 'node:fs'; const ici = f => new URL('../../' + f, import.meta.url);
const liste = readFileSync(ici('index.html'), 'utf8').match(/const l = '([^']+)'/)[1].split(' ').sort(), la = readdirSync(ici('moteur')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort(), manque = la.filter(f => !liste.includes(f)), trop = liste.filter(f => !la.includes(f));
console.log(manque.length || trop.length ? 'RATÉ  à ajouter : ' + manque + ' ; à retirer : ' + trop : 'ok    ' + la.length + ' modules'); process.exit(manque.length || trop.length ? 1 : 0);
