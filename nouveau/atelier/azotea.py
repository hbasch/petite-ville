"""La chambre sur le toit de la fonda, à Coyoacán : une pièce blanche et bleue sous ses poutres, ouverte devant, et l'azotea avec ses quatre bacs.
Mêmes mesures que le grenier d'Édimbourg (grenier.py) : le sol est à z = 0, la rue en dessous."""
from kit import *; from mobilier import cactus, nopal; import coyoacan, grenier
XG, XD, XT, PROF, H = -6., 1.6, 7.8, 5., 3.
MUR, ROSE, BLEU, CHAUX, JAUNE, BRIQUE = '#e0633f', '#e98aa0', '#2f6fb0', '#f8eedb', '#f3c23c', '#c8714a'
FENETRES = [(-5.05, -3.75, .95, 2.25), (-1.0, .3, .95, 2.25)]; TRAG = (-1.5, -.2, 1.1, 2.5)      # fenêtres du fond ; puits de jour dans le toit
def carreaux(B, x0, x1, y0, y1, e, c, a=.09, orne=False):
    B.box('mat', (x0 + x1) / 2, (y0 + y1) / 2, -.12, x1 - x0, y1 - y0, .09, melange(c, '#3a2018', .5), 0)
    n, m = round((x1 - x0) / e), round((y1 - y0) / e); w, d = (x1 - x0) / n, (y1 - y0) / m
    for i in range(n):
        for j in range(m): B.box('mat', x0 + (i + .5) * w, y0 + (j + .5) * d, -.05, w - .012, d - .012, .05, nuance(c, a), .006)
    if orne:
        for i in range(2, n, 3):
            for j in range(1, m, 3): B.box('peinture', x0 + i * w, y0 + j * d, -.047, .1, .1, .05, (BLEU, '#fbf5e6', JAUNE)[(i + j) % 3], .003, R=Matrix.Rotation(math.pi / 4, 3, 'Z'))
def talavera(B, x0, x1, y, z, e=.2):
    """une frise de carreaux peints, face au joueur"""
    n = round((x1 - x0) / e); w = (x1 - x0) / n
    for k in range(n):
        x = x0 + (k + .5) * w; f, m = ('#fbf5e6', BLEU) if k % 2 else (BLEU, '#fbf5e6'); B.box('peinture', x, y, z, w - .008, .03, w - .008, f, .004); B.box('peinture', x, y - .012, z + w * .3, w * .4, .016, w * .4, m, .003, R=Matrix.Rotation(math.pi / 4, 3, 'Y')); B.boule('peinture', x, y - .022, z + w * .5, w * .1, JAUNE, (1, .4, 1), 1)
def pot_plante(B, x, y, z, genre, c, e=1.):
    B.tour('peinture', x, y, z, [(.12 * e, 0), (.18 * e, .26 * e), (.2 * e, .26 * e), (.2 * e, .32 * e), (.16 * e, .32 * e)], c, 14); B.tour('mat', x, y, z + .322 * e, [(.165 * e, 0), (0, .01)], '#5a3f2c', 14, fonds=False)
    if genre == 'cactus': cactus(B, x, y, z + .31 * e, .5 * e, None)
    elif genre == 'nopal': nopal(B, x, y, z + .31 * e, .62 * e, None)
    elif genre == 'agave':
        for k in range(16): a = k * 2.4; r = (.12 + .02 * k) * e; B.tube('feuille', [(x, y, z + .3 * e), (x + r * .6 * math.cos(a), y + r * .6 * math.sin(a), z + (.62 - .012 * k) * e), (x + r * 1.15 * math.cos(a), y + r * 1.15 * math.sin(a), z + (.8 - .028 * k) * e)], .035 * e, nuance('#6fa58a', .08), 5, .003)
    else: B.feuilles(x, y, z + .5 * e, .26 * e, ('#4f7d3a', '#6a9a48', '#5c8c45'), 130, .07, fleurs=(genre,), nf=70)
