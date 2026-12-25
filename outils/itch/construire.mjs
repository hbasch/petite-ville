// Prépare ce qu'on envoie sur itch.io. Mode d'emploi : outils/itch/LISEZMOI.md
//   node outils/itch/construire.mjs demo <dossier>             chapitre 1 de toutes les villes, à jouer dans le navigateur (un zip)
//   node outils/itch/construire.mjs pc <ville,ville> <dossier> villes entières, version Windows à télécharger (un zip ; sous Windows, un dossier à envoyer avec butler)
//   node outils/itch/construire.mjs mac <ville,ville> <dossier> villes entières, version Mac, puces Apple et Intel (un zip ; sous Linux ou Mac, avec rcodesign : RCODESIGN=<chemin>)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { createHash } from 'node:crypto';
const ICI = path.dirname(fileURLToPath(import.meta.url)), DEPOT = path.join(ICI, '../..'), NEUTRALINO = '6.11.0', SOMME = '6f79cd5ade98a2c8bf0aefcf6f598d33ef8b7a3687fcabbe862f07ccec34c39e', VERSION = '0.2.0';
const NOMS = { edimbourg: 'Edinburgh', coyoacan: 'Coyoacan', paris: 'Montmartre', istanbul: 'Istanbul', stockholm: 'Stockholm', perouse: 'Perugia', paraty: 'Paraty', suzhou: 'Suzhou' };
const [, , genre, ...reste] = process.argv, demo = genre === 'demo', villes = demo ? Object.keys(NOMS) : (reste.shift() || '').split(','), sortie = path.resolve(reste[0] || '');
if (!['demo', 'pc', 'mac'].includes(genre) || !reste[0] || villes.some(v => !NOMS[v])) { console.error('node construire.mjs demo <dossier> | pc|mac <' + Object.keys(NOMS).join(',') + '> <dossier>'); process.exit(1); }

const lire = f => fs.readFileSync(f, 'utf8'), copier = (de, vers, filtre) => fs.cpSync(de, vers, { recursive: true, filter: filtre && (f => filtre(f.replaceAll('\\', '/'))) }), json = f => JSON.parse(lire(f));

/* le jeu, avec les seules villes et les seuls chapitres de cette version : ce qui n'est pas vendu n'est pas dans le fichier */
function jeu(vers) {
  const N = path.join(DEPOT, 'nouveau'), S = path.join(vers, 'nouveau'), combien = Object.fromEntries(Object.entries(json(N + '/histoires/chapitres.json')).filter(([v]) => villes.includes(v)).map(([v, n]) => [v, demo ? 1 : n]));
  const garde = f => { const b = path.basename(f), m = /^([a-z]+)-(\d)\.json$/.exec(b); return !m || !NOMS[m[1]] || +m[2] <= (combien[m[1]] || 0); };
  copier(N, S, f => !/\/nouveau\/(atelier|LISEZMOI\.md)/.test(f) && !/\/langues\/voix/.test(f) && garde(f));
  for (const v of Object.keys(NOMS)) if (!combien[v]) for (const f of ['villes/' + v, 'maisons/' + v, 'langues/maison/' + v + '.json']) fs.rmSync(path.join(S, f), { recursive: true, force: true });
  if (demo || !combien.edimbourg) fs.rmSync(S + '/maisons/arthur', { recursive: true, force: true }); /* la maison du chapitre 2 */
  fs.writeFileSync(S + '/histoires/chapitres.json', JSON.stringify(combien));
  const voix = new Set(); for (const f of fs.readdirSync(S + '/langues/chapitres')) for (const [, a] of lire(path.join(S, 'langues/chapitres', f)).matchAll(/"([a-z]{2}\/[^"]+\.mp3)"/g)) voix.add(a);
  for (const a of voix) copier(path.join(DEPOT, 'audio', a), path.join(vers, 'audio', a));
  for (const d of ['assets/musique', 'assets/sons']) copier(path.join(DEPOT, d), path.join(vers, d), f => !/\.md$/.test(f));
  /* dans la page d'itch.io, le service du micro refuse l'adresse : sans réglage Supabase, le bouton ne s'affiche pas et on touche les réponses */
  fs.writeFileSync(vers + '/config.js', (demo ? '' : lire(DEPOT + '/config.js')) + `\nwindow.PV_EDITION = ${JSON.stringify(villes)};\n`);
  if (demo) fs.writeFileSync(vers + '/index.html', lire(S + '/index.html').replace('<head>', '<head><base href="nouveau/">'));
  return voix.size;
}
const fichiers = d => fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter(f => f.isFile());
const zipper = (dossier, zip) => { fs.rmSync(zip, { force: true }); execFileSync('zip', ['-qry9', zip, '.'], { cwd: dossier }); console.log(zip, (fs.statSync(zip).size / 1048576).toFixed(1) + ' Mo'); };

