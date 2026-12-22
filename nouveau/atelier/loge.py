"""La loge du gardien, à Montmartre : une pièce au rez-de-chaussée d'un immeuble, ouverte devant, et sa cour pavée avec quatre bacs.
Le plan du grenier d'Édimbourg (grenier.py), retourné : la cour est à gauche. Le sol est à z = 0, les caves en dessous."""
from kit import *; import paris, grenier
XC, XG, XD, PROF, H = -7.8, -1.6, 6., 5., 3.                # bout de la cour, mur de la cour, mur droit, profondeur, plafond
PIERRE, CREME, VERT, ZINC, BORDEAUX = '#e9dcc0', '#f6ebd4', '#5f8271', '#93a4ae', '#8c2f38'
FENETRES = [(-.15, 1.15, .95, 2.35), (3.75, 5.05, .95, 2.35)]; BACS = [(-x, y) for x, y in grenier.BACS]; PORTE = (-.98, .98, 2.3)      # milieu, largeur, hauteur
def tomettes(B, x0, x1, y0, y1, r=.155):
    B.box('mat', (x0 + x1) / 2, (y0 + y1) / 2, -.12, x1 - x0, y1 - y0, .09, '#5a2a1e', 0)
    dx, dy = r * math.sqrt(3), r * 1.5; j = 0; y = y0
    while y < y1:
        x = x0 + (j % 2) * dx / 2
        while x < x1 + .05: P = [(min(x1, max(x0, x + (r - .006) * math.sin(k * math.pi / 3))), min(y1, y + (r - .006) * math.cos(k * math.pi / 3))) for k in range(6)]; (max(p[0] for p in P) - min(p[0] for p in P) > .05) and B.dalle('mat', P[::-1], -.05, 0, nuance('#b5573c', .13), .004); x += dx
        y += dy; j += 1
def bac(B, x, y):
    w, d, h = 1.7, .82, .42
    for s in (-1, 1): B.box('zinc', x, y + s * (d / 2 - .01), 0, w, .05, h, ZINC, .012); B.box('zinc', x + s * (w / 2 - .01), y, 0, .05, d, h, ZINC, .012); B.box('zinc', x, y + s * (d / 2 - .01), h - .02, w + .08, .09, .045, '#aab8c0', .015); B.box('zinc', x + s * (w / 2 - .01), y, h - .02, .09, d + .02, .045, '#aab8c0', .015); [B.box('zinc', x, y + s * (d / 2 + .015), z, w, .012, .03, '#7f909a', .005) for z in (.1, .28)]
    for k in range(6): B.boule('metal', x - .7 + k * .28, y - d / 2 - .02, .2, .014, '#6d7b84', n=1)
    grenier.terre(B, x, y, w, d, h)
def evier(B, x, y):
    """le coin cuisine : évier, crédence, cafetière"""
    B.box('peinture', x, y, 0, 1.12, .62, .82, VERT, .02); [B.box('peinture', x + s * .27, y - .32, .1, .48, .025, .62, melange(VERT, '#ffffff', .18), .012) for s in (-1, 1)]; [B.boule('metal', x + s * .07, y - .345, .5, .022, '#c9973f', n=1) for s in (-1, 1)]; B.box('pierre', x, y - .01, .82, 1.18, .68, .06, '#f7f1e4', .015)
    B.box('mat', x + .22, y - .03, .872, .48, .4, .012, '#b9c4c8', .01); B.box('zinc', x + .22, y - .03, .86, .4, .32, .026, '#8b989e', .01); B.tube('metal', [(x + .22, y + .24, .88), (x + .22, y + .24, 1.16), (x + .22, y + .1, 1.2), (x + .22, y + .05, 1.12)], .016, '#c9973f', 7)
    for i in range(8):
        for j in range(3): B.box('peinture', x - .52 + i * .149, PROF - .012, .9 + j * .149, .142, .02, .142, '#fbf8ee' if (i + j) % 2 else '#a9c4c0', .004)
    B.tour('metal', x - .3, y, .88, [(.075, 0), (.06, .1), (.065, .11), (.075, .2), (.02, .23), (.02, .25)], '#c0c6ca', 10, False); B.tube('metal', [(x - .37, y, 1.06), (x - .44, y, 1.04), (x - .42, y, .94)], .012, '#2a2a2e', 6); tasse(B, x - .13, y - .16, .88)
    B.lampe(x, y - .5, 1.7, 18, '#ffc37a', .2); B.tube('metal', [(x, PROF, 1.75), (x, PROF - .2, 1.85)], .014, '#c9973f', 6); B.tour('vitre_allumee', x, PROF - .22, 1.62, [(.13, 0), (.11, .12), (.05, .2)], '#ffdf9e', 16); B.obstacle(x, y, .5)
