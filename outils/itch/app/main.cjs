// La version à télécharger : une fenêtre qui lit les fichiers du jeu sur l'ordinateur.
// Le jeu se croit à l'adresse http://localhost/, sans qu'aucun serveur ne tourne : c'est une adresse que le micro et le service « ecoute » acceptent, et la partie y reste gardée.
const { app, BrowserWindow, Menu, protocol, net, session, shell, systemPreferences } = require('electron'), path = require('node:path'), fs = require('node:fs/promises');
const JEU = path.join(__dirname, 'jeu'), ADRESSE = 'http://localhost/nouveau/index.html';
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', glb: 'model/gltf-binary', ttf: 'font/ttf', woff2: 'font/woff2' };
const MAC = process.platform === 'darwin';
if (!app.requestSingleInstanceLock()) app.quit();
let f = null; app.on('second-instance', () => { if (f) { if (f.isMinimized()) f.restore(); f.focus(); } });

async function repondre(req) {
  const u = new URL(req.url); if (u.hostname !== 'localhost') return net.fetch(req, { bypassCustomProtocolHandlers: true });
  const c = path.normalize(path.join(JEU, decodeURIComponent(u.pathname))); if (!c.startsWith(JEU + path.sep)) return new Response('', { status: 403 });
  let o; try { o = await fs.readFile(c); } catch (e) { return new Response('', { status: 404 }); }
  const h = { 'Content-Type': TYPES[path.extname(c).slice(1)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' }, m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m) return new Response(o, { headers: h });
  const a = +m[1], b = Math.min(m[2] ? +m[2] : o.length - 1, o.length - 1); if (a > b) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + o.length } });
  return new Response(o.subarray(a, b + 1), { status: 206, headers: { ...h, 'Content-Range': `bytes ${a}-${b}/${o.length}` } });
}
app.whenReady().then(() => {
  protocol.handle('http', repondre);
  /* seul le micro est permis, et seulement au jeu */
  session.defaultSession.setPermissionRequestHandler(async (w, p, rep) => {
    const oui = (p === 'media' || p === 'fullscreen') && w.getURL().startsWith('http://localhost/');
    rep(oui && (p !== 'media' || !MAC || await systemPreferences.askForMediaAccess('microphone'))); /* le Mac pose aussi sa propre question */
  });
  if (MAC) Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { label: 'Window', submenu: [{ role: 'minimize' }, { role: 'togglefullscreen' }] }]));
  f = new BrowserWindow({ width: 1280, height: 760, minWidth: 480, minHeight: 480, backgroundColor: '#1f1a2e', autoHideMenuBar: true, title: 'Chatterville', icon: path.join(JEU, '../icone.png'), show: false });
  if (!MAC) f.setMenu(null); f.once('ready-to-show', () => { f.maximize(); f.show(); });
  f.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') f.setFullScreen(!f.isFullScreen()); });
  f.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  f.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('http://localhost/')) e.preventDefault(); });
  f.loadURL(ADRESSE);
});
app.on('window-all-closed', () => app.quit());
