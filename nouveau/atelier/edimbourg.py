"""Édimbourg : une rue courbe de boutiques peintes sous des façades de grès (inspirée de Victoria Street et du Grassmarket), le château au-dessus."""
from kit import *
SOL = [(-24.5, -2.2), (-17, 4.6), (-8.6, 7.2), (-2.3, 7.6)], [(1.5, 7.6), (9.2, 7.2), (17, 4.6), (24.5, -2.2)]
def immeuble(B, a, b, etages, mur_c, bout, nb, toit='ardoise', pign=False, h0=3.35, fh=2.4, chem=(1, 1), ard='#566270', fleurs=(), decal=0):
    M, w = place(*a, *b); B.pousse(M @ Matrix.Translation((0, decal, 0))); w -= .06; tr = []
    for e in range(etages):
        for k in range(nb): x = -w / 2 + w * (k + .5) / nb; z = h0 + .75 + e * fh; tr.append((x - .47, x + .47, z, z + 1.55))
    haut = h0 + etages * fh + .25; mur(B, w, h0, haut, tr, 'pierre', mur_c); B.box('mat', 0, 3.6, 0, w, 6.4, haut, mur_c, .03)
    for i, (x0, x1, z0, z1) in enumerate(tr): fen_guillotine(B, (x0 + x1) / 2, z0, .94, 1.55, melange(mur_c, '#fff6e4', .55), fleurs=(('#e0567a', '#ffffff', '#f2b8c6') if i % 2 else ('#f6d860', '#e9743a')) if i in fleurs else None)
    if bout: devanture(B, w, h0, **bout)
    for s in (-1, 1): B.box('pierre', s * (w / 2 - .1), -.05, h0, .22, .2, haut - h0, melange(mur_c, '#fff6e4', .4), .02)
    if etages > 1: B.box('pierre', 0, -.05, h0 + fh + .3, w, .16, .12, melange(mur_c, '#fff6e4', .4), .02)
    if pign: pignon(B, w, haut, 3.0, mur_c); x = 0; vx = .7; vitrage(B, 0, haut + .5, vx, 1.1, -.03, 0); [B.box('peinture', s * vx / 2, -.05, haut + .45, .08, .08, 1.2, '#f6f2ea', .01) for s in (-1, 1)]; [B.box('peinture', 0, -.05, haut + q, vx, .08, .07, '#f6f2ea', .01) for q in (.45, 1.0, 1.6)]
    if pign:
        for s in (-1, 1): B.pousse(Matrix.Translation((s * w / 4, .3, haut)) ); B.prisme('ardoise', [(-w / 4, 0), (w / 4, 0), (-s * w / 4, 2.9)][::1], .1, 6, ard); B.tire()
    else:
        B.box('pierre', 0, -.12, haut - .04, w + .1, .5, .16, melange(mur_c, '#fff6e4', .5), .03); pan(B, w, 3.2, 2.9, haut + .1, 'ardoise', ard)
        B.box('pierre', 0, 3.0, haut + 2.86, w, .22, .16, '#8b8f93', .04)
        for k in range(max(1, nb - 1)): lucarne(B, -w / 2 + w * (k + 1) / nb if nb > 1 else 0, .55, haut + .75, col=melange(mur_c, '#ffffff', .3), toit=ard)
    for s, n in zip((-1, 1), chem):
        if n: cheminee(B, s * (w / 2 - .55), 2.4, haut + 1.6, 1.0, 1.9, 4, melange(mur_c, '#8a7a68', .2)); p = B.m[-1] @ Vector((s * (w / 2 - .55), 2.4, haut + 4.1)); B.fumees.append([round(q, 2) for q in p])
    B.tire()
