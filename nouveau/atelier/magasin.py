"""L'intérieur des magasins : une pièce ouverte devant, comme la maison, avec son comptoir, son étagère et sa porte. epicerie.py et bazar.py l'appellent avec leurs couleurs.
Cuisson, pour chacun : python cuire.py epicerie <dossier> 24, puis python ranger.py <dossier> epicerie ../maisons/epicerie, et copier <dossier>/epicerie-decor.json (sous le nom decor.json) et les trois images -lumiere.png.
Les objets à vendre ne sont pas dans le décor : moteur/boutique.js les pose. Garder d'accord les planches (PLANCHES) et ETALAGE dans boutique.js."""
from kit import *
import achats
L, PROF, H = 4.5, 4., 2.95; PLANCHES = (.52, 1.16, 1.8); EX, EW = -.95, 3.9        # demi-largeur, profondeur, plafond ; étagère : hauteurs, milieu, largeur
BOIS, CLAIR, OR = '#8a5a38', '#c89a66', '#c9973f'
def comptoir(B, x, y, c, c2):
    B.box('peinture', x, y, 0, 2.1, .62, .86, c, .025); B.box('bois', x, y - .02, .86, 2.26, .76, .07, CLAIR, .022, 2); B.box('peinture', x, y, 0, 2.14, .66, .1, c2, .015)
    for k in range(4): B.box('peinture', x - .765 + k * .51, y - .315, .18, .42, .025, .58, melange(c, '#ffffff', .22), .012)
    # la caisse, une sonnette et un bocal de sucettes
    X = x + .68; B.box('metal', X, y, .93, .44, .4, .2, '#b5432f', .04, 2); B.box('metal', X, y + .08, 1.12, .4, .22, .2, '#b5432f', .05, 2); B.box('mat', X, y - .035, 1.18, .28, .012, .1, '#f6ecd6', .004); [B.boule('mat', X - .12 + i * .08, y - .15 + j * .06, 1.135 + j * .01, .021, '#f6ecd6', n=1) for i in range(4) for j in range(2)]; B.tube('metal', [(X + .23, y, 1.05), (X + .29, y, 1.05), (X + .29, y, 1.2)], .014, OR, 6); B.boule('mat', X + .29, y, 1.22, .03, BOIS)
    B.tour('metal', x - .15, y - .18, .93, [(.07, 0), (.07, .012), (.06, .02), (.045, .055), (.01, .068), (.008, .085)], OR, 18)
    X = x - .82; B.tour('vitre', X, y + .1, .93, [(.09, 0), (.1, .02), (.1, .2), (.07, .22)], '#c9dfe2', 18); [(B.tube('mat', [(X + .04 * math.cos(a), y + .1 + .04 * math.sin(a), 1.1), (X + .1 * math.cos(a), y + .1 + .07 * math.sin(a), 1.27)], .005, '#ffffff', 4), B.boule('peinture', X + .11 * math.cos(a), y + .1 + .077 * math.sin(a), 1.3, .035, q, n=1)) for a, q in zip(np.arange(5) * 1.257, ('#e2553f', '#f2b83c', '#6fae9a', '#d5798c', '#7a63c7'))]
    for u in (-.9, -.45, 0, .45, .9): B.obstacle(x + u, y, .34)
def porte(B, x, c):
    y, w, h = PROF, .98, 2.2; [B.box('peinture', x + s * (w / 2 + .05), y - .03, 0, .1, .14, h + .1, c, .015) for s in (-1, 1)]; B.box('peinture', x, y - .03, h, w + .2, .14, .12, c, .02); B.box('peinture', x, y + .1, 0, w, .07, h, c, .01); B.box('interieur', x, y + .055, .85, w - .22, .02, 1.2, '#cfe6ee', 0); B.box('peinture', x, y + .045, 1.42, w - .22, .03, .05, c, .006); B.box('peinture', x, y + .05, .85, .05, .03, 1.2, c, .006); B.box('peinture', x, y + .055, .16, w - .24, .03, .54, melange(c, '#ffffff', .2), .012); B.boule('metal', x + .38, y + .02, 1.0, .04, OR)
    B.box('mat', x, y + .03, 1.55, .36, .012, .17, '#fbf3e0', .006); B.tube('metal', [(x - .3, y - .1, h + .02), (x - .3, y - .2, h - .02)], .01, OR, 5); B.tour('metal', x - .3, y - .2, h - .13, [(.055, 0), (.04, .05), (.015, .08)], OR, 14); B.box('tissu', x, y - .5, 0, .95, .55, .022, '#7a5a3c', .008); B.box('tissu', x, y - .5, .004, .83, .43, .022, c, .005); B.repere('sortie', x, y - 1.35)
def etagere(B, c, fond):
    y = PROF - .27; x0, x1 = EX - EW / 2, EX + EW / 2; B.box('peinture', EX, PROF - .015, .1, EW, .03, 2.12, fond, 0); [B.box('bois', x, y, 0, .07, .54, 2.24, c, .014) for x in (x0, x1)]; B.box('bois', EX, y, 2.2, EW + .2, .6, .08, CLAIR, .025, 2); B.box('bois', EX, y + .02, 0, EW, .48, .12, c, .01)
    for z in PLANCHES: B.box('bois', EX, y, z - .05, EW - .07, .52, .05, CLAIR, .012); B.box('peinture', EX, y - .27, z - .075, EW - .07, .02, .075, fond, .004)
    B.box('bois', EX, y, .12, EW - .07, .5, .03, CLAIR, 0)
    for u in np.arange(-1.8, 1.81, .4): B.obstacle(EX + u, PROF - .3, .3)