def bac(B, x, y, c):
    w, d, h = 1.7, .82, .42
    for s in (-1, 1): B.box('crepi', x, y + s * (d / 2 - .02), 0, w + .06, .1, h, c, .025); B.box('crepi', x + s * (w / 2 - .02), y, 0, .1, d - .04, h, c, .025); B.box('pierre', x, y + s * (d / 2 - .02), h, w + .1, .14, .045, '#f7efe0', .012); B.box('pierre', x + s * (w / 2 - .02), y, h, .14, d - .1, .045, '#f7efe0', .012)
    n = 7; [B.box('peinture', x - .66 + k * .22, y - d / 2 - .032, .15, .13, .02, .13, ('#fbf5e6', JAUNE, BLEU)[k % 3], .004, R=Matrix.Rotation(math.pi / 4, 3, 'Y')) for k in range(n)]; grenier.terre(B, x, y, w, d, h)
def autel(B, x, y):
    """la petite étagère de la grand-mère : photo, bougies, fleurs"""
    B.box('peinture', x, y, .66, 1.0, .42, .06, BLEU, .015); [B.box('peinture', x + s * .42, y, 0, .07, .36, .66, BLEU, .012) for s in (-1, 1)]; B.box('peinture', x, y, .2, .84, .36, .04, BLEU, .01); B.box('tissu', x, y - .02, .72, .62, .44, .012, '#fbf5e6', .003); B.box('tissu', x, y - .235, .5, .62, .012, .23, '#fbf5e6', .003); [B.box('tissu', x - .25 + k * .125, y - .243, .52, .06, .008, .06, '#e0368f', .003, R=Matrix.Rotation(math.pi / 4, 3, 'Y')) for k in range(5)]
    B.box('metal', x, y + .1, .73, .3, .03, .38, '#c9973f', .012); B.box('mat', x, y + .083, .765, .23, .01, .31, '#e8d8bd', 0); B.boule('mat', x, y + .078, .95, .052, '#b98062', (1, .12, 1.15)); B.boule('mat', x, y + .082, .985, .062, '#e9e4dc', (1, .1, .8)); B.prisme('mat', [(x - .09, .77), (x + .09, .77), (x + .05, .89), (x - .05, .89)], y + .07, y + .08, '#c23a5a')
    for q, h in ((-.36, .16), (-.25, .1), (.27, .12), (.38, .18)): B.tour('peinture', x + q, y - .06, .72, [(.035, 0), (.035, h)], '#fdf3dc', 10); B.boule('lueur', x + q, y - .06, .745 + h, .018, '#ffb347', (1, 1, 1.7), 1)
    for s in (-1, 1): B.feuilles(x + s * .26, y + .1, .82, .1, ('#5c8c45', '#6aa54e'), 24, .04, fleurs=('#f28a1c', '#ffa42e'), nf=70)
    [B.boule('peinture', x - .2 + k * .13, y, .275, .06, ('#d8402a', '#e9a13a', '#7fae3a', '#d8402a')[k], n=1) for k in range(4)]; B.lampe(x, y - .35, 1.05, 16, '#ffb055', .15); B.obstacle(x, y, .5)
