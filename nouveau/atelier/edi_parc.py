"""The Meadows, le grand parc d'Édimbourg : l'allée des cerisiers, l'arche en os de baleine, les plates-bandes et la serre d'Hamish, et Arthur's Seat derrière les immeubles.
On y entre par l'ouest (moteur/quartiers.js). Les fleurs à cueillir ne sont pas ici : le jeu les pose dans les plates-bandes (langues/metiers/edimbourg.json)."""
from quartier import *
from edimbourg import INFOS as _E
ROSE = ('#f3b3c6', '#f9d3dc', '#e893ac', '#fbe4ea'); PLANCHES = [(6.6, 1.4), (10.4, 1.4), (14.2, 1.4), (6.6, 4.6), (10.4, 4.6), (14.2, 4.6)]
def allee(x, y): return abs(y + 2.6 - .5 * math.sin(x * .22)) < 1.25 or abs(x - .3 * math.sin(y * .5)) < 1.15 and y > -2.6 or (4.2 < x < 16.6 and abs(y - 3.0) < .75)
def serre(B, x, y):
    """la serre : cadre blanc, vitres, plantes dedans"""
    w, p, h = 4.6, 2.6, 1.9; B.pousse(Matrix.Translation((x, y, 0))); B.box('mat', 0, 0, 0, w, p, .5, '#b98a6c', 0); [B.box('mat', -w / 2 + .23 + k * .46, -p / 2 - .012, .02 + r * .16, .44, .03, .145, nuance('#b5785c', .14), 0) for k in range(10) for r in range(3)]; B.box('peinture', 0, 0, .5, w + .06, p + .06, .06, '#fbf8f0', 0)
    B.box('interieur', 0, p / 2 - .1, .56, w - .1, .04, h - .1, '#b8d6a8', 0)
    for k in range(7): B.touffe(-w / 2 + .5 + k * .6, .1, .95, .34, ('#4f7d3a', '#6a9a48', '#86b35a'), 34, .16, devant=True); B.corolles(np.array([(-w / 2 + .5 + k * .6 + rnd.uniform(-.2, .2), -.22, rnd.uniform(.9, 1.3)) for _ in range(4)]), np.tile([0, -1, .4], (4, 1)), .08, ('#e0567a', '#f6d860', '#e9743a')[k % 3])
    for k in range(8): x_ = -w / 2 + k * w / 7; B.box('peinture', x_, -p / 2, .55, .06, .06, h - .55, '#fbf8f0', 0); B.box('peinture', x_, -p / 4, h, .05, p / 2 + .2, .06, '#fbf8f0', 0, R=Matrix.Rotation(.62, 3, 'X'))
    for z in (1.2, h - .06): B.box('peinture', 0, -p / 2, z, w, .07, .06, '#fbf8f0', 0)
    B.box('peinture', 0, .0, h + .9, w + .1, .1, .1, '#fbf8f0', 0); [B.add('peinture', [(s * w / 2, -p / 2, h), (s * w / 2, p / 2, h), (s * w / 2, 0, h + .9)], [[0, 1, 2], [2, 1, 0]], '#dfe9e2') for s in (-1, 1)]
    [B.add('vitre', [(-w / 2 + k * w / 7 + .03, -p / 2 - .02, h + .04), (-w / 2 + (k + 1) * w / 7 - .03, -p / 2 - .02, h + .04), (-w / 2 + (k + 1) * w / 7 - .03, -.05, h + .92), (-w / 2 + k * w / 7 + .03, -.05, h + .92)], [[0, 1, 2, 3]], nuance('#a9ccc8', .08)) for k in range(7)]
    B.tire(); [B.obstacle(x + q, y, 1.35) for q in (-1.5, 0, 1.5)]
def baleine(B, y):
    """Jawbone Walk : deux mâchoires de baleine dressées en arche"""
    c = '#e9e0cc'; [B.tube('pierre', [(s * 1.75, y, -.05), (s * 1.9, y, 1.2), (s * 1.55, y, 2.6), (s * .85, y, 3.6), (s * .1, y, 4.05)], [.24, .2, .17, .13, .09], c, 9, doux=3) for s in (-1, 1)]; [B.tour('pierre', s * 1.75, y, 0, [(.42, 0), (.42, .22), (.34, .3)], '#a89c8b', 8, False) for s in (-1, 1)]; [B.obstacle(s * 1.78, y, .4) for s in (-1, 1)]