def porte_rue(B):
    x, w, h = PORTE; y = PROF; B.box('bois', x, y + .22, 0, w, .06, h, '#3d5a50', 0)
    for s in (-1, 1): B.box('peinture', x + s * (w / 2 + .05), y - .01, 0, .1, .12, h + .1, VERT, .015); B.box('peinture', x + s * w / 4, y + .12, 0, w / 2 - .02, .07, h, VERT, .012); B.box('vitre', x + s * w / 4, y + .075, .85, w / 2 - .16, .02, 1.25, '#a9c3c8', 0); B.box('tissu', x + s * w / 4, y + .07, .85, w / 2 - .17, .008, .62, '#fdfaf0', 0); B.box('peinture', x + s * w / 4, y + .08, .15, w / 2 - .18, .03, .5, melange(VERT, '#ffffff', .15), .012); [B.boule('tissu', x + s * w / 4 + q * .09, y + .062, 1.47, .035, '#fdfaf0', (1, .15, .7), 1) for q in (-1.5, -.5, .5, 1.5)]
    B.box('peinture', x, y - .01, h, w + .3, .14, .12, VERT, .02); B.boule('metal', x + .06, y + .05, 1.02, .035, '#c9973f'); B.box('peinture', x, y - .05, h + .2, .62, .03, .24, '#27508f', .012); B.texte('mat', 'LOGE', 'AbrilFatface-Regular.ttf', x, y - .07, h + .32, .15, '#ffffff', .5, .005); B.box('tissu', x, y - .55, 0, .9, .5, .02, '#7a5a3c', .008); B.box('tissu', x, y - .55, .004, .78, .38, .02, '#a8432f', .005)
    B.repere('sortie', x, y - 1.35)
