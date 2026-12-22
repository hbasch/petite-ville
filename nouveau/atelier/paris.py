"""Paris, Montmartre : façades crème, toits de zinc, grand escalier, Sacré-Cœur au-dessus."""
from kit import *
G = [(-24.5, -1.6), (-16.5, 5.4), (-7.6, 7.4), (.6, 7.6)]; D = [(6.4, 7.6), (13.4, 6.6), (24.5, -.6)]
def immeuble(B, a, b, etages, c, bout, nb, h0=3.35, fh=2.65, volet='#8fa6ac', fleurs=(), chem=(1, 1), balcons=True, lierre=None):
    M, w = place(*a, *b); B.pousse(M); w -= .06; tr = [(-w / 2 + w * (k + .5) / nb - .48, -w / 2 + w * (k + .5) / nb + .48, h0 + .5 + e * fh, h0 + .5 + e * fh + 1.9) for e in range(etages) for k in range(nb)]; haut = h0 + etages * fh + .25
    mur(B, w, h0, haut, tr, 'crepi', c); B.box('mat', 0, 3.6, 0, w, 6.4, haut, c, .03); devanture(B, w, h0, **bout); cl = melange(c, '#ffffff', .4)
    for i, (x0, x1, z0, z1) in enumerate(tr): fen_volets(B, (x0 + x1) / 2, z0, .96, 1.9, volet, balcon=balcons or i < nb, fleurs=((('#e0567a', '#ff8fa8'), ('#e9432f', '#ff7a5a'))[i % 2]) if i in fleurs else None)
    for e in range(1, etages): B.box('mat', 0, -.03, h0 + e * fh + .12, w, .12, .12, cl, .02)
    B.box('mat', 0, -.1, haut - .05, w + .12, .5, .2, cl, .04); [B.box('mat', -w / 2 + .15 + k * (w - .3) / int(w / .3), -.2, haut - .17, .1, .25, .14, cl, .01) for k in range(int(w / .3) + 1)]
    pan(B, w, .95, 2.0, haut + .13, 'zinc', '#8593a0', .0); B.box('zinc', 0, 1.0, haut + 2.1, w + .06, .16, .1, '#9aa7b2', .03); B.pousse(Matrix.Translation((0, 1.1, haut + 2.16)) @ Matrix.Rotation(.2, 4, 'X')); B.box('zinc', 0, 2, 0, w, 4, .05, '#94a1ad', 0); B.tire()
    for k in range(nb): lucarne(B, -w / 2 + w * (k + .5) / nb, .2, haut + .2, .95, 1.35, '#dfe3e4', '#7f8d99', 1.0)
    for s, n in zip((-1, 1), chem):
        if n: cheminee(B, s * (w / 2 - .45), 2.0, haut + 1.7, .8, 1.5, 4, '#b0603f', 'brique'); p = B.m[-1] @ Vector((s * (w / 2 - .45), 2.0, haut + 3.7)); B.fumees.append([round(q, 2) for q in p])
    if lierre:
        for k in range(26): z = h0 + rnd.uniform(-.2, haut - h0 - .3) ; B.feuilles(lierre * (w / 2 - .15 - rnd.uniform(0, .9) * (1 - (z - h0) / haut)), -.12, z, .38, ('#4f7d3a', '#6a9a48', '#3f6b33', '#86b35a'), 170, .1, fleurs=('#a884d8', '#c5a6ea', '#8f6cc4'), nf=80, e=(1, .45, 1))
    B.tire()