def terrasse(B):
    carreaux(B, XD + .25, XT, -.12, PROF + .2, .42, '#d99a72', .08)
    for x, y, w, d in ((XT + .12, PROF / 2 + .1, .26, PROF + .75), ((XD + XT) / 2 + .2, PROF + .3, XT - XD - .1, .26)): B.box('crepi', x, y, -.1, w, d, .95, ROSE, .03); B.box('pierre', x, y, .85, w + .1, d + .1, .09, '#f7efe0', .025)
    talavera(B, XD + .3, XT - .02, PROF + .165, .52)
    for (x, y), c in zip(grenier.BACS, ('#1f8f8a', JAUNE, JAUNE, '#1f8f8a')): bac(B, x, y, c)
    for x, g, c in ((3.6, 'agave', BLEU), (4.5, '#ff5fa2', '#c8562f'), (5.4, 'cactus', JAUNE), (6.3, '#e9432f', BLEU)): pot_plante(B, x, PROF + .32, .94, g, c, .8)
    for k in range(38): t = rnd.random(); B.feuilles(XT + .1 - .5 * rnd.random() * (1 - t) - rnd.random() * 1.1 * t, PROF + .25 + rnd.uniform(-.1, .2), .3 + 1.5 * t, .3, ('#4f7d3a', '#6a9a48'), 60, .09, fleurs=('#e0368f', '#ff5fa8', '#c42a86', '#ff86bd'), nf=150, e=(1, .6, 1))
    # bidon d'eau, arrosoir, étagère à pots
    x, y = 7.25, .55; B.tour('peinture', x, y, 0, [(.3, 0), (.3, .27), (.315, .28), (.315, .3), (.3, .31), (.3, .55), (.315, .56), (.315, .58), (.3, .59), (.3, .86)], BLEU, 20); B.tour('vitre', x, y, .8, [(.285, 0), (.28, .01)], '#6fa3b8', 18); B.obstacle(x, y, .4); B.repere('eau', x, y - .6)
    x, y = 6.75, .35; B.tour('zinc', x, y, 0, [(.13, 0), (.13, .24), (.1, .26)], '#d8483a', 16); B.tube('zinc', [(x + .1, y, .06), (x + .28, y, .28)], .025, '#d8483a', 8); B.boule('zinc', x + .3, y, .31, .05, '#d8483a'); B.tube('zinc', [(x - .12, y, .08), (x - .24, y, .2), (x - .1, y, .33), (x + .06, y, .27)], .013, '#d8483a', 6)
    x, y = 2.35, 4.75; [B.box('bois', x + s * .44, y, 0, .07, .36, .8, '#8a5a38', .01) for s in (-1, 1)]; [B.box('bois', x, y, z, 1., .4, .05, '#b9824e', .01) for z in (.35, .8)]; B.obstacle(x - .2, y, .35); B.obstacle(x + .25, y, .35)
    for k, (g, c) in enumerate((('cactus', '#c8562f'), ('#f3c23c', BLEU), ('agave', '#e0368f'))): pot_plante(B, x - .32 + k * .32, y, .85, g, c, .42)
    [pot_peint(B, x - .3 + k * .3, y, .4, ('#e0368f', JAUNE, '#1f8f8a')[k], '#fbf5e6', 1.1) for k in range(3)]
    # le papel picado et sa guirlande
    pc = ('#e0368f', '#f3c23c', '#2f8fc0', '#e9632f', '#6ab04a', '#8a5ac0'); m = '#6d4527'
    for y in (.0, PROF + .3): B.tube('bois', [(XT + .12, y, .9), (XT + .12, y, 3.05)], .04, m, 8)
    fanions(B, (XD + .3, .0, 3.0), (XT + .12, .0, 3.0), pc, .4, 11, True); fanions(B, (XD + .3, PROF + .1, 3.0), (XT + .12, PROF + .3, 3.0), pc, .4, 11, True)
    P = [(XD + .3 + (XT - XD - .2) * t, PROF / 2, 3.05 - .5 * 4 * t * (1 - t)) for t in np.linspace(0, 1, 25)]; B.tube('metal', P, .008, '#26302c', 4)
    for k in range(2, 24, 3): B.tour('metal', *P[k][:2], P[k][2] - .06, [(.018, 0), (.018, .06)], '#26302c', 6); B.boule('lueur', P[k][0], P[k][1], P[k][2] - .1, .05, '#ffc36b', n=1)
    B.tube('bois', [(XT + .12, PROF / 2, .9), (XT + .12, PROF / 2, 3.1)], .04, m, 8)
    for t in (6, 18): B.lampe(*P[t][:2], P[t][2] - .25, 20, '#ffb765', .3)
