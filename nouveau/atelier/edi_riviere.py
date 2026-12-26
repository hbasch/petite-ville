"""Dean Village, à Édimbourg : le chemin le long du Water of Leith, le ponton du pêcheur, la passerelle, les moulins de grès rouge, et le grand Dean Bridge derrière.
On y entre par l'est de la rive sud (moteur/quartiers.js). La rivière est entre y = 3 et y = 9,8 ; la passerelle en x = 9."""
from quartier import *
from edimbourg import INFOS as _E
EAU, B0, B1 = -.72, 3.0, 9.8; PONT = (8.1, 9.9); PONTON = (-6.7, -4.7, 3., 5.7); GRES, ROUGE = '#b9a88c', '#b8705a'
def passerelle(B):
    x0, x1 = PONT; n = 26
    for k in range(n): y = B0 - .35 + (B1 - B0 + .7) * (k + .5) / n; B.box('bois', 9, y, -.03, x1 - x0 + .1, (B1 - B0 + .7) / n - .025, .07, nuance('#a98a63', .12), 0)
    for x in (x0, x1):
        B.box('metal', x, (B0 + B1) / 2, -.2, .1, B1 - B0 + .6, .18, '#2f6b5c', 0); [B.box('metal', x, y, 0, .05, .05, .95, '#2f6b5c', 0) for y in np.linspace(B0 - .2, B1 + .2, 9)]; [B.box('metal', x, (B0 + B1) / 2, z, .06, B1 - B0 + .5, .05, '#2f6b5c', 0) for z in (.93, .5)]
        [B.tube('metal', [(x, a, .04), (x, b, .93)], .014, '#2f6b5c', 4) for a, b in zip(np.linspace(B0 - .2, B1 + .2, 9), np.linspace(B0 - .2, B1 + .2, 9)[1:])]
    for y in (B0 - .3, B1 + .3): [(B.box('pierre', x, y, 0, .34, .34, 1.15, GRES, .02), B.box('pierre', x, y, 1.15, .44, .44, .1, '#d6c8ac', .02)) for x in (x0 - .06, x1 + .06)]
    [B.box('pierre', 9, y, EAU - .3, 2.2, .5, -EAU + .1, nuance(GRES, .1), .02) for y in (5.2, 7.6)]
def ponton(B):
    a, b, y0, y1 = PONTON; [B.box('bois', (a + b) / 2, y0 - .2 + k * .235, -.06, b - a, .215, .06, nuance('#9a7a55', .14), 0) for k in range(12)]
    for x in (a + .08, b - .08): [B.box('bois', x, y, EAU - .3, .14, .14, -EAU + .3 + (.5 if y > 5 else .12), nuance('#6f553c', .1), 0) for y in (3.4, 4.5, 5.5)]
    B.tube('bois', [(a + .08, 5.5, .28), (a + .08, 4.5, .1)], .02, '#d8c49a', 5)