def sacre_coeur(B):
    n = 70; m = 20; V = []
    for j in range(m):
        for i in range(n): x = -24 + 52 * i / (n - 1); t = j / (m - 1); V.append((x, 24 + 16 * t, -7 + 9.5 * math.exp(-((x - 3.5) / 13) ** 4) * min(1, t * 1.8) + 2 * t + .3 * math.sin(x * 2 + t * 9)))
    B.add('terre', V, np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]), '#7d9a52', True)
    for k in range(150): x = rnd.uniform(-20, 26) if k > 40 else rnd.uniform(-3, 10); B.feuilles(x, 25 + rnd.uniform(0, 7), -4.5 + rnd.uniform(0, 5.0) * math.exp(-((x - 3.5) / 15) ** 4), rnd.uniform(.8, 1.6), ('#6f8f45', '#87a552', '#577a3b', '#9cb560'), 420, .15)
    c = '#e6dfd0'; y = 35; z = .7; x0 = 3.5; om = '#c9c6c2'
    B.box('mat', x0, y, z - 2, 11.5, 5, 5.6, c, .06); B.box('mat', x0, y - 2.6, z - 2, 6.4, 1, 4.6, c, .05)
    for k in range(3): B.prisme('mat', [(x0 - 2.1 + k * 2.1 - .72, z - .6), (x0 - 2.1 + k * 2.1 + .72, z - .6)] + [(x0 - 2.1 + k * 2.1 + .72 * math.cos(t), z + 1.0 + .72 * math.sin(t)) for t in np.linspace(0, math.pi, 12)], y - 3.14, y - 3.1, '#8d8f96')
    B.prisme('mat', [(x0 - 1.6, z + 2.6), (x0 + 1.6, z + 2.6), (x0, z + 4.3)], y - 3, y - 2, c)
    def dome(x, r, zb, ht, yy=y):
        B.tour('mat', x, yy, zb, [(r * 1.08, 0), (r * 1.08, .18), (r * .95, .2), (r * .95, ht), (r * 1.12, ht + .03), (r * 1.12, ht + .2)], c, 28, False)
        for k in range(12): a = k * math.pi / 6; B.box('mat', x + r * .95 * math.cos(a), yy + r * .95 * math.sin(a), zb + ht * .2, r * .22, .06, ht * .65, '#8b909c', 0, R=Matrix.Rotation(a + math.pi / 2, 3, 'Z'))
        B.tour('mat', x, yy, zb + ht + .2, [(r * 1.02 * math.cos(t) ** .8 if t < 1.5 else .06, r * 1.75 * math.sin(t)) for t in np.linspace(0, 1.52, 16)] + [(.05, r * 1.75)], c, 28); q = zb + ht + .2 + r * 1.72; B.tour('mat', x, yy, q, [(r * .2, 0), (r * .18, r * .42), (r * .24, r * .45), (r * .02, r * .85)], c, 12)
        for k in range(16): a = k * math.pi / 8; B.tube('mat', [(x + r * 1.03 * math.cos(t) ** .8 * math.cos(a), yy + r * 1.03 * math.cos(t) ** .8 * math.sin(a), zb + ht + .2 + r * 1.75 * math.sin(t)) for t in np.linspace(0, 1.45, 9)], .035, om, 4)
    dome(x0, 2.1, z + 3.4, 1.9, y + .8); [dome(x0 + s * 3.9, 1.05, z + 3.4, .95, y - .5) for s in (-1, 1)]; [dome(x0 + s * 3.1, .8, z + 3.4, .7, y + 3) for s in (-1, 1)]
    B.box('mat', x0 + 8.6, y + 2, z - 2, 2.0, 2.0, 8.2, c, .05); [B.box('mat', x0 + 8.6 + q, y + .97, z + 3.6, .4, .06, 1.8, '#8b909c', 0) for q in (-.45, .45)]; B.tour('mat', x0 + 8.6, y + 2, z + 6.2, [(1.15, 0), (1.1, .2), (.8, 1.2), (.2, 1.9), (.05, 2.4)], c, 20)
