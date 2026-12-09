/* (09/12) Style « Pop-up papier » dans le jeu : ?rendu=popup (Wrocław d'abord : ?rendu=popup&pays=pl).
   La ville en pâte à modeler reste construite telle quelle (positions, collisions, zones à toucher, histoires, app.js),
   mais la caméra ne la voit plus : elle est sur le calque 0, et la caméra ne regarde que le calque 1, où ce fichier pose
   la maquette en cartes imprimées du moteur Cozy (moteur/cozy.js). Le toucher passe toujours par la ville d'origine (invisible).
   Tout est dessiné au canvas : aucun fichier image. */
(function () {
'use strict';
const TAU = Math.PI * 2, LAYER = 1, FPX = 40; /* pixels de carte par mètre */
const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); g.fill(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const line = (g, x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const shade = (c, k) => { const o = new THREE.Color(c); const t = k < 0 ? 0 : 1, a = Math.abs(k); o.r += (t - o.r) * a; o.g += (t - o.g) * a; o.b += (t - o.b) * a; return '#' + o.getHexString(); };

/* ---------------- réglages du moteur (table, projecteur, ombres brunes) ---------------- */
const STYLE = { mode: 1, curve: 0, band: [-.25, .3], shade: [.74, .68, .64], hemi: .04, grain: .06, fog: [60, 120], clear: '#120b07', fogCol: '#120b07',
  sun: [-.62, .58, .5], shadowCol: '#2b170b', shadowA: .4, spot: [0, 0, 16, 34], spotMin: .18 };

/* ---------------- dessins ---------------- */
function picto(g, kind, P) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'bread') { g.fillStyle = '#e0a253'; ell(g, 0, 3, 31, 19); g.strokeStyle = '#fbe6b8'; g.lineWidth = 5; for (let i = -1; i <= 1; i++) line(g, i * 15 - 5, -7, i * 15 + 5, 11); }
  else if (kind === 'flower') { g.fillStyle = '#ffa3b4'; for (let i = 0; i < 5; i++) ell(g, Math.cos(i * 1.2566 - 1.57) * 17, Math.sin(i * 1.2566 - 1.57) * 17, 12, 12); g.fillStyle = '#ffd166'; ell(g, 0, 0, 10, 10); }
  else if (kind === 'cup') { g.fillStyle = P.cream; rr(g, -22, -6, 38, 30, 10); g.fill(); g.strokeStyle = P.cream; g.lineWidth = 6; g.beginPath(); g.arc(18, 8, 10, -1.3, 1.3); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(-10, -14); g.quadraticCurveTo(-16, -22, -8, -30); g.moveTo(4, -14); g.quadraticCurveTo(-2, -22, 6, -30); g.stroke(); }
  else if (kind === 'mail') { g.fillStyle = P.cream; rr(g, -28, -18, 56, 38, 5); g.fill(); g.strokeStyle = P.sign; g.lineWidth = 4; g.beginPath(); g.moveTo(-26, -15); g.lineTo(0, 5); g.lineTo(26, -15); g.stroke(); }
  else if (kind === 'book') { g.fillStyle = P.cream; g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(-16, -22, -32, -16); g.lineTo(-32, 20); g.quadraticCurveTo(-16, 14, 0, 22); g.quadraticCurveTo(16, 14, 32, 20); g.lineTo(32, -16); g.quadraticCurveTo(16, -22, 0, -14); g.fill(); g.strokeStyle = P.sign; g.lineWidth = 3; line(g, 0, -14, 0, 22); }
  else if (kind === 'cross') { g.fillStyle = '#7fd38a'; rr(g, -10, -28, 20, 56, 4); g.fill(); rr(g, -28, -10, 56, 20, 4); g.fill(); }
  else if (kind === 'pierogi') { g.fillStyle = '#f6e2b0'; for (const [x, y] of [[-14, 6], [14, 6], [0, -10]]) { g.beginPath(); g.arc(x, y, 15, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = '#d8b070'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 12, Math.PI + .3, -.3); g.stroke(); } }
  else if (kind === 'pint') { g.fillStyle = '#d89a24'; rr(g, -15, -20, 30, 44, 5); g.fill(); g.fillStyle = '#fff6e2'; rr(g, -17, -28, 34, 12, 6); g.fill(); }
  else { g.fillStyle = P.cream; ell(g, 0, 0, 34, 34); g.strokeStyle = P.ink; g.lineWidth = 5; line(g, 0, 0, 0, -22); line(g, 0, 0, 15, 7); g.fillStyle = P.ink; for (let i = 0; i < 12; i++) ell(g, Math.cos(i * .5236) * 28, Math.sin(i * .5236) * 28, 2.4, 2.4); }
}
function drawSign(g, w, h, kind, P, col) {
  const r = w / 2; g.save(); g.translate(r, r); g.scale(r / 64, r / 64);
  g.fillStyle = P.cream; ell(g, 0, 0, 60, 60); g.fillStyle = col || P.sign; ell(g, 0, 0, 51, 51); picto(g, kind, P); g.restore();
}
/* façade de kamienica : rez-de-chaussée de boutique (vitrine, porte, auvent rayé, enseigne ronde), étages de fenêtres à frontons,
   pignon à redents ou baroque, ou attique à créneaux pour la mairie ; contour d'encre, comme une carte imprimée */
function drawFacade(g, w, h, f, P) {
  const px = FPX, X = m => w / 2 + m * px, Y = m => h - 6 - m * px, W = f.W, Hw = f.H, wall = f.wall, front = f.front || P.timber;
  /* silhouette */
  const sil = () => {
    g.beginPath(); g.moveTo(X(-W / 2), Y(0)); g.lineTo(X(W / 2), Y(0)); g.lineTo(X(W / 2), Y(Hw));
    if (f.gable === 'step') { const n = 3, th = W * .13, sw = (W / 2 - th) / n, sh = f.GH / n, pts = []; let x = W / 2, y = Hw; for (let i = 0; i < n; i++) { y += sh; pts.push([x, y]); x -= sw; pts.push([x, y]); } pts.forEach(p => g.lineTo(X(p[0]), Y(p[1]))); pts.slice().reverse().forEach(p => g.lineTo(X(-p[0]), Y(p[1]))); }
    else if (f.gable === 'curve') { const t = W * .17; g.quadraticCurveTo(X(W / 2), Y(Hw + f.GH * .45), X(t + .25), Y(Hw + f.GH * .6)); g.lineTo(X(t), Y(Hw + f.GH * .85)); g.quadraticCurveTo(X(0), Y(Hw + f.GH * 1.2), X(-t), Y(Hw + f.GH * .85)); g.lineTo(X(-t - .25), Y(Hw + f.GH * .6)); g.quadraticCurveTo(X(-W / 2), Y(Hw + f.GH * .45), X(-W / 2), Y(Hw)); }
    else { const n = Math.round(W / .8); for (let i = 0; i < n; i++) { const x0 = W / 2 - i * W / n, x1 = x0 - W / n; g.lineTo(X(x0), Y(Hw + (i % 2 ? 0 : .35))); g.lineTo(X(x1), Y(Hw + (i % 2 ? 0 : .35))); } g.lineTo(X(-W / 2), Y(Hw)); }
    g.closePath();
  };
  g.fillStyle = wall; sil(); g.fill();
  g.save(); sil(); g.clip();
  /* corniche et bandeaux */
  g.fillStyle = 'rgba(255,248,232,.85)'; g.fillRect(X(-W / 2), Y(Hw), W * px, .16 * px); g.fillRect(X(-W / 2), Y(2.55), W * px, .12 * px);
  g.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 40; i++) { const x = X(-W / 2 + ((i * 37) % 97) / 97 * W), y = Y(.3 + ((i * 53) % 89) / 89 * (Hw - .3)); ell(g, x, y, 2.2, 1.6); }
  /* fenêtres des étages, à frontons blancs */
  const nw = W > 6 ? 4 : 3, gap = W / nw;
  for (let y = 3.05; y + 1.25 < Hw - .15; y += 1.62) for (let i = 0; i < nw; i++) {
    const cx = -W / 2 + gap * (i + .5), ww = .62, wh = 1.05;
    g.fillStyle = P.cream; rr(g, X(cx - ww / 2 - .1), Y(y + wh + .08), (ww + .2) * px, (wh + .16) * px, 3); g.fill();
    g.beginPath(); g.moveTo(X(cx - ww / 2 - .18), Y(y + wh + .12)); g.lineTo(X(cx), Y(y + wh + .42)); g.lineTo(X(cx + ww / 2 + .18), Y(y + wh + .12)); g.closePath(); g.fill();
    g.fillStyle = f.night ? '#ffd27a' : '#5f7f99'; g.fillRect(X(cx - ww / 2), Y(y + wh), ww * px, wh * px);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(X(cx - ww / 2), Y(y + wh)); g.lineTo(X(cx), Y(y + wh)); g.lineTo(X(cx - ww / 2), Y(y + wh * .45)); g.closePath(); g.fill();
    g.strokeStyle = P.cream; g.lineWidth = .06 * px; line(g, X(cx), Y(y), X(cx), Y(y + wh)); line(g, X(cx - ww / 2), Y(y + wh * .62), X(cx + ww / 2), Y(y + wh * .62));
    g.fillStyle = '#5a9a4a'; rr(g, X(cx - ww / 2 - .05), Y(y + .02), (ww + .1) * px, .14 * px, 3); g.fill();
    for (let k = 0; k < 4; k++) { g.fillStyle = P.flower[(k + i) % P.flower.length]; ell(g, X(cx - ww / 2 + .1 + k * .15), Y(y + .1), .06 * px, .06 * px); }
  }
  /* pignon : oculus ou horloge */
  if (f.hall) {
    g.fillStyle = P.cream; ell(g, X(0), Y(Hw - .95), .62 * px, .62 * px); g.fillStyle = '#23305a'; ell(g, X(0), Y(Hw - .95), .52 * px, .52 * px);
    g.strokeStyle = '#e8c35a'; g.lineWidth = .06 * px; line(g, X(0), Y(Hw - .95), X(0), Y(Hw - .58)); line(g, X(0), Y(Hw - .95), X(.25), Y(Hw - .85));
    g.fillStyle = '#e8c35a'; for (let i = 0; i < 12; i++) ell(g, X(Math.cos(i * .5236) * .43), Y(Hw - .95 + Math.sin(i * .5236) * .43), 2, 2);
  } else if (f.gable !== 'flat') { g.fillStyle = P.cream; ell(g, X(0), Y(Hw + f.GH * .42), .36 * px, .36 * px); g.fillStyle = '#5f7f99'; ell(g, X(0), Y(Hw + f.GH * .42), .26 * px, .26 * px); }
  /* rez-de-chaussée */
  g.fillStyle = front; g.fillRect(X(-W / 2 + .2), Y(2.45), (W - .4) * px, 2.45 * px);
  const doorX = f.hall ? 0 : W * .28, dw = f.hall ? 1.3 : .95;
  g.fillStyle = P.cream; rr(g, X(doorX - dw / 2 - .08), Y(2.12), (dw + .16) * px, 2.12 * px, 8); g.fill();
  g.fillStyle = shade(front, -.25); rr(g, X(doorX - dw / 2), Y(2.0), dw * px, 2.0 * px, 6); g.fill();
  g.fillStyle = '#f2c14e'; ell(g, X(doorX + dw * .32), Y(1.0), .06 * px, .06 * px);
  if (!f.hall) {
    const vx0 = -W / 2 + .45, vx1 = doorX - dw / 2 - .35;
    g.fillStyle = P.cream; g.fillRect(X(vx0 - .08), Y(1.98), (vx1 - vx0 + .16) * px, 1.5 * px);
    g.fillStyle = f.night ? '#ffd27a' : '#7ea3b8'; g.fillRect(X(vx0), Y(1.9), (vx1 - vx0) * px, 1.34 * px);
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(X(vx0), Y(1.9)); g.lineTo(X(vx0 + .7), Y(1.9)); g.lineTo(X(vx0), Y(1.1)); g.closePath(); g.fill();
    /* la marchandise en vitrine */
    for (let k = 0; k < 5; k++) { g.fillStyle = P.goods[(k + f.i) % P.goods.length]; ell(g, X(vx0 + .3 + k * (vx1 - vx0 - .6) / 4), Y(.72), .13 * px, .1 * px); }
  } else { for (const sx of [-1, 1]) { g.fillStyle = P.cream; rr(g, X(sx * 2 - .45), Y(2.0), .9 * px, 1.3 * px, 18); g.fill(); g.fillStyle = '#7ea3b8'; rr(g, X(sx * 2 - .36), Y(1.92), .72 * px, 1.16 * px, 14); g.fill(); } }
  /* auvent rayé */
  if (f.awning) {
    const ax0 = -W / 2 + .25, ax1 = f.hall ? W / 2 - .25 : doorX - dw / 2 - .15, n = Math.max(3, Math.round((ax1 - ax0) / .32)), sw = (ax1 - ax0) / n;
    for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? P.cream : f.awning; g.beginPath(); g.moveTo(X(ax0 + k * sw), Y(2.5)); g.lineTo(X(ax0 + (k + 1) * sw), Y(2.5)); g.lineTo(X(ax0 + (k + 1) * sw), Y(2.12)); g.arc(X(ax0 + (k + .5) * sw), Y(2.12), sw / 2 * px, 0, Math.PI); g.closePath(); g.fill(); }
  }
  g.restore();
  /* trait d'encre autour */
  g.strokeStyle = P.ink; g.lineWidth = 2.5; g.lineJoin = 'round'; sil(); g.stroke();
  /* enseigne ronde suspendue */
  if (f.shop) { g.save(); g.translate(X(f.hall ? -1.25 : doorX) - .5 * px, Y(f.hall ? 3.2 : 3.35) - .5 * px); drawSign(g, px, px, f.shop, P, f.signCol); g.restore(); }
}
function drawTiles(g, w, h, col) {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  for (let j = 0; j <= h / 22; j++) for (let i = -1; i <= w / 26; i++) { const x = i * 26 + (j % 2 ? 13 : 0), y = j * 22; g.fillStyle = (i + j) % 3 ? shade(col, .08) : shade(col, -.06); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y); g.lineTo(x + 26, y + 11); g.arc(x + 13, y + 11, 13, 0, Math.PI); g.closePath(); g.fill(); g.strokeStyle = shade(col, -.25); g.lineWidth = 1.5; g.stroke(); }
}
function drawTree(g, w, h, P, k, seed) {
  const rnd = Cozy.rng(seed), cx = w / 2;
  g.fillStyle = P.trunk; g.beginPath(); g.moveTo(cx - 14, h - 4); g.lineTo(cx - 8, h * .5); g.lineTo(cx + 8, h * .5); g.lineTo(cx + 14, h - 4); g.closePath(); g.fill();
  g.strokeStyle = P.trunk; g.lineWidth = 7; g.lineCap = 'round'; line(g, cx, h * .62, cx - 30, h * .44); line(g, cx, h * .58, cx + 32, h * .4);
  const dark = shade(P.leaf, -.3), mid = shade(P.leaf, k * .06 - .03), light = shade(P.leaf, .35);
  const C = [[0, -6, 74], [-46, 16, 52], [48, 12, 54], [-26, -40, 50], [30, -42, 48], [0, 32, 56]];
  g.fillStyle = dark; for (const c of C) ell(g, cx + c[0], h * .38 + c[1] + 6, c[2] * .98, c[2] * .9);
  g.fillStyle = mid; for (const c of C) ell(g, cx + c[0], h * .38 + c[1], c[2] * .92, c[2] * .84);
  g.fillStyle = light; g.globalAlpha = .55; for (let i = 0; i < 24; i++) { const a = rnd() * TAU, r = rnd() * 72; g.beginPath(); g.ellipse(cx + Math.cos(a) * r, h * .36 + Math.sin(a) * r * .8, 8, 4, rnd() * 3, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
}
function drawLamp(g, w, h, P) {
  g.fillStyle = P.metal; g.fillRect(w / 2 - 4, 58, 8, h - 70); rr(g, w / 2 - 12, h - 16, 24, 14, 5); g.fill();
  g.beginPath(); g.moveTo(w / 2 - 20, 22); g.lineTo(w / 2, 4); g.lineTo(w / 2 + 20, 22); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w / 2 - 18, 20); g.lineTo(w / 2 + 18, 20); g.lineTo(w / 2 + 11, 60); g.lineTo(w / 2 - 11, 60); g.closePath(); g.fill();
  g.fillStyle = P.glass; g.beginPath(); g.moveTo(w / 2 - 12, 26); g.lineTo(w / 2 + 12, 26); g.lineTo(w / 2 + 7, 55); g.lineTo(w / 2 - 7, 55); g.closePath(); g.fill();
}
function drawBench(g, w, h, P) {
  g.fillStyle = P.metal; g.fillRect(16, 48, 9, h - 52); g.fillRect(w - 25, 48, 9, h - 52);
  g.fillStyle = P.wood; rr(g, 6, 10, w - 12, 15, 6); g.fill(); rr(g, 6, 30, w - 12, 15, 6); g.fill(); g.fillStyle = P.timber; rr(g, 2, 56, w - 4, 16, 7); g.fill();
}
function drawFountain(g, w, h, P, pl) {
  const cx = w / 2;
  g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.lineCap = 'round'; g.globalAlpha = .9;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 10, 70); g.quadraticCurveTo(cx + s * 60, 56, cx + s * 74, h - 34); g.stroke(); }
  g.globalAlpha = 1;
  if (pl) { /* le krasnal de bronze assis sur la colonne */
    g.fillStyle = '#8a6a3a'; ell(g, cx, 66, 20, 18); g.fillStyle = '#b88a4a'; ell(g, cx, 46, 13, 13); g.fillStyle = '#7a2a2e'; g.beginPath(); g.moveTo(cx - 14, 42); g.lineTo(cx, 12); g.lineTo(cx + 14, 42); g.closePath(); g.fill(); g.fillStyle = '#e8e0d0'; ell(g, cx, 56, 9, 8);
  } else { g.fillStyle = P.water; ell(g, cx, 54, 13, 13); }
  g.fillStyle = P.stone2; g.beginPath(); g.moveTo(cx - 22, h - 6); g.lineTo(cx - 12, 84); g.lineTo(cx + 12, 84); g.lineTo(cx + 22, h - 6); g.closePath(); g.fill();
  g.fillStyle = P.stone; g.beginPath(); g.ellipse(cx, 96, 70, 24, 0, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = P.water; ell(g, cx, 96, 62, 8);
}
function drawStall(g, w, h, P, col) {
  g.fillStyle = P.wood; g.fillRect(10, 40, 8, h - 44); g.fillRect(w - 18, 40, 8, h - 44); rr(g, 4, h * .55, w - 8, h * .22, 6); g.fill();
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? P.cream : col; g.beginPath(); const x0 = k * w / 7, x1 = (k + 1) * w / 7; g.moveTo(x0, 10); g.lineTo(x1, 10); g.lineTo(x1, 40); g.arc((x0 + x1) / 2, 40, w / 14, 0, Math.PI); g.closePath(); g.fill(); }
  for (let k = 0; k < 9; k++) { g.fillStyle = P.goods[k % P.goods.length]; ell(g, 22 + k * (w - 44) / 8, h * .53, 9, 8); }
}
function drawPostbox(g, w, h, col) { g.fillStyle = col; rr(g, 8, 10, w - 16, h - 24, 12); g.fill(); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(18, 34, w - 36, 6); g.fillStyle = '#2a2a2a'; g.fillRect(w / 2 - 6, h - 16, 12, 14); }
function drawCat(g, w, h, c) {
  const d = shade(c, -.2);
  g.strokeStyle = d; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .68, h - 14); g.quadraticCurveTo(w * .98, h - 18, w * .86, h * .5); g.stroke();
  g.fillStyle = c; ell(g, w * .5, h * .7, w * .27, h * .26); g.fillStyle = '#f4f1ea'; ell(g, w * .5, h * .76, w * .14, h * .17);
  g.fillStyle = c; g.beginPath(); g.moveTo(w * .27, h * .32); g.lineTo(w * .3, h * .08); g.lineTo(w * .46, h * .24); g.fill(); g.beginPath(); g.moveTo(w * .73, h * .32); g.lineTo(w * .7, h * .08); g.lineTo(w * .54, h * .24); g.fill();
  ell(g, w * .5, h * .38, w * .26, h * .22); g.fillStyle = '#2f2a3a'; ell(g, w * .41, h * .38, 3.5, 5); ell(g, w * .59, h * .38, 3.5, 5); g.fillStyle = '#f29aa8'; ell(g, w * .5, h * .45, 3, 2.2);
}
function drawTrain(g, w, h) { /* la locomotive vue de face */
  const cx = w / 2; g.fillStyle = '#2b2b33'; ell(g, cx - 50, h - 14, 16, 14); ell(g, cx + 50, h - 14, 16, 14);
  g.fillStyle = '#2f6b4f'; rr(g, cx - 78, 40, 156, h - 64, 18); g.fill(); g.fillStyle = '#e2b64a'; g.fillRect(cx - 78, h - 70, 156, 10);
  g.fillStyle = '#cfe4ee'; rr(g, cx - 58, 60, 116, 62, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(cx - 58, 60); g.lineTo(cx - 10, 60); g.lineTo(cx - 58, 110); g.closePath(); g.fill();
  g.fillStyle = '#fff3c4'; ell(g, cx - 44, h - 92, 13, 13); ell(g, cx + 44, h - 92, 13, 13); g.fillStyle = '#c8463a'; rr(g, cx - 30, h - 104, 60, 26, 6); g.fill();
  g.fillStyle = '#2b2b33'; rr(g, cx - 70, 22, 140, 26, 12); g.fill(); rr(g, cx - 14, 0, 28, 30, 5); g.fill();
}
function drawBike(g, w, h) {
  g.strokeStyle = '#2b2b33'; g.lineWidth = 6; g.beginPath(); g.arc(34, h - 34, 28, 0, TAU); g.stroke(); g.beginPath(); g.arc(w - 34, h - 34, 28, 0, TAU); g.stroke();
  g.strokeStyle = '#c8463a'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(34, h - 34); g.lineTo(78, h - 34); g.lineTo(104, h - 78); g.lineTo(58, h - 78); g.closePath(); g.moveTo(104, h - 78); g.lineTo(w - 34, h - 34); g.moveTo(58, h - 78); g.lineTo(54, h - 92); g.stroke();
  g.fillStyle = '#5a3a2a'; rr(g, 40, h - 100, 30, 9, 4); g.fill(); g.strokeStyle = '#2b2b33'; g.lineWidth = 5; line(g, 104, h - 78, 110, h - 98); line(g, 98, h - 100, 124, h - 98);
  g.fillStyle = '#d9b06c'; rr(g, w - 66, h - 108, 40, 26, 5); g.fill(); g.fillStyle = '#ff8fa3'; ell(g, w - 56, h - 110, 7, 7); g.fillStyle = '#ffd166'; ell(g, w - 40, h - 112, 7, 7);
}
function drawPigeon(g, w, h) { g.fillStyle = '#8e93a6'; ell(g, w * .48, h * .62, w * .32, h * .24); g.fillStyle = '#a7acbd'; ell(g, w * .72, h * .38, w * .15, h * .15); g.fillStyle = '#6f9a8a'; ell(g, w * .62, h * .5, w * .12, h * .08); g.fillStyle = '#e8a040'; g.beginPath(); g.moveTo(w * .86, h * .36); g.lineTo(w * .98, h * .4); g.lineTo(w * .86, h * .43); g.fill(); g.fillStyle = '#222'; ell(g, w * .76, h * .35, 2.5, 2.5); g.fillStyle = '#d86a5a'; g.fillRect(w * .4, h * .84, 3, h * .12); g.fillRect(w * .52, h * .84, 3, h * .12); }
function drawStationSign(g, w, h, txt) { g.fillStyle = '#2f6b4f'; g.fillRect(w * .12, h * .4, 8, h * .6); g.fillRect(w * .88 - 8, h * .4, 8, h * .6); rr(g, 0, 0, w, h * .45, 8); g.fill(); g.fillStyle = '#f3e7cf'; rr(g, 6, 6, w - 12, h * .45 - 12, 5); g.fill(); g.fillStyle = '#2f6b4f'; g.font = '800 ' + Math.round(h * .24) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h * .225); }
/* un habitant, d'après sa description en pâte à modeler (peau, cheveux, coiffure, tenue) */
function drawPerson(g, w, h, lk, P) {
  const cx = w / 2, hy = 74, skin = lk.skin || '#eec2a2', hair = lk.hair || '#5a3a2a', top = lk.shirt || '#ffb547', bot = lk.pants || '#3f5f9a', shoe = lk.shoes || '#3a3350', st = lk.style || 'short';
  g.fillStyle = shoe; ell(g, cx - 17, h - 11, 15, 9); ell(g, cx + 17, h - 11, 15, 9);
  if (lk.outfit === 'dress') { g.fillStyle = top; g.beginPath(); g.moveTo(cx - 22, hy + 30); g.lineTo(cx + 22, hy + 30); g.lineTo(cx + 40, h - 26); g.lineTo(cx - 40, h - 26); g.closePath(); g.fill(); g.fillStyle = skin; g.fillRect(cx - 18, h - 28, 9, 14); g.fillRect(cx + 9, h - 28, 9, 14); }
  else { g.fillStyle = bot; rr(g, cx - 29, h - 56, 58, 44, 14); g.fill(); }
  g.fillStyle = top; ell(g, cx - 34, hy + 56, 9, 20); ell(g, cx + 34, hy + 56, 9, 20);
  if (lk.outfit !== 'dress') { g.beginPath(); g.moveTo(cx - 21, hy + 29); g.lineTo(cx + 21, hy + 29); g.quadraticCurveTo(cx + 35, hy + 54, cx + 32, h - 34); g.lineTo(cx - 32, h - 34); g.quadraticCurveTo(cx - 35, hy + 54, cx - 21, hy + 29); g.fill(); }
  if (lk.outfit === 'cardigan') { g.strokeStyle = shade(top, -.25); g.lineWidth = 3; line(g, cx, hy + 32, cx, h - 36); g.fillStyle = lk.buttons || '#e8c35a'; for (let i = 0; i < 3; i++) ell(g, cx + 5, hy + 42 + i * 12, 2.4, 2.4); }
  if (lk.outfit === 'hoodie') { g.fillStyle = shade(top, -.15); rr(g, cx - 14, hy + 54, 28, 12, 5); g.fill(); }
  if (lk.apron) { g.fillStyle = lk.apron; rr(g, cx - 18, hy + 40, 36, h - hy - 64, 6); g.fill(); }
  if (lk.scarf) { g.fillStyle = lk.scarf; rr(g, cx - 22, hy + 24, 44, 11, 5); g.fill(); }
  g.fillStyle = skin; ell(g, cx - 35, hy + 76, 7, 7); ell(g, cx + 35, hy + 76, 7, 7);
  if (st === 'bun') { g.fillStyle = hair; ell(g, cx, hy - 44, 17, 15); }
  g.fillStyle = skin; ell(g, cx, hy, 42, 38);
  g.fillStyle = hair;
  if (st === 'curly') { for (let i = 0; i < 9; i++) ell(g, cx + Math.cos(Math.PI + i * Math.PI / 8) * 40, hy - 6 + Math.sin(Math.PI + i * Math.PI / 8) * 36, 13, 13); }
  else { g.beginPath(); g.ellipse(cx, hy - 6, 44, 35, 0, Math.PI, 0); g.ellipse(cx, hy - 6, 44, 10, 0, 0, Math.PI); g.fill(); }
  g.fillStyle = P.ink; ell(g, cx - 15, hy + 9, 5, 6.5); ell(g, cx + 15, hy + 9, 5, 6.5); g.fillStyle = '#ffffff'; ell(g, cx - 16.5, hy + 7, 1.8, 1.8); ell(g, cx + 13.5, hy + 7, 1.8, 1.8);
  g.fillStyle = 'rgba(240,120,120,.5)'; ell(g, cx - 27, hy + 19, 7.5, 5); ell(g, cx + 27, hy + 19, 7.5, 5);
  if (lk.mustache) { g.fillStyle = hair; ell(g, cx - 7, hy + 20, 8, 4); ell(g, cx + 7, hy + 20, 8, 4); }
  else { g.strokeStyle = P.ink; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.arc(cx, hy + 18, 6, .35, Math.PI - .35); g.stroke(); }
  if (st === 'cap' || st === 'flatcap' || st === 'beret') { g.fillStyle = lk.hat || '#c8553d'; g.beginPath(); g.ellipse(cx, hy - 22, 44, 23, 0, Math.PI, 0); g.fill(); if (st !== 'beret') { rr(g, cx - 6, hy - 27, 58, 9, 4); g.fill(); } }
  if (lk.hold === 'flower') { g.fillStyle = '#5a9a4a'; g.fillRect(cx + 33, hy + 52, 3, 26); g.fillStyle = '#ff6f8a'; ell(g, cx + 35, hy + 50, 8, 8); }
}