/* le format « asar » que lit Neutralino : la liste des fichiers en JSON, puis les fichiers bout à bout */
function archive(dossier, vers) {
  const racine = { files: {} }, bouts = []; let ou = 0;
  for (const f of fichiers(dossier).map(f => path.relative(dossier, path.join(f.parentPath, f.name)).replaceAll('\\', '/')).sort()) {
    const b = fs.readFileSync(path.join(dossier, f)), p = f.split('/'); let n = racine; for (const d of p.slice(0, -1)) n = n.files[d] ??= { files: {} };
    n.files[p.at(-1)] = { size: b.length, offset: String(ou) }; ou += b.length; bouts.push(b);
  }
  let t = Buffer.from(JSON.stringify(racine)); t = Buffer.concat([t, Buffer.alloc(-t.length & 3, ' ')]); const h = Buffer.alloc(16); [4, t.length + 8, t.length + 4, t.length].forEach((v, i) => h.writeUInt32LE(v, i * 4));
  fs.writeFileSync(vers, Buffer.concat([h, t, ...bouts]));
}
/* le nom et l'icône que Windows montre */
async function habiller(exe, titre) {
  const d = path.join(os.tmpdir(), 'resedit-3.1.1'), m = d + '/node_modules/resedit/dist/index.js';
  if (!fs.existsSync(m)) { fs.mkdirSync(d, { recursive: true }); execFileSync('npm', ['i', '--prefix', d, '--no-audit', '--no-fund', 'resedit@3.1.1'], { stdio: ['ignore', 'ignore', 'inherit'], shell: process.platform === 'win32' }); }
  const R = await import(pathToFileURL(m).href), x = R.NtExecutable.from(exe, { ignoreCert: true }), r = R.NtExecutableResource.from(x), ico = R.Data.IconFile.from(fs.readFileSync(path.join(ICI, 'app/icone.ico')));
  R.Resource.IconGroupEntry.replaceIconsForResource(r.entries, 1, 1033, ico.icons.map(i => i.data));
  const v = R.Resource.VersionInfo.createEmpty(), n = VERSION.split('.').map(Number); v.setFileVersion(...n, 0, 1033); v.setProductVersion(...n, 0, 1033); v.setStringValues({ lang: 1033, codepage: 1200 }, { ProductName: titre, FileDescription: titre }); v.outputToResourceEntries(r.entries);
  r.outputResource(x); return Buffer.from(x.generate());
}