def arriere(B):
    for r in range(2):
        x = -30 + r
        while x < 31:
            w = rnd.uniform(3, 4.8); xm = x + w / 2; y = 15 + r * 4; h = 3.4 + r + rnd.uniform(-.5, .8) + 3.6 * min(1, max(0, (abs(xm - 3.5) - 9) / 9)); c = nuance(rnd.choice(('#eadfc8', '#e2d3b8', '#f0e6d2', '#d9cbb4')), .04)
            if abs(xm - 3.5) < 5: x += w; continue
            B.box('crepi', xm, y + 1.5, 0, w - .05, 3, h, c, .03); B.pousse(Matrix.Translation((xm, y, 0))); pan(B, w, .8, 1.4, h, 'zinc', nuance('#8b98a4', .06), 0); B.box('zinc', 0, 2, h + 1.4, w, 2.6, .06, '#97a4af', 0); B.tire()
            for k in range(int(w / 1.05)): px = x + w * (k + .5) / int(w / 1.05); [(B.box('vitre_allumee' if rnd.random() < .3 else 'vitre', px, y - .01, h - 1.8 - q * 2, .5, .05, 1.3, '#ffc774' if rnd.random() < .4 else '#39464f', 0), [B.box('peinture', px + s * .4, y - .03, h - 1.8 - q * 2, .24, .04, 1.3, '#93a7ac', 0) for s in (-1, 1)]) for q in range(2)]
            cheminee(B, x + .3, y + 1.6, h + .9, .8, 1.3, 4, '#b0603f', 'brique'); x += w
