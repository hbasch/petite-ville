// À lancer dans la page « Edit game » d'itch.io : refait la démo à partir du dépôt public et rend le zip prêt à envoyer.
//   const zip = await demoItch('<commit>')
// La liste des fichiers vient de demo.json, écrit par « construire.mjs demo ».
window.demoItch = async commit => {
  const B = `https://raw.githubusercontent.com/hbasch/petite-ville/${commit}/`, liste = await (await fetch(B + 'outils/itch/demo.json')).json(), E = new TextEncoder();
  const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = o => { let c = ~0; for (let i = 0; i < o.length; i++) c = T[(c ^ o[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const prendre = async (f, essai = 0) => { try { const r = await fetch(B + f.split('/').map(encodeURIComponent).join('/')); if (!r.ok) throw new Error(r.status + ' ' + f); return new Uint8Array(await r.arrayBuffer()); } catch (e) { if (essai > 3) throw e; await new Promise(r => setTimeout(r, 800 * 2 ** essai)); return prendre(f, essai + 1); } };
  const F = Object.entries(liste.textes).map(([n, t]) => [n, E.encode(t)]), file = [...liste.fichiers];
  await Promise.all(Array.from({ length: 8 }, async () => { while (file.length) { const f = file.shift(); F.push([f, await prendre(f)]); } }));
  F.sort((a, b) => a[0] < b[0] ? -1 : 1);
  /* un zip sans compression : itch.io le déplie de toute façon */
  const corps = [], table = []; let ou = 0;
  for (const [nom, o] of F) {
    const n = E.encode(nom), somme = crc(o), commun = v => { v.setUint16(0, 20, true); v.setUint16(2, 0x800, true); v.setUint16(6, 0, true); v.setUint16(8, 0x5c21, true); v.setUint32(10, somme, true); v.setUint32(14, o.length, true); v.setUint32(18, o.length, true); v.setUint16(22, n.length, true); };
    const a = new Uint8Array(30), b = new Uint8Array(46); new DataView(a.buffer).setUint32(0, 0x04034b50, true); commun(new DataView(a.buffer, 4));
    const v = new DataView(b.buffer); v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); commun(new DataView(b.buffer, 6)); v.setUint32(42, ou, true);
    corps.push(a, n, o); table.push(b, n); ou += 30 + n.length + o.length;
  }
  const taille = table.reduce((s, x) => s + x.length, 0), fin = new Uint8Array(22), v = new DataView(fin.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, F.length, true); v.setUint16(10, F.length, true); v.setUint32(12, taille, true); v.setUint32(16, ou, true);
  return new File([...corps, ...table, fin], 'chatterville-demo-web.zip', { type: 'application/zip' });
};
