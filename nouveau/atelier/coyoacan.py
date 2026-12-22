"""Coyoacán (Mexico) : maisons basses de couleur, kiosque, jacarandas, papel picado, l'église au fond."""
from kit import *
G = [(-24.5, -1.6), (-16, 5.6), (-5.2, 7.4)]; D = [(5.2, 7.4), (16, 5.6), (24.5, -1.6)]
def maison(B, a, b, c, bout, nb=0, haut=4.6, etage=False, bas='#8c3b2a', bougain=None, fleurs=True, tuiles=False, pw=None):
    M, w = place(*a, *b); B.pousse(M); w -= .05; h0 = 3.35; H = haut + (2.7 if etage else 0); n = max(1, round(w / 2)); tr = [(-w / 2 + w * (k + .5) / n - .5, -w / 2 + w * (k + .5) / n + .5, 4.25, 6.05) for k in range(n)] if etage else []; bl = '#f7efe0'
    mur(B, w, h0, H, tr, 'crepi', c); B.box('crepi', 0, 3.6, 0, w, 6.4, H - .2, c, .03); devanture(B, w, h0, **bout)
    for i, (x0, x1, z0, z1) in enumerate(tr): fen_grille(B, (x0 + x1) / 2, z0, 1.0, 1.8, fleurs=('#e9432f', '#ff8fb0') if fleurs and i % 2 == 0 else None)
    B.box('crepi', 0, -.08, H, w + .06, .44, .16, bl, .03); B.box('crepi', 0, .02, H + .16, w, .3, .5, c, .02); B.box('crepi', 0, -.02, H + .66, w + .04, .42, .12, bl, .03)
    for k in range(int(w / .55)): px = -w / 2 + w * (k + .5) / int(w / .55); B.box('peinture', px, -.14, H - .3, .3, .03, .22, ('#2f6fb0', '#f3c23c', '#f7efe0')[k % 3], .008); 
    for s in (-1, 1): B.box('crepi', s * (w / 2 - .1), -.05, h0, .2, .16, H - h0, bl, .02)
    if tuiles: pan(B, w, .8, .42, H - .75, 'tuile', '#b9583a', -.85)
    for k in range(3): pot(B, -w / 2 + w * (k + .5) / 3, .7, .22, .3, (rnd.choice(('#e9432f', '#ff5fa2', '#f3c23c')),)) if False else None
    B.pousse(Matrix.Translation((0, 0, H + .1)))
    for k in range(int(w / 1.5)): px = -w / 2 + .7 + k * 1.5; B.tour('mat', px, .75, 0, [(.2, 0), (.26, .55), (.22, .55)], '#b8623c', 12); [B.tour('feuille', px + q, .75, .5, [(.1, 0), (.12, .4), (.1, h), (.02, h + .08)], '#4f8a4a', 9) for q, h in ((0, 1.1), (.18, .65))] if k % 2 else B.feuilles(px, .75, .9, .42, ('#4f7d3a', '#6a9a48'), 200, .1, fleurs=('#ff5fa2', '#e9432f'), nf=130)
    B.tire()
    if bougain:
        for k in range(44): t = rnd.random(); B.feuilles(bougain * (w / 2 - .2 - (1 - t) * rnd.uniform(0, .5) - t * rnd.uniform(0, 2.2)), -.2 - .15 * t, .4 + t * (H + .2), .4, ('#4f7d3a', '#6a9a48'), 90, .1, fleurs=('#e0368f', '#ff5fa8', '#c42a86', '#ff86bd'), nf=230, e=(1, .5, 1))
    B.tire()