def chateau(B):
    """le rocher et le château, au fond"""
    n = 90; m = 34; g = np.random.default_rng(3); V = []; ph = g.uniform(0, 6, (6, 2))
    for j in range(m):
        for i in range(n):
            x = -26 + 52 * i / (n - 1); t = j / (m - 1); y = 26 + 14 * t; prof = 13.5 * math.exp(-((x + 1.5) / 11.5) ** 4) * min(1, t * 2.4) ** .55 + 3 * t
            r = sum(math.sin(x * f + ph[k][0]) * math.sin(y * f * 1.3 + ph[k][1]) / f for k, f in enumerate((.7, 1.3, 2.1, 3.7, 5.2, 7.7))); V.append((x + r * .3, y, prof + r * .75 * min(1, prof / 4)))
    F = np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]); V = np.array(V); V[:, 2] -= 9
    C = np.array([melange('#7c7468', '#6d8a4c', max(0, min(1, .5 + .6 * math.sin(v[0] * 1.1 + v[2]) - (.75 if v[2] > 8 else 0)))) for v in V]); B.add('roche', V, F, C)
    for k in range(70): x = rnd.uniform(-19, 17); B.feuilles(x, 26 + rnd.uniform(0, 2), -5 + rnd.uniform(0, 4) * math.exp(-(x / 14) ** 4), rnd.uniform(.6, 1.3), ('#6f8f45', '#87a552', '#577a3b', '#a99a45'), 160, .24)
    p = '#b9a58a'; z = 3.4; y = 33
    def corps(x, w, h, d=3, dy=0, cr=True, toit=None, fen=2):
        B.box('pierre', x, y + dy, z - 3, w, d, h + 3, nuance(p, .06), .05)
        if cr: [B.box('pierre', x - w / 2 + .25 + k * .62, y + dy - d / 2 + .1, z + h, .36, .3, .42, nuance(p, .08), .03) for k in range(int((w - .2) / .62) + 1)]
        if toit: B.prisme('ardoise', [(x - w / 2 - .1, z + h), (x + w / 2 + .1, z + h), (x + w / 2 - .5, z + h + toit), (x - w / 2 + .5, z + h + toit)], y + dy - d / 2, y + dy + d / 2, '#59646f')
        for r in range(fen):
            for k in range(max(1, int(w / 1.1))): B.box('vitre_allumee' if rnd.random() < .35 else 'vitre', x - w / 2 + w * (k + .5) / max(1, int(w / 1.1)), y + dy - d / 2 - .01, z + h * (.25 + .4 * r), .24, .04, .5, '#ffc774' if rnd.random() < .5 else '#2a3640', 0)
    corps(-9.5, 5, 1.5, fen=1); corps(-5.4, 4.4, 3.2, dy=1.5, cr=False, toit=1.3); corps(-1.2, 4.2, 4.4, dy=1, cr=True); corps(3.4, 5.2, 2.7, dy=1.5, cr=False, toit=1.4); corps(7.8, 4.2, 1.5, fen=1); corps(-3, 13, .7, dy=-1.6, fen=0)
    B.tour('pierre', -11.6, y - .6, z - 4, [(1.7, 0), (1.5, 6.6), (1.68, 6.7), (1.68, 7.2), (1.4, 7.2), (1.4, 6.9)], p, 26, False); B.tour('pierre', 1.5, y, z, [(.9, 0), (.85, 6), (1.0, 6.1), (1.0, 6.6)], p, 18, False); B.tour('ardoise', 1.5, y, z + 6.6, [(.95, 0), (.02, 1.7)], '#59646f', 18, False)
    B.tube('metal', [(-1.2, y, z + 4.4), (-1.2, y, z + 8)], .05, '#efe9dc'); B.add('tissu', [(-1.2 + 2.1 * u, y - .02 + .12 * math.sin(u * 6), z + 6.75 + 1.2 * q - .12 * u) for q in (0, 1) for u in np.linspace(0, 1, 9)], [[k, k + 1, k + 10, k + 9] for k in range(8)], '#2a62a8')