def construire(B):
    B.fumees = []; ab, lob, lim = 'AbrilFatface-Regular.ttf', 'Lobster-Regular.ttf', 'Limelight-Regular.ttf'
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    immeuble(B, *e(G, 0, 0, .5), 2, '#eadcc0', dict(col='#6b7f4a', nom='Fleurs', etal='fleurs', police=lob, banne=('#6b7f4a', '#fbf6ea')), 2, chem=(0, 1), fleurs=(1,))
    immeuble(B, *e(G, 0, .5, 1), 3, '#f1e6d0', dict(col='#1f4f52', nom='LIBRAIRIE', etal='livres', police=lim), 2, volet='#7f9aa0', fleurs=(0, 3))
    immeuble(B, *e(G, 1, 0, .5), 2, '#e6d2b0', dict(col='#d9962b', nom='FROMAGERIE', etal='pain', police=ab, or_='#fff6e2'), 2, volet='#f3efe6', fleurs=(1, 2), chem=(1, 0))
    immeuble(B, *e(G, 1, .5, 1), 1, '#f4ead6', dict(col='#2c4f86', nom='Boulangerie Tom', etal='pain', police=lob, banne=('#2c4f86', '#fbf6ea')), 2, volet='#8fb0c4', fleurs=(0, 1), chem=(0, 1))
    immeuble(B, *e(G, 2, 0, 1), 1, '#eddcbf', dict(col='#a8241f', nom='CAFÉ DES ARTISTES', etal='divers', police=lim, banne=('#a8241f', '#a8241f'), cote=-1), 4, volet='#a9b8a0', fleurs=(0, 2), lierre=1)
    immeuble(B, *e(D, 0, 0, 1), 1, '#f0dfc6', dict(col='#3b3f46', nom='GALERIE', etal='divers', police=lim), 3, volet='#c08a78', fleurs=(0, 1, 2), lierre=-1)
    immeuble(B, *e(D, 1, 0, .36), 2, '#e8d8ba', dict(col='#2f7a5c', nom='PHARMACIE', etal='pharmacie', police=ab), 2, fleurs=(1,), chem=(1, 0))
    immeuble(B, *e(D, 1, .36, .7), 2, '#f3e9d8', dict(col='#c9607a', nom='Pâtisserie', etal='pain', police=lob, banne=('#f7d9df', '#c9607a'), cote=-1), 2, volet='#d9c7b0', fleurs=(0, 2))
    immeuble(B, *e(D, 1, .7, 1), 3, '#e9dabe', dict(col='#2b3f6a', nom='LA POSTE', etal='livres', police=ab, cote=-1), 2, chem=(1, 1))
    for k in range(20): B.box('pierre', 3.5, 7.9 + k * .4, -.1, 5.7, .42, .1 + (k + 1) * .16, nuance('#cbbfa8', .07), .02)
    for q in (1.0, 3.5, 6.0): B.tube('metal', [(q, 7.8, .95), (q, 15.8, 4.1)], .03, '#24302c'); [B.tube('metal', [(q, 7.9 + k * 1.3, k * .52), (q, 7.9 + k * 1.3, .98 + k * .51)], .022, '#24302c') for k in range(7)]
    B.pousse(Matrix.Translation((0, 0, 0))); reverbere(B, 2.2, 7.5, 3.2, '#24302c'); reverbere(B, 4.8, 7.5, 3.2, '#24302c'); B.tire()
    trottoir(B, G, 1.7, '#cdc4b4', '#a8a49c'); trottoir(B, D, 1.7, '#cdc4b4', '#a8a49c'); paves(B, -26, 26, -14, 8, ('#8f8b88', '#a09a92', '#7f7f82', '#aaa196'), .24, .2, arcs=True)
    # fontaine Wallace
    v = '#1f5a48'; fx, fy = -3.2, .6; B.tour('pierre', fx, fy, 0, [(.85, 0), (.85, .16), (.6, .17), (.6, .3)], '#cbbfa8', 8, False); B.tour('peinture', fx, fy, .3, [(.42, 0), (.42, .15), (.3, .25), (.33, .75), (.45, .85), (.45, .95), (.3, .96)], v, 8, False)
    for k in range(4): a = math.pi / 4 + k * math.pi / 2; B.tour('peinture', fx + .3 * math.cos(a), fy + .3 * math.sin(a), 1.25, [(.07, 0), (.11, .3), (.07, .55), (.1, .75), (.09, .9), (.03, 1.02)], v, 10)
    B.tour('peinture', fx, fy, 2.25, [(.46, 0), (.5, .08), (.44, .16), (.36, .4), (.2, .62), (.08, .7), (.1, .85), (.02, 1.05)], v, 20); B.obstacle(fx, fy, .95)
    # colonne Morris
    mx, my = 9.0, 1.2; B.tour('peinture', mx, my, 0, [(.72, 0), (.72, .3), (.62, .34), (.62, 2.6), (.74, 2.64), (.8, 2.8)], v, 28); B.tour('peinture', mx, my, 2.8, [(.95, 0), (.92, .1), (.6, .35), (.3, .8), (.1, 1.0), (.12, 1.15), (.02, 1.4)], v, 28); B.obstacle(mx, my, .85); B.obstacle(mx, my - .3, .7)
    for k, (c1, t) in enumerate((('#e9c46a', 'BAL'), ('#c8453a', 'CHAT'), ('#f3ead8', 'JAZZ'), ('#5f9aa8', 'OPÉRA'))):
        a = -math.pi / 2 + (k - 1.5) * .85; B.pousse(Matrix.Translation((mx, my, 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z')); q = [(.64 * math.sin(u), -.64 * math.cos(u)) for u in np.linspace(-.38, .38, 7)]
        B.add('mat', [(x, y, z) for z in (.6, 2.4) for x, y in q], [[i, i + 1, i + 8, i + 7] for i in range(6)], c1); B.texte('mat', t, lim, 0, -.655, 2.0, .22, '#2a2420', .42, .004); B.boule('mat', 0, -.64, 1.3, .2, ('#7a2f4a', '#2a2420', '#d9864a', '#fbf3e0')[k], (1, .15, 1.4)); B.tire()
    vert = ('#6f9a3e', '#8bb34d', '#577f34', '#a4c25c'); arbre(B, -12.3, 1.3, 5.2, 1.85, vert); arbre(B, 14.6, 1.2, 4.9, 1.7, ('#f3b6c8', '#f9d3dc', '#ec9ab4', '#ffffff'), n=1800)
    reverbere(B, -9.4, 2.2, 3.3, '#24302c'); reverbere(B, -6.6, 3.0, 3.3, '#24302c'); reverbere(B, 11.8, 3.0, 3.3, '#24302c')
    for x, y, c in ((-6.0, 4.6, '#b5322c'), (-4.0, 4.7, '#2c6f5a'), (-1.9, 4.8, '#b5322c'), (0.2, 4.8, '#2c6f5a'), (-1.0, 3.3, '#b5322c')): table_cafe(B, x, y, '#fbf6ea', c)
    B.glb('bicycle', 8.2, 5.3, .1, .98, -.1); B.obstacle(8.2, 5.3, .7); banc(B, -12.3, -.1, 0, '#3f6b4a'); banc(B, 14.6, -.2, 0, '#3f6b4a'); etal(B, -16.4, -2.6, .55, '#6b7f4a', '#fbf6ea'); etal(B, 18.4, -3.0, -.6, '#c9607a', '#fbf6ea', 2.0); ardoise_menu(B, -8.4, 5.0, .1, 'Menu'); ardoise_menu(B, 2.0, 5.6, -.1, 'Crêpes')
    # chevalet de peintre
    ex, ey = 4.6, 1.4; [B.tube('bois', [(ex + a, ey + b, 0), (ex, ey + .05, 1.6)], .022, '#a5784a') for a, b in ((-.38, -.1), (.38, -.1), (0, .5))]; B.pousse(Matrix.Translation((ex, ey - .06, .75)) @ Matrix.Rotation(-.12, 4, 'X')); B.box('mat', 0, 0, 0, .95, .04, .7, '#fbf6ea', .01); B.add('mat', [(-.44, -.025, .04), (.44, -.025, .04), (.44, -.025, .32), (-.44, -.025, .25)], [[0, 1, 2, 3]], '#8fae5a'); B.add('mat', [(-.44, -.026, .25), (.44, -.026, .32), (.44, -.026, .66), (-.44, -.026, .66)], [[0, 1, 2, 3]], '#a9cfe2'); B.boule('mat', .05, -.02, .36, .11, '#ffffff', (1, .1, 1.4)); [B.boule('mat', .05 + s * .17, -.02, .32, .06, '#ffffff', (1, .1, 1.3)) for s in (-1, 1)]; B.tire(); B.obstacle(ex, ey, .55)
    for x, y in ((7.2, 6.3), (12.9, 5.2), (-15.4, 3.7), (-7.3, 6.2), (.4, 6.2), (6.7, 6.4), (17.2, 2.5)): pot(B, x, y, .26, .42, rnd.choice((('#e0567a', '#ffffff'), ('#e9432f', '#ff7a5a'), ('#a884d8', '#ffffff'))), rnd.choice(('#b8623c', '#5a7f86', '#d8cdb8')))
    g = ('#fff3cf', '#ffe2a0'); fanions(B, (-6.6, 3.0, 3.7), (2.2, 7.5, 3.6), ('#2c4f86', '#fbf6ea', '#c8372f'), .5, 18); fanions(B, (4.8, 7.5, 3.6), (11.8, 3.0, 3.7), ('#2c4f86', '#fbf6ea', '#c8372f'), .5, 16)
    for s in (-1, 1):
        for k in range(3): B.box('pierre', s * 18, -8.6, k * .26, 12.8, .42, .25, nuance('#d5c9b2', .06), .03)
        for k in range(20): B.feuilles(s * (12 + k * .62), -9.5, .75 + rnd.uniform(0, .3), rnd.uniform(.45, .7), ('#5c8c45', '#7bab57', '#4a7638', '#93b85f'), 300, .1, fleurs=(rnd.choice(('#a884d8', '#ffffff', '#e0567a', '#c5a6ea')),), nf=90)
    arriere(B); sacre_coeur(B)
INFOS = dict(cle='paris', jour=dict(az=-145, el=40, force=4.4, sol='#ffe8c4', ciel=('#a9d2ea', '#f6ecd9'), amb='#b4cfe8', brume='#e6e8e6'), soir=dict(ciel=('#2c4274', '#eaa088'), brume='#75709c'), marche=[[-19, 18.5], [-7.6, 5.9]])