def moulin(B, x, y):
    """la roue à aubes, contre le mur du moulin"""
    B.pousse(Matrix.Translation((x, y, .95)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); R = 1.75
    for z in (-.32, .32): B.tore('bois', 0, 0, z, R, .07, '#6a4a34', 26, 5); [B.box('bois', 0, 0, z - .04, 2 * R, .1, .08, '#7a5640', 0, R=Matrix.Rotation(k * math.pi / 4, 3, 'Z')) for k in range(4)]
    for k in range(16): t = k * math.pi / 8; B.box('bois', R * math.cos(t), R * math.sin(t), -.36, .34, .05, .72, nuance('#8a6448', .1), 0, R=Matrix.Rotation(t, 3, 'Z'))
    B.tour('metal', 0, 0, -.5, [(.16, 0), (.16, 1.0)], '#3a3d3f', 10); B.tire()
def dean_bridge(B):
    """le grand pont de Telford : quatre arches hautes, au fond"""
    y, z1, c = 31., 12.2, '#b3a68e'; r = 4.1; xs = [-15.3, -5.1, 5.1, 15.3]
    for x in (-20.4, -10.2, 0, 10.2, 20.4): B.box('pierre', x, y, -1, 1.7, 3.4, 9., c, .05); B.box('pierre', x, y - .1, 7.8, 2.0, 3.6, .3, '#cbbfa6', .04); [B.box('pierre', x, y - 1.72, .2 + k * .9, 1.72, .06, .86, nuance(c, .1), 0) for k in range(9)]
    for x in xs:
        t = np.linspace(math.pi, 0, 15)
        for a, b in zip(t, t[1:]): xa, xb = x + r * math.cos(a), x + r * math.cos(b); B.prisme('pierre', [(xa, 8 + r * .82 * math.sin(a)), (xb, 8 + r * .82 * math.sin(b)), (xb, z1), (xa, z1)], y - 1.5, y + 1.5, nuance(c, .07)); B.prisme('pierre', [(xa, 8 + r * .82 * math.sin(a)), (xb, 8 + r * .82 * math.sin(b)), (x + (r + .5) * math.cos(b), 8 + (r + .5) * .82 * math.sin(b)), (x + (r + .5) * math.cos(a), 8 + (r + .5) * .82 * math.sin(a))], y - 1.62, y - 1.4, nuance('#cdc1a8', .06))
    B.box('pierre', 0, y, z1, 78, 3.8, .35, '#cbbfa6', .04); B.box('pierre', 0, y - 1.7, z1 + .35, 78, .3, .8, c, 0); [B.box('pierre', x, y - 1.72, z1 + .3, .5, .42, 1.1, '#cbbfa6', .03) for x in np.arange(-36, 37, 5.1)]
def construire(B):
    B.fumees = []; R3 = random.Random(8)
    fond(B, -27, 27, -14, B0 + .1); fond(B, -27, 27, B1 - .1, 16, z=-.1); fond(B, -27, 27, B0, B1, '#3f4a44', EAU - .5)
    allee = lambda x, y: y > -6.2 + .5 * math.sin(x * .45); dalles(B, -26, 26, -8, B0 - .42, ('#b3a58f', '#a3968a', '#c0b197', '#9b9189'), dedans=allee); dalles(B, -26, 26, B1 + .42, 13.2, ('#b09a88', '#a08a7c', '#bda793'), .7, .5)
    pres(B, -27, 27, -14, -5.2, lambda x, y: -.03 + (.05 + max(0, -7.4 - y) * .1) * (1 if y < -6 else .1) if y < -5.4 + .5 * math.sin(x * .45) else None)
    herbe(B, lambda r: (lambda x, y: (x, y, .02 + max(0, -7.4 - y) * .1) if y < -6.3 + .5 * math.sin(x * .45) else None)(r.uniform(-24, 24), r.uniform(-9.5, -5.7)), 420)
    # les deux berges : mur de soutènement et bordure
    for y, s in ((B0 - .2, 1), (B1 + .2, -1)):
        for x in np.arange(-26, 26, .92):
            if s < 0: [B.box('pierre', x + .46, y, EAU - .3 + k * .37, .9, .4, .355, nuance(GRES, .13), 0) for k in range(3)]
            if not (PONT[0] - .5 < x + .46 < PONT[1] + .5) and not (s > 0 and PONTON[0] - .4 < x + .46 < PONTON[1] + .4): B.box('pierre', x + .46, y, -.05, .9, .46, .2, nuance('#cbbd9f', .08), .025)
    eau(B, -27, 27, B0 - .05, B1 + .05, EAU, ecume=((-15.2, 4.2, 1.2), (-15.0, 6.2, 1.4), (-15.2, 8.4, 1.3), (-1.2, 8.9, 1.1), (4.2, 5.4, .8), (14.6, 6.8, .9)))
    rochers(B, [(-15.9 + R3.uniform(-.3, .3), y, EAU + .06, R3.uniform(.35, .6)) for y in np.arange(3.6, 9.6, .85)] + [(4.0, 5.4, EAU, .42), (4.7, 5.7, EAU - .02, .3), (14.4, 6.8, EAU, .5), (15.2, 6.4, EAU, .32), (-10.4, 8.8, EAU, .4), (1.4, 8.9, EAU, .3)])
    # des roseaux au bord
    for x, y in ((-9.6, 3.35), (-8.4, 3.4), (-2.6, 3.35), (1.2, 3.4), (6.6, 3.4), (12.6, 3.4), (18.2, 3.4), (-20, 3.4), (-12, 9.4), (5.6, 9.4)):
        for k in range(9): a, q = R3.uniform(-.4, .4), R3.uniform(.6, 1.05); X, Y = x + R3.uniform(-.4, .4), y + R3.uniform(-.1, .22); B.tube('feuille', [(X, Y, EAU - .1), (X + a * .3, Y, EAU + q), (X + a * .7, Y - .06, EAU + q * 1.5)], [.018, .014, .004], nuance('#7f9a4a', .15), 3); (k % 3 or B.tube('mat', [(X + a * .3, Y, EAU + q), (X + a * .36, Y, EAU + q + .22)], .03, '#7a5234', 5, bouts=True))
    passerelle(B); ponton(B); rang_eau(B, -19.5, 20, B0, B1, ((PONT[0], PONT[1], B0 - 1, B1 + 1), PONTON)); [B.obstacle(x, y, .16) for x in (PONT[0] - .06, PONT[1] + .06) for y in (B0 - .3, B1 + .3)]
    # les moulins et les maisons de grès rouge, sur l'autre rive
    f1, f2 = ('#e0567a', ), ('#f6d860', ); f1, f2 = f1[0], f2[0]
    maison(B, -26.5, -18.6, 13.4, 2, '#c2a585', 3); maison(B, -18.6, -12.6, 13.8, 2, '#a9654f', 2, 2.6, porte=0, colombage=True, fleurs=f1); maison(B, -12.6, -5.4, 13.4, 3, ROUGE, 3, porte=1, ard='#6a5a54'); maison(B, -5.4, .6, 13.0, 2, '#cbb08c', 2, 2.8, fleurs=f2)
    maison(B, .6, 7.0, 13.6, 2, '#a85f4c', 3, 0, porte=2, ard='#6a5a54', fleurs=f1); maison(B, 10.9, 16.9, 13.4, 3, ROUGE, 2, 2.8, porte=0, colombage=True, fleurs=f2); maison(B, 16.9, 26.5, 13.8, 2, '#c7ab88', 4)
    # la tour de l'horloge, en face de la passerelle
    B.pousse(Matrix.Translation((8.95, 13.5, 0))); mur_bloc(B, 3.8, 0, 9.4, [(-.8, .8, 0, 2.6), (-.4, .4, 4.2, 5.8)], '#b46a55'); B.box('mat', 0, 2, 0, 3.8, 3.5, 9.4, '#8a5546', 0); B.box('mat', 0, .3, 0, 1.6, .1, 2.6, '#3a2a24', 0); fenetre(B, 0, 4.2, .8, 1.6, allume=1)
    [B.prisme('pierre', [(s * .82, 0), (s * 1.06, 0), (s * 1.06, 2.7), (s * .82, 2.7)], -.12, .2, '#ecdcc0') for s in (-1, 1)]; B.prisme('pierre', [(-1.06, 2.6), (1.06, 2.6), (1.06, 2.95), (0, 3.35), (-1.06, 2.95)], -.12, .2, '#ecdcc0'); B.box('pierre', 0, -.05, 6.5, 4.1, .5, .2, '#ecdcc0', .02); B.box('pierre', 0, -.05, 9.3, 4.2, .5, .25, '#ecdcc0', .02)
    B.pousse(Matrix.Translation((0, -.02, 7.95)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('pierre', 0, 0, -.02, [(1.0, 0), (1.0, .1), (.86, .14)], '#ecdcc0', 24); B.tour('peinture', 0, 0, .1, [(.86, 0), (0, .02)], '#fbf6ea', 24, fonds=False); [B.box('mat', .7 * math.cos(a), .7 * math.sin(a), .13, .14, .05, .02, '#2a2630', 0, R=Matrix.Rotation(a, 3, 'Z')) for a in np.arange(12) * math.pi / 6]; B.box('mat', 0, .26, .14, .07, .56, .02, '#2a2630', 0); B.box('mat', .18, -.08, .14, .42, .07, .02, '#2a2630', 0, R=Matrix.Rotation(-.4, 3, 'Z')); B.tire()
    B.tour('ardoise', 0, 1.7, 9.5, [(2.9, 0), (1.5, 1.6), (.05, 4.6)], '#6a5a54', 4, False, cote=lambda a: 1) ; B.tube('metal', [(0, 1.7, 14), (0, 1.7, 15)], .03, '#c9a24a', 5); B.tire(); B.repere('horloge', 8.95, 12.4)
    moulin(B, -9, 9.3); B.obstacle(-9, 9.4, .9)
    # la rive sud
    saule_leger(B, -11.6, .9, 5.4, 2.4, 2.6); saule_leger(B, 3.6, 1.2, 5.0, 2.1, .4); arbre_leger(B, 15.6, -.6, 4.8, 1.8, ('#8fae45', '#a9bf52', '#6f9440', '#d0b84a')); arbre_leger(B, -17.4, -3.6, 5., 1.9)
    for x, y in ((-3, 1.7), (12, 1.5), (-15.2, 1.4)): reverbere(B, x, y)
    banc(B, .2, 1.5); banc(B, -8.3, -4.8); velo(B, 6.2, 1.9, 0, .1, '#b5322c'); tonneau_(B, -3.9, 2.0)
    # des fleurs au premier plan
    for k in range(15): x = -22 + k * 3.1 + R3.uniform(-.6, .6); B.bouquet(x, -8.9 + R3.uniform(-.4, .3), .35, R3.uniform(.45, .7), R3.sample(('#e0567a', '#f6d860', '#ffffff', '#b48ad0', '#e9743a'), 2), n=70, t=.17, nf=15, tf=.1)
    # derrière : le ravin, les arbres, le grand pont, la ville haute
    vert = ('#6f8f45', '#87a552', '#577a3b', '#a99a45'); colline(B, 15.5, 34.5, lambda x, u: -.3 + (2.4 + 5.2 * min(1, abs(x) / 26) ** 1.5) * min(1, u * 1.4) ** .8 + (6.5 * (u - .8) / .2 if u > .8 else 0), '#6f9440', '#8aa860', m=13); bosquets(B, [(s * (28.5 + R3.uniform(0, 6)), R3.uniform(4, 16), 1.6 + R3.uniform(0, 1.6), R3.uniform(1.4, 2.1)) for s in (-1, 1) for _ in range(9)], vert, 60, .42); bosquets(B, [(R3.uniform(-27, 27), 20.5 + R3.uniform(0, 5), 2.4 + R3.uniform(0, 2.2), R3.uniform(1.1, 1.9)) for _ in range(34)], vert, 70, .42)
    dean_bridge(B); colline(B, 33.5, 39.5, lambda x, u: 8 + 3.5 * u + 1.2 * math.sin(x * .16), '#93a986', '#a9bba0', m=5)
    for k in range(15): x = -33 + k * 4.7; w, h = R3.uniform(3, 4.4), R3.uniform(3.2, 5.6); c = nuance('#c2b196', .06); B.box('mat', x, 36, 9.5, w, 2.4, h, c, 0); B.prisme('ardoise', [(x - w / 2, 9.5 + h), (x + w / 2, 9.5 + h), (x, 11.3 + h)], 34.8, 37, '#7a858e'); [B.box('vitre_allumee' if R3.random() < .3 else 'vitre', x - w / 2 + w * (q + .5) / 3, 34.78, 10.6 + 1.6 * e, .5, .04, .9, '#ffc774' if R3.random() < .4 else '#44525c', 0) for q in range(3) for e in range(int(h / 1.8))]
def tonneau_(B, x, y): from mobilier import tonneau; tonneau(B, x, y); B.obstacle(x, y, .35)
INFOS = {**_E, 'cle': 'edi_riviere', 'marche': [[-18.6, 19.2], [-6.6, 12.3]]}