def arriere(B):
    """les toits de la vieille ville entre la rue et le rocher"""
    cs = ('#c9b492', '#bca688', '#d8c6a4', '#b7a190', '#cdb79c')
    for r in range(2):
        x = -31 + r * 1.3
        while x < 31:
            w = rnd.uniform(2.8, 4.6); y = 15.5 + r * 4.2; h = 3.6 + r * 1.0 + rnd.uniform(-.6, .8) + 3.4 * min(1, max(0, (abs(x + w / 2) - 9) / 9)) - (1.6 if abs(x + w / 2) < 3 and r == 0 else 0); c = nuance(rnd.choice(cs), .06); B.box('pierre', x + w / 2, y + 1.5, 0, w - .05, 3, h, c, .03)
            if rnd.random() < .45: B.prisme('pierre', [(x, h), (x + w, h), (x + w / 2, h + 2.2)], y, y + .3, c); B.prisme('ardoise', [(x, h), (x + w, h), (x + w / 2, h + 2.1)], y + .3, y + 3, '#5d6872')
            else: B.pousse(Matrix.Translation((x + w / 2, y, 0))); pan(B, w, 1.7, 1.8, h, 'ardoise', nuance('#5f6b76', .08)); B.tire()
            for k in range(int(w / 1.1)): px = x + w * (k + .5) / int(w / 1.1); [(B.box('vitre_allumee' if rnd.random() < .3 else 'vitre', px, y - .01, h - 1.6 - q * 1.9, .5, .05, .95, '#ffc774' if rnd.random() < .4 else '#2d3a44', 0), B.box('peinture', px, y - .03, h - 1.6 - q * 1.9 + .45, .5, .04, .05, '#efe9dc', 0)) for q in range(2)]
            cheminee(B, x + .3, y + 1.6, h + 1.0, .8, 1.5, 3, c); x += w
