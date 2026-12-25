// Prépare ce qu'on envoie sur itch.io. Mode d'emploi : outils/itch/LISEZMOI.md
//   node outils/itch/construire.mjs demo <dossier>             chapitre 1 de toutes les villes, à jouer dans le navigateur (un zip)
//   node outils/itch/construire.mjs pc <ville,ville> <dossier> villes entières, version Windows à télécharger (un zip ; sous Windows, un dossier à envoyer avec butler)
//   node outils/itch/construire.mjs mac <ville,ville> <dossier> [arm64|x64] villes entières, version Mac : un zip pour les puces Apple, un pour Intel (sous Linux ou Mac, avec rcodesign : RCODESIGN=<chemin>)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url)), DEPOT = path.join(ICI, '../..'), ELECTRON = '45.8.2', VERSION = '0.1.0';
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

fs.mkdirSync(sortie, { recursive: true }); const T = fs.mkdtempSync(path.join(os.tmpdir(), 'itch-'));
if (demo) {
  const v = jeu(T), n = fichiers(T).length; console.log(n, 'fichiers,', v, 'voix');
  if (n > 1000) throw new Error('itch.io refuse plus de 1 000 fichiers dans un jeu de navigateur');
  /* demo.json : de quoi refaire la même démo dans Chrome depuis le dépôt (envoyer.js). Un fichier est repris tel quel, ou écrit dans la liste quand la démo le change. */
  const liste = { fichiers: [], textes: {} }; for (const f of fichiers(T).map(f => path.relative(T, path.join(f.parentPath, f.name)).replaceAll('\\', '/')).sort()) { const d = path.join(DEPOT, f), t = path.join(T, f); if (fs.existsSync(d) && fs.readFileSync(d).equals(fs.readFileSync(t))) liste.fichiers.push(f); else liste.textes[f] = lire(t); }
  fs.writeFileSync(path.join(ICI, 'demo.json'), JSON.stringify(liste, null, 1) + '\n');
  zipper(T, path.join(sortie, 'chatterville-demo-web.zip'));
} else {
  const nom = villes.map(v => NOMS[v]).join('-'), titre = 'Chatterville ' + nom.replaceAll('-', ' ');
  const electron = systeme => { const f = `electron-v${ELECTRON}-${systeme}.zip`, z = path.join(os.tmpdir(), f); if (!fs.existsSync(z)) { execFileSync('curl', ['-fsSL', '-o', z + '.part', `https://github.com/electron/electron/releases/download/v${ELECTRON}/${f}`], { stdio: 'inherit' }); fs.renameSync(z + '.part', z); } return z; };
  const application = A => {
    fs.mkdirSync(A); copier(path.join(ICI, 'app'), A); console.log(jeu(A + '/jeu'), 'voix');
    fs.writeFileSync(A + '/package.json', JSON.stringify({ name: 'chatterville-' + nom.toLowerCase(), productName: 'Chatterville ' + nom, version: VERSION, main: 'main.cjs' }));
  };
  if (genre === 'pc') {
    const cache = electron('win32-x64'), D = path.join(T, 'Chatterville ' + nom); fs.mkdirSync(D); process.platform === 'win32' ? execFileSync(path.join(process.env.SystemRoot, 'System32/tar.exe'), ['-xf', cache, '-C', D]) : execFileSync('unzip', ['-q', cache, '-d', D]);
    fs.renameSync(D + '/electron.exe', D + '/Chatterville.exe'); fs.rmSync(D + '/resources/default_app.asar', { force: true });
    for (const f of fs.readdirSync(D + '/locales')) if (!/^(en-US|fr|es|es-419|tr)\.pak$/.test(f)) fs.rmSync(path.join(D, 'locales', f));
    application(D + '/resources/app');
    if (process.platform === 'win32') { fs.cpSync(D, path.join(sortie, 'Chatterville ' + nom), { recursive: true }); console.log(path.join(sortie, 'Chatterville ' + nom)); } else zipper(T, path.join(sortie, `chatterville-${nom.toLowerCase()}-windows.zip`));
  } else for (const puce of reste[1] ? [reste[1]] : ['arm64', 'x64']) {
    const D = path.join(T, puce), B = path.join(D, titre + '.app'), C = B + '/Contents', R = C + '/Resources'; fs.mkdirSync(D);
    execFileSync('unzip', ['-q', electron('darwin-' + puce), 'Electron.app/*', '-d', D]); fs.renameSync(D + '/Electron.app', B);
    fs.renameSync(C + '/MacOS/Electron', C + '/MacOS/Chatterville'); for (const f of ['default_app.asar', 'electron.icns']) fs.rmSync(path.join(R, f)); fs.copyFileSync(path.join(ICI, 'mac/icone.icns'), R + '/icone.icns');
    /* le nom des programmes « Electron Helper » ne change pas : Electron les cherche sous ce nom */
    const dit = { CFBundleDisplayName: titre, CFBundleName: titre, CFBundleExecutable: 'Chatterville', CFBundleIconFile: 'icone.icns', CFBundleIdentifier: 'com.hadrienbasch.chatterville.' + nom.toLowerCase(), CFBundleShortVersionString: VERSION, CFBundleVersion: VERSION, LSApplicationCategoryType: 'public.app-category.educational-games', NSMicrophoneUsageDescription: 'Chatterville listens when you press the microphone button, so you can answer out loud.' };
    let p = lire(C + '/Info.plist').replace(/\t<key>ElectronAsarIntegrity<\/key>\n\t<dict>[\s\S]*?\n\t<\/dict>\n/, '').replace(/\t<key>NS(AudioCapture|BluetoothAlways|BluetoothPeripheral|Camera)UsageDescription<\/key>\n\t<string>.*<\/string>\n/g, '');
    for (const [k, v] of Object.entries(dit)) { const q = p.replace(new RegExp(`(<key>${k}</key>\\s*<string>)[^<]*`), (_, a) => a + v); if (!q.includes(v)) throw new Error('Info.plist : ' + k); p = q; }
    fs.writeFileSync(C + '/Info.plist', p);
    /* leur fiche ne dit pas quel programme lancer : sans cette ligne, rcodesign ne les signe pas et le Mac refuse la signature de l'ensemble */
    for (const h of fs.readdirSync(C + '/Frameworks').filter(f => /^Electron Helper.*\.app$/.test(f))) { const f = path.join(C, 'Frameworks', h, 'Contents/Info.plist'); fs.writeFileSync(f, lire(f).replace('<dict>', `<dict>\n\t<key>CFBundleExecutable</key>\n\t<string>${h.slice(0, -4)}</string>`).replace('com.github.Electron.helper', dit.CFBundleIdentifier + '.helper')); }
    application(R + '/app');
    /* signature sans compte Apple : sans elle, un Mac à puce Apple dit que l'application est abîmée */
    execFileSync(process.env.RCODESIGN || 'rcodesign', ['sign', B], { stdio: ['ignore', 'ignore', 'inherit'] });
    if (!lire(C + '/_CodeSignature/CodeResources').includes('Electron Helper (GPU).app')) throw new Error('signature incomplète');
    zipper(D, path.join(sortie, `chatterville-${nom.toLowerCase()}-mac-${puce === 'x64' ? 'intel' : 'apple'}.zip`));
  }
}
fs.rmSync(T, { recursive: true, force: true });