def eglise(B):
    y = 24; z = -3; c = '#e9c79a'; p = '#c9a27c'; bl = '#f3e6cd'; B.box('crepi', 0, y + 4, z, 9.4, 8, 10.2, c, .05); B.box('pierre', 0, y - .3, z, 5.6, .7, 11.4, p, .05)
    B.prisme('pierre', [(-2.8, z + 11.4), (2.8, z + 11.4)] + [(2.8 * math.cos(t) * (1 - .25 * math.sin(2 * t) ** 2), z + 11.4 + 1.9 * math.sin(t)) for t in np.linspace(.15, math.pi - .15, 15)], y - .6, y + .1, p)
    for s in (-1, 1): [B.tour('pierre', s * q, y - .75, z + 4, [(.2, 0), (.17, .3), (.17, 3.6), (.26, 3.8)], bl, 12) for q in (1.5, 2.3)]
    for q in (7.9, 11.3): B.box('pierre', 0, y - .5, z + q, 6.0, .9, .24, bl, .04)
    B.prisme('bois', [(-1, z + 3), (1, z + 3)] + [(math.cos(t), z + 6 + math.sin(t)) for t in np.linspace(0, math.pi, 14)], y - .72, y - .6, '#6d4527'); B.prisme('vitre_allumee', [(math.cos(t) * .75, z + 9.7 + .75 * math.sin(t)) for t in np.linspace(0, 6.1, 20)], y - .72, y - .66, '#e8b060')
    B.box('mat', 0, y - .5, z + 13.3, .1, .1, 1.1, '#4a3a2c', .01); B.box('mat', 0, y - .5, z + 13.95, .55, .1, .1, '#4a3a2c', .01)
    def clocher(x, hh):
        B.box('crepi', x, y + .8, z, 2.9, 2.9, hh, c, .05); B.box('pierre', x, y + .8, z + hh, 3.2, 3.2, .25, bl, .04)
        for s in (-1, 1): [B.box('pierre', x + s * 1.1, y + .8 + q * 1.1, z + hh + .25, .5, .5, 2.2, p, .04) for q in (-1, 1)]
        B.tour('metal', x, y + .8, z + hh + .9, [(.5, 0), (.42, .15), (.32, .7), (.1, .95)], '#b98a3a', 18); B.box('pierre', x, y + .8, z + hh + 2.45, 3.0, 3.0, .25, bl, .04); B.tour('peinture', x, y + .8, z + hh + 2.7, [(1.3, 0), (1.25, .5), (.95, 1.1), (.4, 1.5), (.3, 1.6), (.3, 2.1), (.02, 2.6)], '#d98f2f', 24)
        B.box('crepi', x, y - .7, z + hh - 2.5, .7, .1, 1.2, '#5a4636', .02)
    clocher(-5.6, 11.4); B.box('crepi', 5.6, y + .8, z, 2.6, 2.6, 10.0, c, .05); B.box('pierre', 5.6, y + .8, z + 10, 2.9, 2.9, .22, bl, .04)
    B.tour('peinture', 0, y + 5.5, z + 11, [(2.7, 0), (2.7, .9), (2.5, 1.0), (2.3, 1.9), (1.6, 2.8), (.7, 3.3), (.4, 3.4), (.4, 4.0), (.02, 4.6)], '#e0a03a', 30)
def arriere(B):
    x = -31
    while x < 31:
        w = rnd.uniform(3.2, 5.2); xm = x + w / 2
        if abs(xm) > 8.5: h = 3.4 + rnd.uniform(-.4, 1.2) + 2.4 * min(1, max(0, (abs(xm) - 11) / 8)); c = nuance(rnd.choice(('#e0633f', '#f0b13a', '#3f86b8', '#e98aa0', '#7fae6a', '#f0e2c6')), .06); B.box('crepi', xm, 17.5, 0, w, 3, h, c, .03); B.box('crepi', xm, 16, h, w + .1, .3, .2, '#f7efe0', .02); [B.box('vitre', x + w * (k + .5) / 3, 15.98, h - 1.7, .6, .05, 1.0, '#39464f', 0) for k in range(3)]
        x += w
    for k in range(46): x = rnd.uniform(-30, 30); d = abs(x) > 8; B.feuilles(x, 21 + rnd.uniform(-2, 8) if d else 34, 3.6 + rnd.uniform(-1, 2.6), rnd.uniform(1.5, 2.6), rnd.choice((('#6f8f45', '#87a552', '#577a3b'), ('#5f8a4a', '#79a356', '#4b703a'), ('#9a7fd0', '#b79be6', '#8468bd'))), 1500, .15)