def construire(B):
    B.fumees = []; G, D = SOL; ab, lob, old = 'AbrilFatface-Regular.ttf', 'Lobster-Regular.ttf', 'OldStandard-Bold.ttf'
    def entre(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    immeuble(B, *entre(G, 0, .0, .48), 2, '#c7ae88', dict(col='#5f7f52', nom='MARKET', etal='divers', police=ab), 2, chem=(0, 1))
    immeuble(B, *entre(G, 0, .48, 1), 2, '#b99f7f', dict(col='#e3a72f', nom='Books', etal='livres', police=lob, or_='#4a2f1c'), 2, fleurs=(1,), chem=(0, 1), pign=True)
    immeuble(B, *entre(G, 1, 0, .5), 2, '#d3bd98', dict(col='#2f6f86', nom='PHARMACY', etal='pharmacie', police=ab), 2, fleurs=(0, 3), chem=(1, 0))
    immeuble(B, *entre(G, 1, .5, 1), 1, '#c0a582', dict(col='#b5322c', nom="Tom's Bakery", etal='pain', police=lob, banne=('#c8372f', '#fbf3e4')), 2, chem=(0, 1), fleurs=(0, 1), pign=True)
    immeuble(B, *entre(G, 2, 0, 1), 1, '#cbb591', dict(col='#28473f', nom='THE THISTLE INN', etal='divers', police=old, cote=-1), 3, chem=(1, 1), fleurs=(0, 1, 2))
    immeuble(B, *entre(D, 0, 0, .52), 1, '#bfa684', dict(col='#e58a9b', nom="Rosa's Flowers", etal='fleurs', police=lob, or_='#fff7ea', banne=('#fff4ea', '#e58a9b'), cote=-1), 2, fleurs=(0, 1, 2))
    immeuble(B, *entre(D, 0, .52, 1), 1, '#d6c19c', dict(col='#33508c', nom='CAFE', etal='pain', police=ab), 2, pign=True, chem=(1, 0), fleurs=(1,))
    immeuble(B, *entre(D, 1, 0, .5), 2, '#c4aa86', dict(col='#8c3f5f', nom='Fiona Gifts', etal='divers', police=lob, cote=-1), 2)
    immeuble(B, *entre(D, 1, .5, 1), 2, '#cdb794', dict(col='#c4241c', nom='POST OFFICE', etal='livres', police=ab), 2, chem=(1, 1), fleurs=(0,))
    immeuble(B, *entre(D, 2, 0, .5), 2, '#bba283', dict(col='#4f8f8a', nom='Tea Room', etal='pain', police=lob, cote=-1), 2, pign=True, chem=(1, 0), fleurs=(0, 1))
    immeuble(B, *entre(D, 2, .5, 1), 3, '#d0ba96', dict(col='#6a4a78', nom='TAILOR', etal='divers', police=ab, cote=-1), 2)
    # les marches du « close », entre les deux rangées
    for k in range(18): B.box('pierre', -.4, 7.9 + k * .34, -.1, 3.7, .36, .1 + (k + 1) * .165, nuance('#b3a690', .08), .02)
    for s in (-1, 1): B.tube('metal', [(-.4 + s * 1.0, 7.8, .95), (-.4 + s * 1.0, 14, 3.9)], .025, '#1f3a35'); [B.tube('metal', [(-.4 + s * 1.0, 7.9 + k * 1.02, k * .5), (-.4 + s * 1.0, 7.9 + k * 1.02, .98 + k * .495)], .02, '#1f3a35') for k in range(6)]
    pot(B, -1.8, 7.3, .3, .45, ('#b48ad0', '#ffffff')); pot(B, 1.05, 7.3, .3, .45, ('#e0567a', '#f6d860'))
    fanions(B, (-2.4, 7.3, 6.4), (1.6, 7.3, 6.4), ('#c8372f', '#f4e9cf', '#33508c', '#e3a72f'), .5, 9)
    for P in SOL: trottoir(B, P, 1.5, '#c2b6a2')
    ins = lambda x, y: y < 6.3 - max(0, abs(x) - 8) * .30 - max(0, abs(x) - 16) * .62
    paves(B, -26, 26, -14, 8, ('#a89c8b', '#988f84', '#b5a78f', '#8e8a86', '#a5958a'), dedans=lambda x, y: ((x - .2) / 4.35) ** 2 + ((y - .8) / 4.35) ** 2 > 1)
    for k in range(9):   # rosace de dalles autour de la fontaine
        q = .6 + k * .45; m = max(6, int(2 * math.pi * q / .62))
        for i in range(m): a = (i + k * .5) * 2 * math.pi / m; B.box('pave', .2 + q * math.cos(a), .8 + q * math.sin(a), -.12, .43, 2 * math.pi * q / m - .02, .13, nuance('#cfc1a6' if k % 4 else '#8d6f5e', .1), .02, R=Matrix.Rotation(a, 3, 'Z'))
    # la place
    # monument central : fontaine de pierre
    B.tour('pierre', .2, .8, 0, [(1.75, 0), (1.75, .14), (1.45, .15), (1.45, .55), (1.55, .58), (1.55, .7), (1.3, .7), (1.3, .5)], '#cdbd9f', 8, False); B.tour('vitre', .2, .8, .56, [(1.32, 0), (1.3, .01)], '#5f8f98', 24)
    B.tour('pierre', .2, .8, .3, [(.42, 0), (.42, .5), (.3, .6), (.24, 1.5), (.3, 1.6), (.72, 1.75), (.75, 1.85), (.2, 1.86), (.15, 2.4), (.24, 2.5), (.05, 2.55)], '#cdbd9f', 16); B.boule('pierre', .2, .8, 2.95, .17, '#cdbd9f')
    B.tour('metal', .2, .8, 2.9, [(.12, 0), (.1, .25), (.16, .4), (.1, .55), (.02, .75)], '#c9973f', 12)
    [B.obstacle(.2 + .8 * math.cos(t), .8 + .8 * math.sin(t), 1.0) for t in np.linspace(0, 6.28, 7)]
    arbre(B, -7.9, 1.7, 4.9, 1.75); arbre(B, 13.2, 1.6, 5.1, 1.8, ('#8fae45', '#a9bf52', '#6f9440', '#d0b84a'))
    for x, y in ((-5.4, 3.6), (6.4, 3.4), (-14.6, .6), (15.2, .5)): reverbere(B, x, y)
    B.glb('phonebox', 4.35, 5.35, 0.1, 2.35, 0); B.obstacle(4.35, 5.3, .75); B.repere('cabine', 4.35, 4.2); boite_lettres(B, 11.2, 4.7)
    B.glb('bicycle', -4.4, 5.3, .1, .98, .15); B.obstacle(-4.4, 5.3, .7); banc(B, -7.9, .3); banc(B, 13.2, .2)
    etal(B, -15.8, -2.6, .55, '#2f6f86', '#fbf3e4')
    etal(B, 16.6, -2.4, -.55, '#b5322c', '#fbf3e4', 2.0)
    for x, y, h in ((-13.6, -2.0, .7), (-13.0, -2.4, .7), (-13.35, -1.6, .7)): B.tour('bois', x, y, 0, [(.24, 0), (.3, h * .5), (.24, h)], '#8a5a34', 16); [B.tour('metal', x, y, h * q, [(.29, 0), (.29, .05)], '#3a3d3f', 16) for q in (.25, .68)]; B.obstacle(x, y, .4)
    B.glb('cat', -7.4, .35, .46, .55, .3)
    table_cafe(B, 7.6, 4.1, '#fbf3e4'); table_cafe(B, 9.6, 3.6, '#fbf3e4', '#b5322c'); ardoise_menu(B, 6.1, 5.2, -.1, 'Soup')
    ardoise_menu(B, -8.7, 5.4, .1, 'Bread')
    for x, y in ((2.2, 6.0), (2.75, 5.85), (3.2, 6.0), (-13.4, 3.7), (-3.1, 6.35), (17.6, 1.9)): pot(B, x, y, .24, .36, rnd.choice((('#e0567a', '#ffffff'), ('#f6d860', '#e9743a'), ('#b48ad0', '#f2b8c6'))))
    for x, y in ((2.3, 5.35), (2.85, 5.2)): B.tour('metal', x, y, .1, [(.12, 0), (.17, .34)], '#9aa6a8', 12); B.feuilles(x, y, .62, .24, ('#5c8c45', '#7bab57'), 90, .07, fleurs=('#e0567a', '#f6d860', '#ffffff'), nf=90); B.obstacle(x, y, .3)
    fanions(B, (-12, 5.6, 6.6), (-5.4, 3.6, 3.5), ('#c8372f', '#f4e9cf', '#33508c', '#e3a72f'), .5, 12); fanions(B, (-5.4, 3.6, 3.5), (.2, .8, 3.4), ('#c8372f', '#f4e9cf', '#33508c', '#e3a72f'), .5, 13)
    fanions(B, (.2, .8, 3.4), (6.4, 3.4, 3.5), ('#c8372f', '#f4e9cf', '#33508c', '#e3a72f'), .5, 13); fanions(B, (6.4, 3.4, 3.5), (12.6, 5.7, 6.6), ('#c8372f', '#f4e9cf', '#33508c', '#e3a72f'), .5, 12)
    # premier plan : un muret fleuri qui ferme la composition
    for s in (-1, 1):
        x = 24.0
        while x > 11.5: l = rnd.uniform(.5, .8); [B.box('pierre', s * (x - l / 2), -8.6, k * .26, l - .015, .42, .25, nuance('#b7a78c', .13), .03) for k in range(3)]; x -= l
        B.box('pierre', s * 17.75, -8.6, .78, 12.6, .56, .1, '#cfc2a8', .03)
        for k in range(20): B.feuilles(s * (12 + k * .62), -9.5, .75 + rnd.uniform(0, .3), rnd.uniform(.45, .7), ('#5c8c45', '#7bab57', '#4a7638', '#93b85f'), 300, .1, fleurs=(rnd.choice(('#e0567a', '#f6d860', '#ffffff', '#b48ad0', '#e9743a')),), nf=70)
    arriere(B); chateau(B)
INFOS = dict(cle='edimbourg', jour=dict(az=-150, el=36, force=4.6, sol='#ffdfae', ciel=('#bfe0ee', '#f7ead2'), amb='#a9c8e8', brume='#dfe6e2'), soir=dict(ciel=('#28406f', '#e89a78'), brume='#6b6f98'), marche=[[-19, 18.5], [-7.6, 5.9]])