def suspension(B, x, y, c, w=30): B.tube('metal', [(x, y, H), (x, y, 2.42)], .009, '#26302c', 5); B.tour('peinture', x, y, 2.2, [(.26, 0), (.24, .05), (.08, .17), (.04, .25)], c, 24); B.boule('lueur', x, y, 2.2, .07, '#ffd79a'); B.lampe(x, y, 1.95, w, '#ffbe74', .22)
def construire(B, p):
    B.fumees = []; c = p['bois']
    # sol, murs, plafond
    if p.get('carreaux'):
        n = 22; q = 2 * L / n; [B.box('peinture', -L + (i + .5) * q, -.05 + (j + .5) * q, -.06, q - .008, q - .008, .06, nuance(p['carreaux'][(i + j) % 2], .04), .005) for i in range(n) for j in range(int(PROF / q) + 1)]
    else:
        x = -L
        for k in range(30): w = 2 * L / 30; y = -.05 - (k * .73 % 1.3); [B.box('bois', x + w / 2, min(PROF, y + d + 1.3) / 2 + max(-.05, y + d) / 2, -.06, w - .007, min(PROF, y + d + 1.3) - max(-.05, y + d) - .007, .06, nuance(p['parquet'], .12), .004) for d in np.arange(0, PROF + 1.3, 1.3) if min(PROF, y + d + 1.3) - max(-.05, y + d) > .1]; x += w
    B.box('mat', 0, PROF / 2, -.16, 2 * L, PROF + .2, .09, '#4a352a', 0); B.box('crepi', 0, PROF + .1, 0, 2 * L, .16, H, p['mur'], 0); [B.box('crepi', s * (L + .1), PROF / 2, 0, .2, PROF + .3, H, p['mur'], 0) for s in (-1, 1)]; B.box('crepi', 0, PROF / 2, H, 2 * L, PROF + .3, .1, '#fbf4e6', 0)
    B.box('peinture', 0, PROF - .01, 0, 2 * L, .05, .16, c, .01); [B.box('peinture', s * (L - .01), PROF / 2, 0, .05, PROF, .16, c, .01) for s in (-1, 1)]; B.box('peinture', 0, PROF - .05, H - .12, 2 * L, .1, .12, '#fbf4e6', .03)
    for k in range(int(2 * L / .5)): x = -L + .25 + k * .5; B.box('peinture', x, PROF + .015, .16, .022, .02, H - .28, p['raie'], 0)
    etagere(B, c, p['fond']); porte(B, -3.72, p['porte']); comptoir(B, 2.45, 1.95, p['comptoir'], c); [suspension(B, x, 1.9, p['abat']) for x in (-2.4, .2, 2.7)]
    B.box('tissu', -1.1, 1.5, 0, 3.3, 1.7, .02, p['tapis'], .008); B.box('tissu', -1.1, 1.5, .003, 3.1, 1.5, .02, '#f6ead0', .004); B.box('tissu', -1.1, 1.5, .006, 2.98, 1.38, .02, p['tapis'], .004)
    p['mural'](B)
    # la façade autour, et le trottoir devant
    f = p['facade']; [B.box('crepi', s * (L + 2.7), -.12, -.1, 5., .3, 7., f, 0) for s in (-1, 1)]; B.box('crepi', 0, -.12, H + .55, 2 * L + .4, .3, 3.6, f, 0); B.box('peinture', 0, -.2, H - .02, 2 * L + .5, .42, .56, p['porte'], .03); B.box('peinture', 0, -.42, H + .09, 2 * L + .1, .03, .34, melange(p['porte'], '#000000', .25), .01); [B.box('peinture', s * (L + .14), -.2, -.05, .3, .4, H + .1, p['porte'], .03) for s in (-1, 1)]
    n = 26; w = (2 * L + .5) / n
    for k in range(n): x = -L - .25 + (k + .5) * w; q = p['store'][k % 2]; B.add('tissu', [(x - w / 2, -.4, H + .02), (x + w / 2, -.4, H + .02), (x + w / 2, -.95, H - .2), (x - w / 2, -.95, H - .2), (x + w / 2, -.96, H - .34), (x, -.96, H - .4), (x - w / 2, -.96, H - .34)], [[0, 1, 2, 3], [3, 2, 4, 5, 6]], q)
    B.box('pierre', 0, -.3, -.2, 15, .5, .2, '#c9bda8', .02); B.box('pierre', 0, -2.6, -.4, 16, 4.2, .2, '#7d7468', 0); [B.box('pierre', -7 + k * .7, -.66, -.24, .685, .2, .17, nuance('#c2b7a5', .08), .025, 2) for k in range(21)]
    for j in range(8):   # le trottoir : de vraies dalles, en quinconce
        for k in range(20): x, y = -7.4 + k * .76 + .38 * (j % 2), -.79 - j * .5; B.dalle('pave', [(x - .37, y - .49), (x + .37, y - .49), (x + .37, y), (x - .37, y)], -.3, -.13 + rnd.uniform(-.004, .004), nuance('#b3a897', .12), .014)
def patte(B, x, y, z, e, c): B.boule('mat', x, y, z, .06 * e, c, (1.15, .2, .95)); [B.boule('mat', x + u * e, y, z + v * e, .026 * e, c, (1, .3, 1.2), 1) for u, v in ((-.075, .05), (-.028, .088), (.028, .088), (.075, .05))]
