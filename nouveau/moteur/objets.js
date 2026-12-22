/* Les objets que l'on touche pendant un dialogue : de petits dessins, sans texte. Un nom inconnu s'affiche tel quel (« 4e », « 1,30 € »). */
const svg = d => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`, trait = 'stroke="#2a2233" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const bol = (c, k = 1) => svg(`<g transform="translate(24 28) scale(${k})"><path d="M-19-6h38c0 13-8 20-19 20S-19 7-19-6z" fill="#fff" ${trait}/><ellipse cy="-6" rx="19" ry="6" fill="${c}" ${trait}/></g>`);
const verre = c => svg(`<path d="M13 8h22l-3 33H16z" fill="#fff" ${trait}/><path d="M15 17h18l-2 22H17z" fill="${c}"/>`);
const bac = c => svg(`<path d="M11 17h26l-3 25H14z" fill="#3f7a4d" ${trait}/><path d="M8 9h32v8H8z" fill="${c}" ${trait}/><circle cx="16" cy="43" r="3" fill="#2a2233"/><circle cx="32" cy="43" r="3" fill="#2a2233"/>`);
const carton = k => svg(`<g transform="translate(24 26) scale(${k})"><path d="M-19-12h38v28h-38z" fill="#cf9d63" ${trait}/><path d="M-5-12h10v12H-5z" fill="#efd9a8" ${trait}/></g>`);
const rond = c => svg(`<circle cx="24" cy="27" r="15" fill="${c}" ${trait}/><path d="M24 14l-6-4M24 14l6-4M24 14V7" fill="none" ${trait}/>`), signe = e => `<span aria-hidden="true">${e}</span>`;
const DESSINS = {
  taco: signe('🌮'), tamal: signe('🫔'), sopa: bol('#e08a3c'), sopa_chica: bol('#e08a3c', .62), sopa_grande: bol('#e08a3c', 1.12), salsa_roja: bol('#d23a2e', .8), salsa_verde: bol('#5e9a3a', .8), verre: verre('#a9d8ee'), jamaica: verre('#b3274b'),
  tomate_roja: rond('#d9402f'), tomate_verde: rond('#7aa63c'), cebolla: signe('🧅'), limon: signe('🍋'), croissant: signe('🥐'), baguette: signe('🥖'), pomme: signe('🍎'), pain_graines: signe('🍞'),
  journal: signe('📰'), banane: signe('🍌'), bouteille: signe('🍾'), bac_jaune: bac('#f2c230'), bac_blanc: bac('#fbfbf6'), bac_vert: bac('#4e9a5b'), petit_carton: carton(.62), grand_carton: carton(1.12),
  terre: svg(`<path d="M6 38c4-14 12-20 18-20s14 6 18 20z" fill="#7a4f33" ${trait}/>`), graines: svg(['15 18', '30 15', '22 29', '35 29', '12 33'].map(p => `<ellipse transform="translate(${p}) rotate(30)" rx="4" ry="6.5" fill="#d8b25a" ${trait}/>`).join('')), eau: signe('💧'),
  cobija: svg(`<path d="M7 12h34v24H7z" fill="#c4423a" ${trait}/><path d="M7 19h34M7 29h34" stroke="#f3d27a" stroke-width="4"/>`), lit: signe('🛏️'), pot: signe('🪴'), cle: signe('🔑'), lampe: signe('💡'), sac: svg(`<path d="M13 12c-6 10-7 20-4 29h30c3-9 2-19-4-29z" fill="#efe3c8" ${trait}/><path d="M13 12h22" fill="none" ${trait}/>`) };
export const dessin = nom => DESSINS[nom] || null;