/* ---------------- le sol : la rue imprimée, en coordonnées de rue (u de gauche à droite, v vers le fond) ---------------- */
function drawGround(g, w, h, GR, C, P) {
  const s = w / (GR.u1 - GR.u0), X = u => (GR.u1 - u) * s, Y = v => (GR.v1 - v) * s, rnd = Cozy.rng(11);
  /* herbe tout autour */
  g.fillStyle = P.grass; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i++) { g.fillStyle = i % 3 ? P.grass2 : P.grass3; g.globalAlpha = .5; ell(g, rnd() * w, rnd() * h, (.4 + rnd() * 1.2) * s, (.2 + rnd() * .5) * s); }
  g.globalAlpha = 1;
  /* la place : dalles de granit jusqu'aux façades */
  const area = (pad) => { g.beginPath(); g.moveTo(X(-C.UMAX - pad), Y(-7.5 - pad)); for (let u = -C.UMAX - pad; u <= C.UMAX + pad; u += .5) g.lineTo(X(u), Y(C.frontV(u) + 2.6)); g.lineTo(X(C.UMAX + pad), Y(-7.5 - pad)); g.closePath(); };
  g.fillStyle = P.stone2; area(.7); g.fill(); g.fillStyle = P.stone; area(0); g.fill();
  g.save(); area(0); g.clip();
  g.strokeStyle = 'rgba(90,70,50,.16)'; g.lineWidth = 1.2;
  for (let v = -9; v < 16; v += .9) line(g, 0, Y(v), w, Y(v));
  for (let v = -9, r = 0; v < 16; v += .9, r++) for (let u = GR.u0 + (r % 2) * .6; u < GR.u1; u += 1.2) line(g, X(u), Y(v), X(u), Y(v + .9));
  for (let i = 0; i < 260; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.06)'; const u = GR.u0 + rnd() * (GR.u1 - GR.u0), v = -9 + rnd() * 25; g.fillRect(X(u) - .6 * s, Y(v) - .45 * s, 1.18 * s, .88 * s); }
  /* chemin plus clair devant les boutiques */
  g.strokeStyle = P.path; g.lineWidth = 1.7 * s; g.lineCap = 'round'; g.beginPath(); for (let u = -C.UMAX; u <= C.UMAX; u += .5) { const v = C.frontV(u) - .9; u === -C.UMAX ? g.moveTo(X(u), Y(v)) : g.lineTo(X(u), Y(v)); } g.stroke();
  g.restore();
  /* couronne de pavés autour de la fontaine */
  for (let r = 2.6, i = 0; r < 5.8; r += .6, i++) { g.strokeStyle = i % 2 ? P.stone2 : shade(P.stone, -.05); g.lineWidth = .45 * s; g.setLineDash([.7 * s, .14 * s]); g.beginPath(); g.ellipse(X(0), Y(0), r * s, r * s, 0, 0, TAU); g.stroke(); }
  g.setLineDash([]);
  /* bord de carte */
  g.strokeStyle = P.cream; g.lineWidth = .5 * s; g.strokeRect(0, 0, w, h);
}