def cour(B):
    boite = B.box; B.box = lambda m, *a, **k: m == 'terre' or boite(m, *a, **k)      # sans le grand sol de terre des places : ici, il y a des caves dessous
    paves(B, XC - .3, XG - .22, -.28, PROF + .1, ('#9a948d', '#aca59a', '#8b8987', '#b6ad9f'), .24, .2, z=-.02)
    del B.box; B.box('mat', (XC + XG) / 2 - .2, PROF / 2, -.2, XG - XC, PROF + .5, .1, '#5d554c', 0)
    # murs de la cour : pierre, lierre et glycine
    B.pousse(Matrix.Translation(((XC + XG) / 2 - .2, PROF + .1, 0))); w = XG - XC + .5; mur(B, w, -.1, 2.1, [], 'pierre', '#d8c9a8'); B.box('zinc', 0, .12, 2.1, w + .1, .42, .07, ZINC, .02); B.tire()
    B.box('pierre', XC - .12, PROF / 2, -.1, .26, PROF + .7, .8, '#d8c9a8', .03); B.box('pierre', XC - .12, PROF / 2, .7, .36, PROF + .8, .08, '#efe3c8', .02)
    for k in range(70): t = rnd.random(); x = XC + .1 + 5.6 * t; z = 2.15 - rnd.random() ** 1.6 * (1.7 if t < .28 or t > .8 else .75); B.feuilles(x, PROF - .02, z, .27, ('#4f7d3a', '#6a9a48', '#3f6b33', '#86b35a'), 80, .08, fleurs=('#a884d8', '#c5a6ea', '#8f6cc4') if k % 3 == 0 else None, nf=60 if k % 3 == 0 else 0, e=(1, .45, 1))
    for x, y in BACS: bac(B, x, y)
    # boîtes aux lettres, vélo, poubelles de tri
    B.box('bois', -4.75, PROF + .0, 1.05, 1.5, .14, .62, '#6d4a30', .02); [B.box('metal', -4.75 - .6 + i * .24, PROF - .08, 1.09 + j * .28, .22, .02, .25, nuance('#c9973f', .06), .008) for i in range(6) for j in range(2)]; [B.box('mat', -4.75 - .6 + i * .24, PROF - .095, 1.26 + j * .28, .12, .01, .02, '#3a2a1c', 0) for i in range(6) for j in range(2)]
    for x, c, t in ((-2.72, '#3f7a4a', '#2f5f3a'), (-2.12, '#e0b62f', '#c49a1c')): B.box('peinture', x, 4.66, .07, .46, .44, .78, c, .05, 2); B.box('peinture', x, 4.65, .85, .52, .52, .08, t, .035, 2); B.box('peinture', x, 4.4, .8, .3, .05, .05, t, .015); [B.tour('mat', x + s * .16, 4.82, .06, [(.06, -.03), (.06, .03)], '#2a2a2e', 10) for s in (-1, 1)]; B.obstacle(x, 4.66, .3)
    x, y = -7.25, .55; B.tour('zinc', x, y, 0, [(.24, 0), (.36, .4), (.38, .4), (.38, .44), (.34, .44)], ZINC, 22); B.tour('vitre', x, y, .36, [(.32, 0), (.31, .01)], '#6fa3b8', 18); B.tube('metal', [(x - .42, y, 0), (x - .42, y, .95), (x - .3, y, 1.0), (x - .22, y, .88)], .025, '#3f4d48', 7); B.tube('metal', [(x - .5, y, .97), (x - .34, y, .97)], .014, '#c9973f', 6); B.obstacle(x, y, .45); B.repere('eau', x, y - .6)
    x, y = -6.6, .35; B.tour('zinc', x, y, 0, [(.13, 0), (.13, .24), (.1, .26)], '#6f9a86', 16); B.tube('zinc', [(x + .1, y, .06), (x + .28, y, .28)], .025, '#6f9a86', 8); B.boule('zinc', x + .3, y, .31, .05, '#6f9a86'); B.tube('zinc', [(x - .12, y, .08), (x - .24, y, .2), (x - .1, y, .33), (x + .06, y, .27)], .013, '#6f9a86', 6)
    for x, y, c, f in ((-7.45, 4.6, '#b8623c', ('#e0567a', '#ffffff')), (-1.98, 1.0, '#5a7f86', ('#e9432f', '#ff7a5a'))): pot(B, x, y, .2, .34, f, c, .28)
    # guirlande de guinguette
    B.tube('metal', [(XC - .1, .0, .75), (XC - .1, .0, 2.9)], .03, '#24302c', 8); B.tube('metal', [(XC - .1, PROF + .1, 2.1), (XC - .1, PROF + .1, 3.1)], .03, '#24302c', 8); cs = ('#ffc36b', '#ff8f6b', '#ffe08a', '#8fd0c0')
    for p, q in (((XG - .3, .0, 2.85), (XC - .1, .0, 2.88)), ((XG - .3, PROF, 2.85), (XC - .1, PROF + .1, 3.05)), ((XC - .1, .0, 2.88), (XC - .1, PROF + .1, 3.05))):
        P = [tuple(p[i] + (q[i] - p[i]) * t - (.42 * 4 * t * (1 - t) if i == 2 else 0) for i in range(3)) for t in np.linspace(0, 1, 25)]; B.tube('metal', P, .008, '#26302c', 4)
        for k in range(2, 24, 3): B.tour('metal', *P[k][:2], P[k][2] - .06, [(.018, 0), (.018, .06)], '#26302c', 6); B.boule('lueur', P[k][0], P[k][1], P[k][2] - .105, .055, cs[k % 4], n=1)
        for t in (6, 18): B.lampe(*P[t][:2], P[t][2] - .25, 16, '#ffb765', .3)
def etage(B):
    """l'immeuble au-dessus de la loge : pierre, corniche, fenêtres à volets et balcons"""
    c, w = (XG + XD) / 2, XD - XG + .6; B.pousse(Matrix.Translation((c, -.24, 0))); z0 = H + .42; tr = [(x - .48, x + .48, z0 + .35, z0 + 2.25) for x in (-2.55, 0, 2.55)]
    mur(B, w, H + .1, z0 + 2.9, tr, 'crepi', PIERRE); B.box('pierre', 0, -.09, H - .06, w + .12, .3, .16, CREME, .03); B.box('pierre', 0, -.06, H + .3, w + .06, .22, .1, CREME, .025); [B.box('pierre', -w / 2 + .15 + k * (w - .3) / 24, -.12, H + .1, .13, .16, .18, CREME, .012) for k in range(25)]
    for i, (a, b, d, e) in enumerate(tr): fen_volets(B, (a + b) / 2, d, .96, 1.9, '#7f9fa6', fleurs=('#e0567a', '#ff8fa8') if i != 1 else ('#e9432f', '#ff7a5a'))
    B.box('pierre', 0, -.12, z0 + 2.9, w + .2, .5, .22, CREME, .04); pan(B, w, .95, 2.0, z0 + 3.1, 'zinc', '#8593a0', .0); B.tire()
    B.box('crepi', c, PROF / 2 + .1, H + .06, w, PROF + .3, .16, PIERRE, 0); [B.box('crepi', x, PROF / 2, H + .1, .28, PROF + .5, 3.2, PIERRE, 0) for x in (XG - .14, XD + .14)]; B.box('crepi', c, PROF + .15, H + .1, w, .28, 3.2, PIERRE, 0); B.box('mat', c, 1.2, H + .2, w - .6, .1, 3., '#5a4d42', 0)