def construire(B):
    B.fumees = []; ab, lob, ry = 'AbrilFatface-Regular.ttf', 'Lobster-Regular.ttf', 'Rye-Regular.ttf'
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    maison(B, *e(G, 0, 0, .5), '#3f86b8', dict(col='#1f5a86', nom='LIBROS', etal='livres', police=ry, or_='#ffe9b0'), etage=True, bougain=1)
    maison(B, *e(G, 0, .5, 1), '#f0b13a', dict(col='#c23a2a', nom='Mercado', etal='divers', police=lob, or_='#ffe9b0', banne=('#c23a2a', '#f7efe0')), haut=5.0)
    maison(B, *e(G, 1, 0, .48), '#e98aa0', dict(col='#8f2f5a', nom='FARMACIA', etal='pharmacie', police=ab, or_='#ffe9b0'), etage=True)
    maison(B, *e(G, 1, .48, 1), '#e0633f', dict(col='#1f6f6a', nom='Fonda Lupita', etal='divers', police=lob, or_='#ffe9b0', banne=('#f3c23c', '#1f6f6a')), haut=4.8, tuiles=True, bougain=1)
    maison(B, *e(D, 0, 0, .5), '#4aa08c', dict(col='#e0902a', nom='Panadería Tom', etal='pain', police=lob, or_='#fff6e2', banne=('#e0902a', '#f7efe0')), haut=4.8, tuiles=True, bougain=-1)
    maison(B, *e(D, 0, .5, 1), '#f3d9a8', dict(col='#b8327a', nom='FLORES', etal='fleurs', police=ry, or_='#ffe9b0', cote=-1), etage=True)
    maison(B, *e(D, 1, 0, .5), '#d9483a', dict(col='#27508f', nom='CORREOS', etal='livres', police=ab, or_='#ffe9b0'), haut=5.0)
    maison(B, *e(D, 1, .5, 1), '#8a6ab8', dict(col='#e9b53a', nom='Artesanías', etal='divers', police=lob, or_='#5a2a1f', cote=-1), etage=True, bougain=-1)
    trottoir(B, G, 1.6, '#d9a184', '#c9b49a'); trottoir(B, D, 1.6, '#d9a184', '#c9b49a'); paves(B, -26, 26, -14, 24, ('#c79a80', '#b98a74', '#d3aa8c', '#b5917f', '#cfa38e'), .46, .3, dedans=lambda x, y: ((x) ** 2 + (y - .6) ** 2 > 19.1) and (y < 8.2 or abs(x) < 6))
    for k in range(9):
        q = .7 + k * .44; m = max(6, int(2 * math.pi * q / .6))
        for i in range(m): a = (i + k * .5) * 2 * math.pi / m; B.box('pave', q * math.cos(a), .6 + q * math.sin(a), -.12, .42, 2 * math.pi * q / m - .02, .13, nuance(('#e9d3b0', '#2f6fb0', '#e9d3b0')[(i + k) % 3] if k in (6, 7) else '#e3c8a4', .1), .02, R=Matrix.Rotation(a, 3, 'Z'))
    # le kiosque
    f = '#1f5f52'; B.tour('pierre', 0, .6, 0, [(1.95, 0), (1.95, .5), (2.05, .52), (2.05, .62), (0, .62)], '#d8b48c', 8, False)
    for k in range(3): B.box('pierre', 0, -1.35 - .28 * k, 0, 1.3, .3, .5 - .16 * k, '#d8b48c', .02)
    P = [(1.75 * math.cos(math.pi / 8 + k * math.pi / 4), .6 + 1.75 * math.sin(math.pi / 8 + k * math.pi / 4)) for k in range(8)]
    for k, (x, y) in enumerate(P):
        B.tour('metal', x, y, .62, [(.09, 0), (.05, .15), (.045, 1.9), (.1, 2.1)], f, 10); x2, y2 = P[(k + 1) % 8]
        if k != 5: [B.tube('metal', [(x, y, .62 + q), (x2, y2, .62 + q)], .02, f, 5) for q in (.15, .7)]; [B.tube('metal', [(x + (x2 - x) * u, y + (y2 - y) * u, .77), (x + (x2 - x) * u, y + (y2 - y) * u, 1.32)], .011, f, 4) for u in np.linspace(.1, .9, 9)]
        B.tube('metal', [(x + (x2 - x) * u, y + (y2 - y) * u, 2.72 - .22 * math.sin(math.pi * u) * -1 - .1) for u in np.linspace(0, 1, 9)], .03, f, 5)
    B.tour('peinture', 0, .6, 2.72, [(2.15, 0), (2.15, .12), (1.7, .4), (1.15, .85), (.55, 1.15), (.4, 1.2), (.4, 1.5), (.5, 1.52), (.2, 1.85), (.03, 2.3)], '#c8562f', 8, False); B.lampe(0, .6, 2.4, 60, '#ffb25e', .15); [B.obstacle(1.2 * math.cos(t), .6 + 1.2 * math.sin(t), 1.05) for t in np.linspace(0, 6.28, 9)]; B.obstacle(0, -1.5, .8)
    ja = ('#9a7fd0', '#b79be6', '#8468bd', '#cdb6f2'); arbre(B, -11.4, 1.2, 5.0, 2.0, ja, n=2000); arbre(B, 11.4, 1.4, 5.2, 2.1, ja, n=2000); banc(B, -11.4, -.3, 0, '#2f6b52'); banc(B, 11.4, -.1, 0, '#2f6b52'); g = np.random.default_rng(5)
    for cx in (-11.4, 11.4): m = 900; a = g.uniform(0, 6.28, m); q = 2.6 * g.uniform(0, 1, m) ** .6; X = np.stack([cx + q * np.cos(a), .9 + q * np.sin(a), np.full(m, .035)], 1); V = (X[:, None] + np.stack([[-.05, 0, 0], [0, -.03, 0], [.05, 0, .01], [0, .03, .01]])[None]).reshape(-1, 3); B.add('feuille', V, np.arange(m * 4).reshape(-1, 4), '#a98de0')
    for x, y in ((-8.0, .9), (-4.6, 4.3), (4.6, 4.3), (14.2, .2)): reverbere(B, x, y, 3.1, '#1f3a35')
    pc = ('#e0368f', '#f3c23c', '#2f8fc0', '#e9632f', '#6ab04a', '#8a5ac0'); fanions(B, (-12.5, 6.0, 5.4), (0, .6, 5.0), pc, .55, 20, True); fanions(B, (0, .6, 5.0), (12.5, 6.0, 5.4), pc, .55, 20, True); fanions(B, (-5.2, 7.2, 4.9), (5.2, 7.2, 4.9), pc, .6, 17, True)
    etal(B, -15.6, -2.8, .5, '#c23a2a', '#f3c23c'); etal(B, 16.0, -2.8, -.5, '#1f6f6a', '#f7efe0'); etal(B, -14.0, 2.8, .3, '#e0368f', '#f7efe0', 1.9)
    for x, y, c in ((-9.9, 4.6, '#c23a2a'), (7.2, 5.1, '#2f8fc0'), (9.3, 4.8, '#e0902a')): table_cafe(B, x, y, '#fff6e2', c)
    B.glb('bicycle', 13.0, 4.5, .1, .98, -.2); B.obstacle(13, 4.5, .7); ardoise_menu(B, 5.9, 5.2, -.1, 'Conchas'); ardoise_menu(B, -12.2, 4.4, .15, 'Tacos'); boite_lettres(B, 17.6, 2.3)
    for x, y in ((-5.6, 6.1), (5.6, 6.1), (-15.6, 3.6), (15.4, 3.8), (-19.4, .4), (11.2, 5.0), (2.6, 7.9), (-2.6, 7.9)): pot(B, x, y, .3, .5, rnd.choice((('#e9432f', '#ff8fb0'), ('#f3c23c', '#ff8a3a'), ('#ff5fa2', '#ffffff'))), rnd.choice(('#2f6fb0', '#c8562f', '#e0a03a')))
    for x, y in ((-3.9, 6.6), (3.9, 6.6)): B.tour('mat', x, y, 0, [(.32, 0), (.42, .6), (.34, .6)], '#2f6fb0', 14); [B.tour('feuille', x + q, y, .5, [(.13, 0), (.16, .5), (.14, h), (.03, h + .1)], '#4f8a4a', 10) for q, h in ((0, 1.7), (.27, 1.0), (-.26, .8))]; B.obstacle(x, y, .5)
    for s in (-1, 1):
        B.box('crepi', s * 18, -8.6, 0, 12.8, .5, .78, '#e98aa0' if s < 0 else '#f0b13a', .04); B.box('crepi', s * 18, -8.6, .78, 12.9, .62, .1, '#f7efe0', .03)
        for k in range(20): B.feuilles(s * (12 + k * .62), -9.5, .75 + rnd.uniform(0, .3), rnd.uniform(.45, .7), ('#5c8c45', '#7bab57', '#4a7638'), 220, .1, fleurs=(rnd.choice(('#e0368f', '#ff5fa8', '#f3c23c', '#ff8a3a')),), nf=170)
    arriere(B); eglise(B)
INFOS = dict(cle='coyoacan', jour=dict(az=-148, el=44, force=4.8, sol='#ffe2b0', ciel=('#7fc4e6', '#f9e8c6'), amb='#b0d0ea', brume='#f0e6d2'), soir=dict(ciel=('#3a3f7c', '#f08f6a'), brume='#8a6a92'), marche=[[-19, 18.5], [-7.6, 5.9]])
