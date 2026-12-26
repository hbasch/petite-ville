// Ce qui est payant : les chapitres 2 et 3 de chaque ville, et les voix qui ne servent qu'à eux.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const DEPOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), lire = f => fs.readFileSync(path.join(DEPOT, f), 'utf8');
const voixDe = f => new Set([...lire(f).matchAll(/"([a-z]{2}\/[^"]+\.mp3)"/g)].map(m => m[1])), TEXTES = 'nouveau/langues/chapitres/';
const villes = Object.entries(JSON.parse(lire('nouveau/histoires/chapitres.json'))), gratuites = new Set(villes.flatMap(([v]) => [...voixDe(`${TEXTES}${v}-1.json`)]));
export const PAYANTS = villes.flatMap(([v, n]) => Array.from({ length: n - 1 }, (_, i) => {
  const nom = `${v}-${i + 2}`, histoire = `nouveau/histoires/${nom}.json`, textes = `${TEXTES}${nom}.json`; return { nom, histoire, textes, sons: [...voixDe(textes)].filter(x => !gratuites.has(x)).sort() };
}));
