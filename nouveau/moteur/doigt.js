/* Marcher au doigt : on pose le pouce n'importe où sur la place et on glisse ; le personnage suit la direction, plus ou moins vite, tant que le doigt reste posé.
   Un appui court n'est pas pris ici : il garde son sens (aller là, rejoindre quelqu'un). */
const SEUIL = 11, RAYON = 48; let id = null, x0 = 0, y0 = 0, manche = null, trace = null;
/* la direction voulue : x droite, y fond, longueur de 0 à 1 */
export const main = { x: 0, y: 0, la: false };
const element = (n, h = '') => { const d = document.createElement('div'); d.id = n; d.setAttribute('aria-hidden', 'true'); d.innerHTML = h; document.body.append(d); return d; };
export function annuler() { id = null; if (!main.la) return; main.la = false; main.x = main.y = 0; manche.classList.remove('la'); }
export function poser(e) { annuler(); id = e.pointerId; x0 = e.clientX; y0 = e.clientY; }
export function bouger(e) {
  if (e.pointerId !== id) return false; let dx = e.clientX - x0, dy = e.clientY - y0; const d = Math.hypot(dx, dy); if (!main.la && d < SEUIL) return false;
  manche ||= element('manche', '<i></i>'); if (!main.la) { main.la = true; manche.classList.add('la'); }
  /* le doigt sort du rond : le rond le suit, pour qu'un demi-tour réponde tout de suite */
  if (d > RAYON) { const k = 1 - RAYON / d; x0 += dx * k; y0 += dy * k; dx = e.clientX - x0; dy = e.clientY - y0; }
  const l = Math.min(d, RAYON), f = l < 5 ? 0 : .4 + .6 * Math.min(1, l / (RAYON * .75)); main.x = l ? dx / l * f : 0; main.y = l ? -dy / l * f : 0;
  manche.style.transform = `translate(${x0}px,${y0}px)`; manche.firstChild.style.transform = `translate(${dx}px,${dy}px)`; return true;
}
/* vrai si le doigt marchait : ce n'était pas un appui */
export function lever(e) { if (e.pointerId !== id) return false; const m = main.la; annuler(); return m; }
/* l'endroit touché, marqué au sol le temps de voir qu'on a été compris */
let but = null; export function marquer(b) { trace ||= element('trace', '<i></i>'); but = b; trace.classList.remove('la'); void trace.offsetWidth; trace.classList.add('la'); }
export function pas(ecran) { if (!but) return; if (!trace.firstChild.getAnimations().length) { but = null; return; } const [x, y] = ecran(...but); trace.style.transform = `translate(${x}px,${y}px)`; }