def construire(B):
    B.fumees = []; carreaux(B, XG, XD + .25, -.12, PROF, .4, BRIQUE, .1, True); terrasse(B)
    # le bord du plancher et la fonda, en dessous
    B.box('crepi', (XG + XT) / 2, -.26, -.42, XT - XG + .55, .28, .4, '#f7efe0', .03); talavera(B, XG - .2, XT + .2, -.415, -.33, .24)
    w = XT - XG + .55; B.pousse(Matrix.Translation(((XG + XT) / 2, -.16, -3.4))); mur(B, w, 0, 3.0, [], 'crepi', MUR); B.box('peinture', -1.9, -.1, 2.2, 5.6, .16, .66, '#1f6f6a', .03); B.texte('metal', 'Fonda Lupita', 'Lobster-Regular.ttf', -1.9, -.19, 2.54, .38, '#ffe9b0', 4.6); B.tire()
    for s in (0, 1): x = (4.2, 6.3)[s]; B.box('vitre_allumee' if s else 'vitre', x, -.23, -1.95, .8, .06, 1.25, '#ffcf7d' if s else '#2d3a44', 0); B.box('crepi', x, -.24, -.7, 1.1, .16, .14, '#f7efe0', .02); [B.box('bois', x + q * .2, -.29, -1.95, .035, .04, 1.25, '#6d4527', .006) for q in (-1, 0, 1)]
    # murs : blanc dedans, bas bleu ; ocre rouge dehors
    B.pousse(Matrix.Translation(((XG + XD) / 2, PROF + .12, 0))); c = (XG + XD) / 2; mur(B, XD - XG, 0, H, [(a - c, b - c, d, e) for a, b, d, e in FENETRES], 'crepi', CHAUX); B.tire()
    for a, b, d, e in FENETRES: grenier.croisee(B, (a + b) / 2, d, b - a, e - d, BLEU, '#b9824e')
    B.box('peinture', c, PROF - .012, 0, XD - XG, .02, .78, '#3f86b8', 0); B.box('peinture', c, PROF - .02, .78, XD - XG, .03, .05, JAUNE, .006)
    B.box('crepi', XG - .14, PROF / 2, -.1, .28, PROF + .5, H + .1, CHAUX, 0); B.box('peinture', XG + .008, PROF / 2, 0, .02, PROF, .78, '#3f86b8', 0); B.box('peinture', XG + .012, PROF / 2, .78, .03, PROF, .05, JAUNE, .006); B.box('crepi', XG - .14, -.26, 0, .34, .06, H, MUR, .01)
    for a, b, z0, z1 in ((-.25, 1.45, 0, H), (2.75, PROF + .3, 0, H), (1.45, 2.75, 2.15, H)): B.box('crepi', XD + .125, (a + b) / 2, z0, .25, b - a, z1 - z0, CHAUX, 0); B.box('crepi', XD + .27, (a + b) / 2, z0, .05, b - a, z1 - z0, MUR, 0)
    B.box('crepi', XD + .13, -.26, 0, .36, .06, H, MUR, .01)
    for y in (1.45, 2.75): B.box('peinture', XD + .13, y, 0, .36, .1, 2.15, BLEU, .012)
    B.box('peinture', XD + .13, 2.1, 2.12, .36, 1.4, .1, BLEU, .012); B.box('mat', XD + .13, 2.1, -.03, .34, 1.2, .04, BRIQUE, .005)
    B.pousse(Matrix.Translation((XD + .3, 2.72, 0)) @ Matrix.Rotation(1.25, 4, 'Z')); B.box('peinture', .6, 0, 0, 1.2, .05, 2.08, BLEU, .01); [B.box('peinture', q, s * .03, z, .42, .02, h, '#4a8ac8', .01) for q in (.32, .88) for s in (-1, 1) for z, h in ((.15, .75), (1.05, .85))]; B.boule('metal', 1.1, -.05, 1.0, .035, '#c9973f', n=1); B.tire()
    # le toit plat sur ses poutres, percé d'un puits de jour
    x0, x1, y0, y1 = TRAG
    for a, b, d, e in ((XG - .3, XD + .35, -.3, y0), (XG - .3, XD + .35, y1, PROF + .4), (XG - .3, x0, y0, y1), (x1, XD + .35, y0, y1)): B.box('bois', (a + b) / 2, (d + e) / 2, H - .04, b - a, e - d, .04, '#d9b184', 0); B.box('crepi', (a + b) / 2, (d + e) / 2, H, b - a, e - d, .2, BRIQUE, 0)
    x = XG + .35
    while x < XD: (x0 - .1 < x < x1 + .1) or B.tube('bois', [(x, -.62, H - .13), (x, PROF, H - .13)], .085, nuance('#8a5a38', .08), 9); x += .62
    for k, x in enumerate((x0 - .12, x1 + .12)): B.tube('bois', [(x, -.62, H - .13), (x, PROF, H - .13)], .085, '#7d5032', 9)
    B.box('crepi', c + .02, -.24, H - .02, XD - XG + .72, .3, .62, MUR, .03); B.box('pierre', c + .02, -.24, H + .6, XD - XG + .8, .4, .09, '#f7efe0', .025); talavera(B, XG - .3, XD + .32, -.4, H + .3, .22)
    for x, y, w, d in ((XG - .16, PROF / 2, .28, PROF + .5), (XD + .2, PROF / 2, .28, PROF + .5), (c, PROF + .28, XD - XG + .6, .28)): B.box('crepi', x, y, H + .1, w, d, .5, MUR, .03); B.box('pierre', x, y, H + .6, w + .1, d + .1, .08, '#f7efe0', .02)
    # sur le toit : la cuve d'eau, les pots
    # la citerne du toit, à côtes, avec son couvercle et son tuyau
    X, Y, Z, k = -4.5, 3.2, H + .2, '#8d5a44'; B.tour('peinture', X, Y, Z, [(.7, 0), (.74, .06), (.74, .16), (.69, .22), (.69, .3), (.74, .36), (.74, .46), (.69, .52), (.69, .6), (.74, .66), (.74, .76), (.69, .82), (.69, .92), (.62, 1.08), (.42, 1.22), (.3, 1.26)], k, 32, rond=1); B.tour('peinture', X, Y, Z + 1.24, [(.3, 0), (.33, .02), (.33, .1), (.28, .14), (0, .17)], melange(k, '#ffffff', .22), 24)
    B.tube('metal', [(X + .66, Y - .2, Z + .12), (X + .95, Y - .2, Z + .12), (X + 1.0, Y - .2, Z - .1)], .035, '#c9973f', 8, doux=2)
    for x, g, k, e in ((-5.6, 'cactus', '#2f6fb0', 1.1), (-3.0, '#e0368f', JAUNE, .95), (-1.9, 'agave', '#c8562f', 1.), (.0, '#f3c23c', '#1f8f8a', .95), (1.2, 'nopal', '#e0368f', .95)): pot_plante(B, x, .15, H + .35, g, k, e)
    autel(B, -5.35, 4.65); grenier.trappe(B, .95, 4.25, BRIQUE, '#8a5a38', BLEU)
    # la suspension en étoile
    x, y = -2.4, 2.45; B.tube('metal', [(x, y, H - .1), (x, y, 2.35)], .01, '#26302c', 5); z = 2.18; B.boule('lueur', x, y, z, .13, '#ffd08a')
    for u in ((1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 0, -1), (0, 1, 0), (0, -1, 0), (.7, 0, .7), (-.7, 0, .7), (.7, 0, -.7), (-.7, 0, -.7)): B.tube('metal', [(x + u[0] * .1, y + u[1] * .1, z + u[2] * .1), (x + u[0] * .3, y + u[1] * .3, z + u[2] * .3)], .055, '#d9a441', 6, .004)
    B.lampe(x, y, 1.95, 34, '#ffb765', .25)
    B.repere('porte', XD, 2.1); [B.obstacle(XD + .13, q, .22) for q in (-.1, .3, .7, 1.1, 1.3, 2.95, 3.3, 3.7, 4.1, 4.5, 4.9)]
    B.pousse(Matrix.Translation((0, 3, -5.6))); coyoacan.arriere(B); B.tire(); B.pousse(Matrix.Translation((6.8, 13, -6.4))); coyoacan.eglise(B); B.tire()
INFOS = dict(cle='azotea', jour=dict(az=-28, el=46, force=4.8, sol='#ffe2b0', ciel=('#7fc4e6', '#f9e8c6'), amb='#f6ece0', brume='#f0e6d2'), soir=dict(ciel=('#3a3f7c', '#f08f6a'), brume='#8a6a92'), marche=[[-5.75, 7.5], [.1, 4.75]])
CLARTE = [((-3.9, 1.3, 2.2), 95, lin('#fff0dc'), .8), ((-.6, 1.3, 2.2), 95, lin('#fff0dc'), .8)]
VUES, FEUILLE = grenier.VUES, grenier.FEUILLE