fs.mkdirSync(sortie, { recursive: true }); const T = fs.mkdtempSync(path.join(os.tmpdir(), 'itch-'));
if (demo) {
  const v = jeu(T), n = fichiers(T).length; console.log(n, 'fichiers,', v, 'voix');
  if (n > 1000) throw new Error('itch.io refuse plus de 1 000 fichiers dans un jeu de navigateur');
  /* demo.json : de quoi refaire la même démo dans Chrome depuis le dépôt (envoyer.js). Un fichier est repris tel quel, ou écrit dans la liste quand la démo le change. */
  const liste = { fichiers: [], textes: {} }; for (const f of fichiers(T).map(f => path.relative(T, path.join(f.parentPath, f.name)).replaceAll('\\', '/')).sort()) { const d = path.join(DEPOT, f), t = path.join(T, f); if (fs.existsSync(d) && fs.readFileSync(d).equals(fs.readFileSync(t))) liste.fichiers.push(f); else liste.textes[f] = lire(t); }
  fs.writeFileSync(path.join(ICI, 'demo.json'), JSON.stringify(liste, null, 1) + '\n');
  zipper(T, path.join(sortie, 'chatterville-demo-web.zip'));
} else {
  const nom = villes.map(v => NOMS[v]).join('-'), titre = 'Chatterville ' + nom.replaceAll('-', ' '), court = `chatterville-${nom.toLowerCase()}`;
  /* Neutralino : un petit programme (3 Mo) qui affiche le jeu avec le moteur web déjà présent dans Windows (Edge) et macOS (Safari) */
  const neu = path.join(os.tmpdir(), 'neutralino-' + NEUTRALINO); if (!fs.existsSync(neu)) {
    const z = neu + '.zip', d = neu + '.part'; execFileSync('curl', ['-fsSL', '-o', z, `https://github.com/neutralinojs/neutralinojs/releases/download/v${NEUTRALINO}/neutralinojs-v${NEUTRALINO}.zip`], { stdio: 'inherit' });
    if (createHash('sha256').update(fs.readFileSync(z)).digest('hex') !== SOMME) throw new Error('neutralinojs : somme inattendue');
    fs.mkdirSync(d, { recursive: true }); execFileSync(process.platform === 'win32' ? path.join(process.env.SystemRoot, 'System32/tar.exe') : 'unzip', process.platform === 'win32' ? ['-xf', z, '-C', d] : ['-qo', z, '-d', d]); fs.renameSync(d, neu);
  }
  /* tout le jeu dans un seul fichier, resources.neu, à côté du programme */
  const J = path.join(T, 'ressources'); fs.mkdirSync(J); console.log(jeu(J + '/jeu'), 'voix');
  if (process.env.ESSAI) fs.writeFileSync(J + '/jeu/nouveau/index.html', lire(J + '/jeu/nouveau/index.html').replace('<head>', `<head><script>${lire(path.join(ICI, 'essai/pont.js'))}</script>`));
  fs.writeFileSync(J + '/neutralino.config.json', JSON.stringify({
    applicationId: 'com.hadrienbasch.chatterville.' + nom.toLowerCase(), version: VERSION, defaultMode: 'window', documentRoot: '/jeu/', url: '/nouveau/index.html',
    /* une porte par ville, toujours la même : la partie est gardée sous cette adresse. La changer efface les parties. */
    port: 47810 + (villes.length > 1 ? 90 : Object.keys(NOMS).indexOf(villes[0])),
    enableServer: true, enableNativeAPI: false, exportAuthInfo: false, dataLocation: 'system', logging: { enabled: false, writeToLogFile: false },
    modes: { window: { title: titre, width: 1280, height: 760, minWidth: 480, minHeight: 480, maximize: true, resizable: true, exitProcessOnClose: true, enableInspector: false, newWindowPolicy: 'browser' } },
  }));
  if (genre === 'pc') {
    const D = path.join(T, 'zip', titre); fs.mkdirSync(D, { recursive: true }); archive(J, D + '/resources.neu');
    fs.writeFileSync(path.join(D, titre + '.exe'), await habiller(fs.readFileSync(neu + '/neutralino-win_x64.exe'), titre)); fs.copyFileSync(path.join(ICI, 'app/licences.txt'), D + '/licences.txt');
    if (process.platform === 'win32') { fs.cpSync(D, path.join(sortie, titre), { recursive: true }); console.log(path.join(sortie, titre)); } else zipper(path.join(T, 'zip'), path.join(sortie, court + '-windows.zip'));
  } else {
    const D = path.join(T, 'zip'), B = path.join(D, titre + '.app'), C = B + '/Contents'; fs.mkdirSync(C + '/MacOS', { recursive: true }); fs.mkdirSync(C + '/Resources');
    fs.copyFileSync(neu + '/neutralino-mac_universal', C + '/MacOS/Chatterville'); fs.chmodSync(C + '/MacOS/Chatterville', 0o755); fs.copyFileSync(path.join(ICI, 'app/icone.icns'), C + '/Resources/icone.icns'); fs.copyFileSync(path.join(ICI, 'app/licences.txt'), C + '/Resources/licences.txt');
    /* Neutralino cherche resources.neu à côté du programme, mais la signature d'Apple n'accepte là que des programmes : un lien suffit */
    archive(J, C + '/Resources/resources.neu'); fs.symlinkSync('../Resources/resources.neu', C + '/MacOS/resources.neu');
    const dit = { CFBundleName: titre, CFBundleDisplayName: titre, CFBundleExecutable: 'Chatterville', CFBundleIconFile: 'icone.icns', CFBundleIdentifier: 'com.hadrienbasch.chatterville.' + nom.toLowerCase(), CFBundleInfoDictionaryVersion: '6.0', CFBundlePackageType: 'APPL', CFBundleShortVersionString: VERSION, CFBundleVersion: VERSION, LSApplicationCategoryType: 'public.app-category.educational-games', LSMinimumSystemVersion: '12.0', NSMicrophoneUsageDescription: 'Chatterville listens when you press the microphone button, so you can answer out loud.' };
    fs.writeFileSync(C + '/Info.plist', `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n${Object.entries(dit).map(([k, v]) => `\t<key>${k}</key>\n\t<string>${v}</string>\n`).join('')}\t<key>NSHighResolutionCapable</key>\n\t<true/>\n\t<key>NSAppTransportSecurity</key>\n\t<dict>\n\t\t<key>NSAllowsLocalNetworking</key>\n\t\t<true/>\n\t</dict>\n</dict>\n</plist>\n`);
    /* signature sans compte Apple : sans elle, un Mac à puce Apple dit que l'application est abîmée */
    execFileSync(process.env.RCODESIGN || 'rcodesign', ['sign', B], { stdio: ['ignore', 'ignore', 'inherit'] });
    zipper(D, path.join(sortie, court + '-mac.zip'));
  }
}
fs.rmSync(T, { recursive: true, force: true });