/* ---------------- installation ---------------- */
function install(C) {
  const T = THREE, P = Object.assign({
    cream: '#fff6e2', ink: '#3a2a22', timber: '#7a4a2a', wood: '#d9b06c', trunk: '#8b5b35', metal: C.country === 'pl' ? '#2f4a3e' : '#2f3a44', glass: '#ffe9a0',
    stone: '#d6cdbd', stone2: '#b8ab95', path: '#ecdcbc', grass: '#9cc56b', grass2: '#8bb85d', grass3: '#b4d57f', water: '#8fcfe0', table: '#7a4424',
    sign: C.pal.accent || '#2a7f77', leaf: C.pal.leaf || '#5fa049', flower: ['#ff8fa3', '#ffd166', '#ffffff', '#f08a4b'], goods: ['#e8503f', '#f4a64d', '#ffd166', '#8bc34a', '#e0a253']
  }, C.country === 'pl' ? { stone: '#cfc6b6', stone2: '#a99c88', path: '#e4d8c2' } : {});
  const eng = Cozy.create(C.R.domElement, { renderer: C.R, scene: C.scene, camera: C.cam });
  eng.setStyle(STYLE); C.R.setClearColor(STYLE.clear, 1);
  C.cam.layers.set(LAYER);
  /* bulles, pastilles « ! » et « ? » : gardées (ce sont des images à plat, déjà dans l'esprit carte) */
  C.scene.traverse(o => { if (!o.isSprite) return; let p = o, cloud = false; while (p) { if (p.userData && p.userData.id === 'cloud') cloud = true; p = p.parent; } if (!cloud) o.layers.enable(LAYER); }); /* les halos des lanternes (invisibles le jour) s'allument la nuit */
  C.scene.updateMatrixWorld(true);

  /* ce qui est posé dans la ville d'origine */
  const top = C.hits.filter(h => h.parent === C.scene && h.userData && h.userData.id);
  const built = C.B.filter((sp, i) => !C.OPEN(i)), used = new Set(), blds = [];
  built.forEach((sp, i) => { const g = top.find(h => h.userData.id === sp.id && !used.has(h)); if (g) { used.add(g); blds.push({ sp, g, i }); } });
  const of = id => top.filter(h => h.userData.id === id);

  /* l'atlas */
  const A = new Cozy.Atlas(2048), R = A.rects, B = 5, bc = P.cream;
  const GR = { u0: -C.UMAX - 7, u1: C.UMAX + 7, v0: -14, v1: 16 };
  A.add('sol', 900, Math.round(900 * (GR.v1 - GR.v0) / (GR.u1 - GR.u0)), (g, w, h) => drawGround(g, w, h, GR, C, P));
  A.add('tuiles', 192, 160, (g, w, h) => drawTiles(g, w, h, C.pal.roofs ? C.pal.roofs[0] : '#c2462e'));
  A.add('tuiles2', 192, 160, (g, w, h) => drawTiles(g, w, h, C.pal.roofs ? C.pal.roofs[1] || C.pal.roofs[0] : '#93392a'));
  blds.forEach(b => {
    const sp = b.sp, f = { W: sp.w, H: sp.h, GH: sp.flat ? 0 : 1.9, gable: sp.hall || sp.flat ? 'flat' : (sp.gable === 'curve' ? 'curve' : 'step'), hall: !!sp.hall, wall: sp.color, front: sp.front, awning: sp.awning, shop: sp.hall ? 'clock' : sp.shop, i: b.i };
    if (f.gable === 'flat') f.GH = .4;
    b.f = f; b.cw = Math.round((sp.w + .2) * FPX); b.ch = Math.round((sp.h + f.GH + 1.3) * FPX) + 12;
    A.sticker('fa' + b.i, b.cw, b.ch, (g, w, h) => drawFacade(g, w, h, f, P), B, bc);
  });
  for (let k = 0; k < 3; k++) A.sticker('arbre' + k, 200, 256, (g, w, h) => drawTree(g, w, h, P, k, 31 + k), B, bc);
  A.sticker('lampe', 56, 224, (g, w, h) => drawLamp(g, w, h, P), 4, bc);
  A.sticker('banc', 160, 96, (g, w, h) => drawBench(g, w, h, P), 4, bc);
  A.sticker('fontaine', 200, 230, (g, w, h) => drawFountain(g, w, h, P, C.country === 'pl'), B, bc);
  A.sticker('etal', 200, 150, (g, w, h) => drawStall(g, w, h, P, C.pal.accent || '#b8323c'), B, bc);
  A.sticker('boite', 64, 100, (g, w, h) => drawPostbox(g, w, h, C.country === 'pl' ? '#d8402f' : C.country === 'gb' ? '#c8302a' : '#e8b030'), 4, bc);
  A.sticker('train', 200, 230, drawTrain, B, bc);
  A.sticker('velo', 200, 130, drawBike, 4, bc);
  A.sticker('pigeon', 48, 40, drawPigeon, 3, bc);
  A.sticker('gare', 220, 130, (g, w, h) => drawStationSign(g, w, h, { pl: 'DWORZEC', gb: 'STATION', fr: 'GARE', it: 'STAZIONE', mx: 'ESTACIÓN' }[C.country] || 'STATION'), 4, bc);
  A.sticker('chat', 96, 96, (g, w, h) => drawCat(g, w, h, '#8f96ad'), 4, bc);
  A.sticker('chien', 96, 96, (g, w, h) => drawCat(g, w, h, '#c08a55'), 4, bc);
  const looks = [];
  C.people.forEach(o => { if (o.id === 'passerby' || !o.lk) return; looks.push(o); });
  looks.forEach((o, k) => A.sticker('p' + k, 120, 192, (g, w, h) => drawPerson(g, w, h, o.lk, P), B, bc));
  A.sticker('moi', 120, 192, (g, w, h) => drawPerson(g, w, h, C.playerLook || {}, P), B, bc);
  eng.setAtlas(A);

  /* le décor fixe : un seul objet */
  const pen = new Cozy.Pen(3), W2 = (u, v) => C.S2W(u, v);
  pen.part = 9; pen.color('#ffffff');
  { const st = 1.5, uv = (u, v) => [R.sol.u0 + (GR.u1 - u) / (GR.u1 - GR.u0) * (R.sol.u1 - R.sol.u0), R.sol.v0 + (v - GR.v0) / (GR.v1 - GR.v0) * (R.sol.v1 - R.sol.v0)];
    for (let u = GR.u0; u < GR.u1 - 1e-3; u += st) for (let v = GR.v0; v < GR.v1 - 1e-3; v += st) {
      const p = (a, b) => { const [x, z] = W2(a, b); return [x, 0, z]; };
      const a = p(u, v), b = p(u + st, v), c = p(u + st, v + st), d = p(u, v + st), ua = uv(u, v), ub = uv(u + st, v), uc = uv(u + st, v + st), ud = uv(u, v + st);
      pen._tri(a, c, b, [0, 1, 0], [0, 1, 0], [0, 1, 0], ua, uc, ub, 1); pen._tri(a, d, c, [0, 1, 0], [0, 1, 0], [0, 1, 0], ua, ud, uc, 1);
    }
    /* la table autour (grandes dalles pour qu'elle s'enroule aussi) */
    pen.color(P.table); const tw = 120;
    for (let x = -tw; x < tw; x += 12) for (let z = -tw; z < tw; z += 12) { const q = pen._f(); pen._tri([x, -.08, z + 12], [x + 12, -.08, z + 12], [x + 12, -.08, z], [0, 1, 0], [0, 1, 0], [0, 1, 0], null, null, null, q); pen._tri([x, -.08, z + 12], [x + 12, -.08, z], [x, -.08, z], [0, 1, 0], [0, 1, 0], [0, 1, 0], null, null, null, q); }
  }
  pen.part = 0;
  const D = 3.4;
  blds.forEach(b => {
    const g = b.g, sp = b.sp, f = b.f, ry = g.rotation.y, fx = g.position.x + Math.sin(ry) * D / 2, fz = g.position.z + Math.cos(ry) * D / 2;
    pen.at(fx, 0, fz, ry);
    const top = sp.h, wl = shade(sp.color, -.12);
    pen.color(wl).quad([-sp.w / 2, 0, -.03], [-sp.w / 2, 0, -D], [-sp.w / 2, top, -D], [-sp.w / 2, top, -.03]).quad([sp.w / 2, 0, -D], [sp.w / 2, 0, -.03], [sp.w / 2, top, -.03], [sp.w / 2, top, -D]).quad([sp.w / 2, 0, -D], [-sp.w / 2, 0, -D], [-sp.w / 2, top, -D], [sp.w / 2, top, -D]);
    if (f.gable === 'flat') pen.color(shade(sp.color, -.2)).quad([-sp.w / 2, top, -.03], [sp.w / 2, top, -.03], [sp.w / 2, top, -D], [-sp.w / 2, top, -D], null, [0, 1, 0]);
    else { pen.color(shade(sp.color, -.18)).tri([sp.w / 2, top, -D], [-sp.w / 2, top, -D], [0, top + f.GH * .9, -D]); pen.color('#ffffff').roof(0, top, -D / 2 - .05, sp.w - .1, f.GH * .9, D - .1, .15, b.i % 2 ? R.tuiles2 : R.tuiles); }
    pen.color('#ffffff').card(0, -6 / FPX, 0, b.cw / FPX, b.ch / FPX, R['fa' + b.i], 0);
  });
  pen.at(0, 0, 0, 0); pen.color('#ffffff');
  const cy = C.camYaw0;
  of('tree').forEach((t, k) => { const s = t.scale.x, w = 3.1 * s, h = 4.0 * s; pen.part = 5; pen.card(t.position.x, -.03, t.position.z, w, h, R['arbre' + k % 3], cy + .6).card(t.position.x, -.03, t.position.z, w, h, R['arbre' + k % 3], cy + .6 + Math.PI / 2); pen.part = 0; });
  pen.part = 6; of('streetlamp').forEach(l => pen.card(l.position.x, -.03, l.position.z, .52, 2.08 * 1.8, R.lampe, cy + .3).card(l.position.x, -.03, l.position.z, .52, 2.08 * 1.8, R.lampe, cy + .3 + Math.PI / 2)); pen.part = 0;
  of('bench').forEach(b => pen.card(b.position.x, -.03, b.position.z, 1.8, 1.08, R.banc, b.rotation.y + Math.PI));
  of('fountain').forEach(f => { pen.color(P.stone).cyl(f.position.x, 0, f.position.z, 2.2, 2.2, .35, 20); pen.color('#ffffff').card(f.position.x, .02, f.position.z, 3.0, 3.45, R.fontaine, cy + .35).card(f.position.x, .02, f.position.z, 3.0, 3.45, R.fontaine, cy + .35 + Math.PI / 2); });
  of('stall').forEach(s => pen.card(s.position.x, -.03, s.position.z, 2.6, 1.95, R.etal, cy));
  of('postbox').forEach(p => pen.card(p.position.x, -.03, p.position.z, .55, .86, R.boite, cy));
  of('bicycle').forEach(b => pen.card(b.position.x, -.03, b.position.z, 1.7, 1.1, R.velo, b.rotation.y + Math.PI / 2));
  C.scene.children.filter(o => o.userData && o.userData.popStation).forEach(sg => {
    const PU = sg.userData.popStation.u, [px, pz] = C.S2W(PU, 3.2); pen.at(px, 0, pz, C.camYaw0);
    pen.color(P.stone2).box(0, .14, 0, 1.9, .28, 7.4); pen.color('#f2c200').box(-.9, .29, 0, .14, .03, 7.4);
    pen.color('#2f6b4f').box(.25, 2.62, 0, 1.7, .12, 4.6); [-1.8, 1.8].forEach(v => pen.color('#2f6b4f').cyl(.55, 0, v, .06, .06, 2.6, 6));
    pen.at(0, 0, 0, 0); pen.color('#ffffff').card(sg.position.x, -.03, sg.position.z, 1.9, 1.12, R.gare, cy);
  });
  const deco = eng.batch(pen);
  [deco.mesh, deco.shadow].forEach(m => m && m.layers.set(LAYER));

  /* ceux qui bougent : une carte sur un socle, qui suit son modèle invisible */
  const mk = (rect, w, h, base) => { const p = new Cozy.Pen(20); if (base) p.color(P.cream).cyl(0, 0, 0, base, base, .05, 12, true); p.color('#ffffff').card(0, .03, 0, w, h, rect, 0); const a = eng.actor(p); a.traverse(m => m.layers.set(LAYER)); a.children[1].visible = false; /* l'ombre d'une carte tournée vers la caméra n'est qu'un trait : le socle suffit */ return a; };
  const fol = [];
  looks.forEach((o, k) => fol.push({ src: () => o.grp, a: mk(R['p' + k], 1.0, 1.6, .36), sit: () => o.mode === 'sit' }));
  of('cat').forEach(c => fol.push({ src: () => c, a: mk(R.chat, .62, .62, .26), small: 1 }));
  of('dog').forEach(c => fol.push({ src: () => c, a: mk(R.chien, .7, .7, .28), small: 1 }));
  C.scene.children.filter(o => o.userData && o.userData.popTrain).forEach(tg => fol.push({ src: () => tg, a: mk(R.train, 2.4, 2.76, 0), train: 1 }));
  of('pigeon').forEach(c => fol.push({ src: () => c, a: mk(R.pigeon, .36, .3, 0), small: 1, bird: 1 }));
  fol.push({ src: () => C.get().me && C.get().me.g, a: mk(R.moi, 1.0, 1.6, .36), me: 1 });
  fol.forEach(f => { f.px = 0; f.pz = 0; f.flip = 1; f.mv = 0; f.ph = Math.random() * 6; });
  const _v = new T.Vector3();
  /* la nuit : la table s'assombrit, le projecteur se resserre, les fenêtres s'allument (façades redessinées une fois) */
  let night = null;
  const NIGHT = Object.assign({}, STYLE, { shade: [.42, .46, .72], tint: [.5, .55, .82], spotMin: .06, spot: [0, 0, 11, 26], band: [-.15, .35], shadowA: .3, clear: '#06040a', fogCol: '#06040a' });
  const setNight = on => {
    night = on; eng.setStyle(on ? NIGHT : STYLE); C.R.setClearColor((on ? NIGHT : STYLE).clear, 1);
    blds.forEach(b => { b.f.night = on; A.redraw('fa' + b.i, (g, w, h) => drawFacade(g, w, h, b.f, P), B, bc); });
    if (eng.atlasTex) eng.atlasTex.needsUpdate = true;
  };

  return {
    eng,
    frame(dt, t) {
      const S = C.get(), yaw = S.camYaw, U = eng.uniforms, hr = S.hour, isN = hr != null && (hr < 6.5 || hr >= 20);
      if (isN !== night) setNight(isN);
      U.uTime.value = t; U.uFocus.value.set(S.pos.x, 0, S.pos.z); U.uCut.value.set(S.pos.x, S.pos.z, S.photo ? 0 : 1.2); U.uBendDir.value.set(-Math.sin(yaw), -Math.cos(yaw)); U.uCurve.value = S.bend;
      U.uSpot.value.x = S.pos.x - Math.sin(yaw) * 4; U.uSpot.value.y = S.pos.z - Math.cos(yaw) * 4;
      const rx = Math.cos(yaw), rz = -Math.sin(yaw);
      fol.forEach(f => {
        const o = f.src(), a = f.a; if (!o) { a.visible = false; return; }
        let vis = o.visible; for (let p = o.parent; p && vis; p = p.parent) vis = p.visible; a.visible = vis; if (!vis) return;
        o.getWorldPosition(_v);
        const dx = _v.x - f.px, dz = _v.z - f.pz, sp = Math.hypot(dx, dz) / Math.max(dt, 1e-3); f.px = _v.x; f.pz = _v.z;
        const moving = sp > .4 && sp < 30, sx = dx * rx + dz * rz;
        if (moving && Math.abs(sx) > 1e-3) f.flip = sx < 0 ? -1 : 1;
        f.mv += ((moving ? 1 : 0) - f.mv) * Math.min(1, dt * 9); if (moving) a.walk += dt * 11; a.move = f.mv;
        if (f.train) { f.mv = 0; a.move = 0; f.flip = 1; }
        const hop = Math.abs(Math.sin(a.walk)) * f.mv;
        a.position.set(_v.x, (f.bird ? Math.max(0, _v.y - .14) : 0) + hop * (f.small ? .08 : .14) + (f.sit && f.sit() ? .25 : 0), _v.z); a.rotation.set(0, yaw, Math.sin(a.walk) * .1 * f.mv);
        a.scale.set(f.flip, 1 + Math.sin(t * 2.2 + f.ph) * .014 * (1 - f.mv), 1);
      });
    }
  };
}
window.PVPopup = { install };
})();