def construire(B):
    B.fumees = []; R3 = random.Random(11); fond(B, -27, 27, -6, 10, '#5a5a44', -.14)
    creux = lambda x, y: any(abs(x - a) < 1.75 and abs(y - b) < .95 for a, b in PLANCHES)
    pres(B, -27, 27, -14, 19, lambda x, y: -.06 if allee(x, y) else .0 + max(0, y - 9.5) * .06 + max(0, -8 - y) * .05 + (.03 * math.sin(x * .8) * math.sin(y * .9)), pas=.6)
    dalles(B, -26, 26, -5, 9.5, ('#d8c6a4', '#cbb795', '#e2d3b4', '#c6b190'), .62, .44, .0, lambda x, y: allee(x, y))
    herbe(B, lambda r: (lambda x, y: (x, y, 0.) if not allee(x, y) and not creux(x, y) else None)(r.uniform(-22, 22), r.uniform(-9.5, 10.5)), 900)
    P = np.array([(x, y, .07) for x, y in ((R3.uniform(-21, 21), R3.uniform(-9, 9.5)) for _ in range(220)) if not allee(x, y) and not creux(x, y)]); B.corolles(P, np.tile([0, -.3, 1], (len(P), 1)), .055, [R3.choice(('#ffffff', '#fff6d8', '#f6d860', '#f9d3dc')) for _ in P], petales=5, creux=.1)
    # les plates-bandes : terre, bordure de bois ; le jeu y pose les fleurs
    for x, y in PLANCHES:
        B.box('mat', x, y, -.02, 3.3, 1.5, .13, '#5f4330', 0); [B.boule('mat', x + R3.uniform(-1.5, 1.5), y + R3.uniform(-.62, .62), .1, R3.uniform(.05, .1), nuance('#6f4f38', .15), (1, 1, .5), 1) for _ in range(16)]; [B.box('bois', x, y + s * .78, -.02, 3.46, .08, .22, nuance('#a87a4a', .08), 0) for s in (-1, 1)]; [B.box('bois', x + s * 1.7, y, -.02, .08, 1.5, .22, nuance('#a87a4a', .08), 0) for s in (-1, 1)]; [B.obstacle(x + q, y, .62) for q in (-1.15, 0, 1.15)]
    serre(B, 12.2, 7.4); baleine(B, 5.4); B.repere('serre', 9.2, 6.4)
    # la brouette, l'arrosoir
    B.pousse(Matrix.Translation((8.4, 6.9, 0)) @ Matrix.Rotation(.4, 4, 'Z')); B.prisme('peinture', [(-.5, .55), (.45, .55), (.3, .25), (-.3, .25)], -.3, .3, '#3f7a5a'); B.touffe(0, 0, .6, .3, ('#6a9a48', '#86b35a'), 30, .14, (1.3, .8, .5)); B.pousse(Matrix.Translation((-.62, 0, .2)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('mat', 0, 0, -.05, [(.2, 0), (.2, .1)], '#2a2630', 14); B.tire(); [B.box('bois', .55, s * .25, .42, 1.1, .05, .05, '#a87a4a', 0) for s in (-1, 1)]; [B.box('metal', .35, s * .22, 0, .05, .05, .42, '#3a3d3f', 0) for s in (-1, 1)]; B.obstacle(0, 0, .5); B.tire()
    # les cerisiers de l'allée
    for x, y, r in ((-14.5, .4, 1.9), (-9.6, -.1, 1.7), (-4.4, .6, 1.8), (4.6, -5.5, 1.6), (-12, -6.2, 1.7), (12.6, -5.6, 1.8)): arbre_leger(B, x, y, 4.5 * r / 1.75, r, ROSE, 800, .13, '#5a4438', 'nuage', '#b86a80')
    for k in range(230):
        x, y, r = R3.choice(((-14.5, .4, 1.9), (-9.6, -.1, 1.7), (-4.4, .6, 1.8), (4.6, -5.5, 1.6), (-12, -6.2, 1.7), (12.6, -5.6, 1.8))); a, q = R3.uniform(0, 6.28), r * 1.5 * R3.random() ** .6; X, Y = x + q * math.cos(a), y + q * math.sin(a); s, t = .05 * R3.uniform(.7, 1.2), R3.uniform(0, 6.28); u, v = s * math.cos(t), s * math.sin(t); B.add('feuille', [(X - u, Y - v, .05), (X + v * .6, Y - u * .6, .055), (X + u, Y + v, .05), (X - v * .6, Y + u * .6, .055)], [[0, 1, 2, 3]], nuance(R3.choice(ROSE), .06))
    for x, y in ((-7, -.7), (2.4, -.6), (15.8, -.6), (-17, -.7)): reverbere(B, x, y)
    banc(B, -12, .3); banc(B, 7.6, -.6); velo(B, -2.7, -.4, 0, .2, '#3d68a6'); banc(B, -2.9, 4.2)
    # le pique-nique
    B.pousse(Matrix.Translation((-8.4, 5.2, .04)) @ Matrix.Rotation(.25, 4, 'Z')); n = 8
    for i in range(n):
        for j in range(6): B.box('mat', -1.1 + 2.2 * (i + .5) / n, -.8 + 1.6 * (j + .5) / 6, 0, 2.2 / n, 1.6 / 6, .02, ('#c8372f', '#fbf3e4')[(i + j) % 2], 0)
    from mobilier import tonneau; B.box('bois', .5, .3, .02, .5, .34, .28, '#b98a55', .02); B.tube('bois', [(.27, .3, .28), (.3, .3, .5), (.7, .3, .5), (.73, .3, .28)], .02, '#8a623f', 5, doux=2); gateau(B, -.3, .2, .02, '#8a5234'); [B.tour('peinture', x, y, .02, [(.12, 0), (.13, .015)], '#fdfaf2', 12) for x, y in ((-.6, -.3), (.1, -.35))]; B.obstacle(.2, .1, .6); B.tire()
    # au fond : une haie d'arbres, les immeubles de Marchmont, Arthur's Seat
    vert = ('#6f9a3e', '#8bb34d', '#577f34', '#a4c25c'); [B.tube('bois', [(x, 11.8, 0), (x, 11.8, 2.6)], [.2, .12], '#6b5442', 6) for x in np.arange(-24, 25, 4.8)]; bosquets(B, [(x + u * 1.1, 11.8 - .3 * abs(u), 3.4 - .5 * abs(u) + R3.uniform(-.2, .2), 1.35 - .25 * abs(u)) for x in np.arange(-24, 25, 4.8) for u in (-1, 0, 1)], vert, 75, .34)
    bosquets(B, [(s * (28 + R3.uniform(0, 5)), R3.uniform(-4, 14), 1.4 + R3.uniform(0, 1.6), R3.uniform(1.4, 2.1)) for s in (-1, 1) for _ in range(9)], vert, 60, .42); x = -27.
    while x < 27: w = R3.uniform(4.6, 6.2); maison(B, x, x + w, 15.8, 3, R3.choice(('#c7ae88', '#b99f7f', '#d3bd98', '#c0a582')), 3, R3.choice((0, 0, 2.4)), h0=.9, chem=1, rang=.62, long=1.9); x += w
    def seat(x, u): e = math.exp(-((x - 6) / 9.5) ** 2); lion = .9 * math.exp(-((x + 8) / 6) ** 2); return 5 + (9.5 * e + 4.8 * lion) * min(1, u * 1.3) ** .75 + .6 * math.sin(x * .9) * u * e
    colline(B, 22, 27, lambda x, u: 5 * u - .2, '#6f9440', '#7f9a56', m=3); colline(B, 27, 39.5, seat, '#7f9a56', '#a3a468', n=90, m=14)
    for k in range(26): x = -2.5 + k * .62; z = 9.2 + 1.7 * math.sin(k / 25 * math.pi); B.box('roche', x, 29.6 + .02 * k, z - 1.2, .66, .8, 1.7 + R3.uniform(-.3, .4), nuance('#a08a76', .12), 0)
    for k in range(11): x = -21 + k * 4.2 + R3.uniform(-.5, .5); B.bouquet(x, -9 + R3.uniform(-.4, .2), .3, R3.uniform(.45, .7), R3.sample(('#f3b3c6', '#f6d860', '#ffffff', '#b48ad0'), 2), n=70, t=.17, nf=15, tf=.1)
INFOS = {**_E, 'cle': 'edi_parc', 'marche': [[-19.2, 18.6], [-7.2, 8.6]]}