def cave(B):
    w = XD - XC + .6; c = (XD + XC) / 2; B.box('pierre', c, -.3, -.36, w, .3, .34, '#d9cdb6', .03); arcs = [(-5.2, 1.5), (.6, 1.7), (4.0, 1.5)]
    B.pousse(Matrix.Translation((c, -.16, -3.6))); mur(B, w, 0, 3.24, [], 'pierre', '#c9b795'); B.tire()
    for x, l in arcs:
        A = [(x + l / 2 * math.cos(t), -1.35 + .75 * math.sin(t)) for t in np.linspace(0, math.pi, 13)]; B.prisme('mat', [(x - l / 2, -3.4), (x + l / 2, -3.4)] + A, -.34, -.3, '#3a2a22')
        for k in range(12): t = (k + .5) * math.pi / 12; B.box('pierre', x + (l / 2 + .1) * math.cos(t), -.36, -1.35 + (.75 + .1) * math.sin(t) - .1, .22, .14, .2, nuance('#e6d7b8', .07), .02, R=Matrix.Rotation(-t + math.pi / 2, 3, 'Y'))
    for x in (.25, .95): B.pousse(Matrix.Translation((x, -.4, -1.75)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('bois', 0, 0, -.02, [(0, 0), (.29, 0), (.31, .03), (.29, .06), (0, .05)], '#8a5a38', 18); B.tour('metal', 0, 0, -.02, [(.3, 0), (.33, .02), (.3, .05)], '#3a3d3f', 18); B.tire()
    for i in range(5): [B.boule('vitre', 3.55 + i * .23, -.36, -1.75 + j * .23, .085, ('#3f6b4a', '#5a2f3a')[(i + j) % 2], (1, .5, 1), 1) for j in range(3)]
    B.lampe(.6, -.9, -1.0, 6, '#ffa650', .15); B.lampe(4.0, -.9, -1.0, 6, '#ffa650', .15)
def construire(B):
    B.fumees = []; c = (XG + XD) / 2; tomettes(B, XG - .05, XD, -.14, PROF); cour(B); cave(B); etage(B)
    # murs : crème, boiserie verte en bas, moulures
    x, w, h = PORTE; trous = [(a - c, b - c, d, e) for a, b, d, e in FENETRES] + [(x - w / 2 - c, x + w / 2 - c, 0, h)]
    B.pousse(Matrix.Translation((c, PROF + .12, 0))); mur(B, XD - XG, 0, H, trous, 'crepi', CREME); B.tire()
    for a, b, d, e in FENETRES: grenier.croisee(B, (a + b) / 2, d, b - a, e - d, '#fbf7ee', '#efe3c8'); [B.box('tissu', (a + b) / 2 + s * (b - a) * .4, PROF - .03, d + .04, (b - a) * .26, .04, e - d + .1, '#e9b9a6', .015) for s in (-1, 1)]; B.tube('metal', [(a - .12, PROF - .04, e + .15), (b + .12, PROF - .04, e + .15)], .016, '#c9973f', 7)
    x0 = x + w / 2 + .1; B.box('peinture', (x0 + XD) / 2, PROF - .012, 0, XD - x0, .02, .84, VERT, 0); B.box('peinture', (x0 + XD) / 2, PROF - .025, .84, XD - x0, .05, .06, melange(VERT, '#ffffff', .25), .012); B.box('peinture', (XG + XD) / 2 + .3, PROF - .02, 0, XD - XG - 1.6, .04, .12, melange(VERT, '#1d2a24', .3), .01)
    for k in range(7): u = x0 + .3 + k * (XD - x0) / 7; [B.box('peinture', u + .22 + s * .36, PROF - .03, .2, .03, .02, .55, melange(VERT, '#ffffff', .25), .004) for s in (-1, 1)]; [B.box('peinture', u + .22, PROF - .03, z, .74, .02, .03, melange(VERT, '#ffffff', .25), .004) for z in (.2, .73)]
    B.box('crepi', XD + .14, PROF / 2, -.1, .28, PROF + .5, H + .1, CREME, 0); B.box('peinture', XD - .008, PROF / 2, 0, .02, PROF, .84, VERT, 0); B.box('peinture', XD - .02, PROF / 2, .84, .05, PROF, .06, melange(VERT, '#ffffff', .25), .012); B.box('pierre', XD + .14, -.26, 0, .34, .06, H, PIERRE, .01)
    # mur de la cour, avec la porte vitrée
    for a, b, z0, z1 in ((-.25, 1.45, 0, H), (2.75, PROF + .3, 0, H), (1.45, 2.75, 2.15, H)): B.box('crepi', XG - .125, (a + b) / 2, z0, .25, b - a, z1 - z0, CREME, 0); B.box('crepi', XG - .27, (a + b) / 2, z0, .05, b - a, z1 - z0, PIERRE, 0)
    B.box('pierre', XG - .13, -.26, 0, .36, .06, H, PIERRE, .01)
    for y in (1.45, 2.75): B.box('peinture', XG - .13, y, 0, .36, .1, 2.15, BORDEAUX, .012)
    B.box('peinture', XG - .13, 2.1, 2.12, .36, 1.4, .1, BORDEAUX, .012); B.box('pierre', XG - .13, 2.1, -.03, .34, 1.2, .04, '#cbbfa8', .005)
    B.pousse(Matrix.Translation((XG - .3, 2.72, 0)) @ Matrix.Rotation(math.pi - 1.25, 4, 'Z')); [B.box('peinture', q, 0, 0, .09, .05, 2.08, BORDEAUX, .01) for q in (.05, 1.15)]; [B.box('peinture', .6, 0, q, 1.02, .05, k, BORDEAUX, .01) for q, k in ((0, .7), (1.3, .06), (1.98, .1))]; B.box('vitre', .6, 0, .7, 1.02, .015, 1.3, '#8fb3c4', 0); B.tire()
    # plafond blanc, corniche, rosace et suspension
    B.box('crepi', c, PROF / 2, H - .02, XD - XG, PROF + .3, .06, '#fbf6ea', 0); B.box('pierre', c, PROF - .07, H - .14, XD - XG, .14, .12, '#fbf6ea', .04); B.box('pierre', XD - .07, PROF / 2, H - .14, .14, PROF, .12, '#fbf6ea', .04)
    x, y = 2.3, 2.45; B.tour('crepi', x, y, H - .07, [(.42, .04), (.36, .0), (.2, .02), (.1, -.02), (0, -.02)], '#fbf6ea', 24); B.tube('metal', [(x, y, H - .05), (x, y, 2.4)], .01, '#26302c', 5); B.tour('peinture', x, y, 2.16, [(.3, 0), (.28, .05), (.1, .17), (.05, .27)], '#f4efe0', 22); B.tour('peinture', x, y, 2.155, [(.305, 0), (.305, .025)], BORDEAUX, 22); B.boule('lueur', x, y, 2.17, .08, '#ffd79a'); B.lampe(x, y, 1.95, 34, '#ffbe74', .25)
    porte_rue(B); evier(B, 5.35, 4.65)
    B.repere('porte', XG, 2.1); [B.obstacle(XG - .13, q, .22) for q in (-.1, .3, .7, 1.1, 1.3, 2.95, 3.3, 3.7, 4.1, 4.5, 4.9)]
    B.pousse(Matrix.Translation((-8.6, -3, -4.2))); paris.arriere(B); B.tire(); B.pousse(Matrix.Translation((-8.8, 10, -6.2))); paris.sacre_coeur(B); B.tire()
INFOS = dict(cle='loge', jour=dict(az=-152, el=42, force=4.6, sol='#ffe8c4', ciel=('#a9d2ea', '#f6ecd9'), amb='#f2ede4', brume='#e6e8e6'), soir=dict(ciel=('#2c4274', '#eaa088'), brume='#75709c'), marche=[[-7.5, 5.75], [.1, 4.75]])
CLARTE = [((.6, 1.3, 2.2), 95, lin('#fff2e0'), .8), ((3.9, 1.3, 2.2), 95, lin('#fff2e0'), .8)]
VUES = [(-x, y, z, a, b) for x, y, z, a, b in grenier.VUES]
FEUILLE = [-8.2, 6.2, -.6, 5.4]
