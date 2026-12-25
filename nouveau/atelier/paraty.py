"""Paraty (Brésil) : maisons blanches aux portes et fenêtres de couleur, toits de tuiles rondes, grosses pierres au sol, l'église Santa Rita au bord de l'eau ; derrière, le quai, les barques, l'île et la montagne verte."""
from kit import *; from perouse import coppi
PRODUITS |= {'banane': ('long', '#e9b820', '#f8dc50', .024, .2, '#8a7a2a'), 'coco': ('rond', '#5f8a35', '#9dbb58', .085, (1, 1, 1.1), '#7a5a32'), 'maracuja': ('rond', '#5a2a4a', '#8a4a6a', .045, (1, 1, .96), '#5f9440'), 'caju': ('rond', '#d9402a', '#f6a03a', .046, (.9, .9, 1.25), '#5a4a38')}
PANIERS |= {'feira': ('mangue', 'verte', 'banane', 'citron', 'maracuja', 'banane', 'coco', 'caju'), 'frutaria': ('orange', 'banane', 'coco', 'avocat', 'caju', 'mangue', 'fraise', 'maracuja')}
G = [(-24.5, -1.6), (-16, 5.6), (-6.2, 7.5)]; D = [(6.2, 7.5), (16, 5.6), (24.5, -1.6)]; BR = '#fbf6ea'; PI = '#b9b2a4'; IL = (6.9, 25.0)
def cintre(l, z, f, n=9): return [(l * math.cos(t), z + f * math.sin(t)) for t in np.linspace(0, math.pi, n)]
def janela(B, x, z, w, h, c, balcon=False, fleurs=None):
    """fenêtre coloniale : encadrement de couleur cintré, deux battants à petits carreaux ; balcon de bois tourné"""
    f = .16; B.pousse(Matrix.Translation((x, 0, 0)))
    for s in (-1, 1): B.box('peinture', s * (w / 2 + .07), -.03, z - .02, .15, .16, h + .03, nuance(c, .03), .012)
    B.prisme('peinture', [(w / 2 + .145, z + h)] + cintre(w / 2 + .145, z + h, f + .13) + [(-w / 2 - .145, z + h)] , -.11, .05, nuance(c, .03)); B.box('peinture', 0, -.06, z - .12, w + .42, .24, .11, nuance(c, .03), .02); vitrage(B, 0, z, w, h, .12, .3)
    for s in (-1, 1): B.box('peinture', s * (w / 2 - .03), .05, z, .06, .07, h, BR, .006); B.box('peinture', s * .025, .05, z, .045, .06, h, BR, .005); B.box('peinture', s * w * .25, .06, z, .022, .04, h, BR, .003)
    for q in (0, h * .25, h * .5, h * .75, h - .05): B.box('peinture', 0, .055, z + q, w, .05, .032 if q else .06, BR, .004)
    if balcon:
        L = w + .75; B.box('bois', 0, -.34, z - .16, L, .62, .08, '#7a5232', .012); [B.prisme('bois', [(s * L * .4 - .04, z - .16), (s * L * .4 + .04, z - .16), (s * L * .4 + .04, z - .42), (s * L * .4 - .04, z - .3)][::-1], -.45, 0, '#6a452a') for s in (-1, 1)]
        for q in (.0, .82): B.box('peinture', 0, -.61, z - .06 + q, L, .06, .06, c, .01); [B.box('peinture', s * (L / 2 - .03), -.32, z - .06 + q, .05, .56, .05, c, .008) for s in (-1, 1)]
        n = int(L / .14); [B.tour('peinture', -L / 2 + (k + .5) * L / n, -.61, z, [(.018, 0), (.032, .2), (.016, .38), (.032, .56), (.018, .77)], melange(c, '#ffffff', .12), 6) for k in range(n)]
    if fleurs: jardiniere(B, 0, -.72 if balcon else -.22, z - (.02 if balcon else .1), w + .1, fleurs, '#8a5a34')
    B.tire()
def losanges(B, x, z0, z1, c):
    """le pilier d'angle et ses dessins de couleur, comme sur les maisons de Paraty"""
    B.box('crepi', x, -.03, z0, .36, .16, z1 - z0, '#f4ecda', .012); n = max(1, int((z1 - z0) / .62)); p = (z1 - z0) / n
    for k in range(n):
        z = z0 + (k + .5) * p
        if k % 2: B.prisme('peinture', [(x - .1, z), (x, z - .2), (x + .1, z), (x, z + .2)], -.13, -.1, c)
        else: [B.box('peinture', x, -.115, z + q, .2, .03, .06, c, 0) for q in (-.12, .06)]
def casa(B, a, b, etages, c, bout, murs=BR, fleurs=(), balcon=False, bougain=None, enseigne=None, lanterne=True):
    M, w = place(*a, *b); B.pousse(M); w -= .05; h0, fh = 3.35, 2.75; haut = h0 + etages * fh + .15; B.box('crepi', 0, 3.8, 0, w, 6.8, haut, '#d9cfbd', .03); devanture(B, w, h0, **bout); B.box('peinture', 0, -.03, h0, w + .04, .28, .13, nuance(c, .03), .02)
    n = max(2, round(w / 2.25)); ww, wh = .86, 1.58; xs = [(k + .5) * (w - .8) / n - (w - .8) / 2 for k in range(n)]; tr = [(x - ww / 2, x + ww / 2, h0 + .6 + e * fh, h0 + .6 + e * fh + wh) for e in range(etages) for x in xs]; mur(B, w, h0 + .13, haut, tr, 'crepi', murs, .16)
    for i, (x0, x1, z0, z1) in enumerate(tr): janela(B, (x0 + x1) / 2, z0, ww, wh, c, balcon and i < n, ('#e9432f', '#ff8fb0', '#ffffff') if i in fleurs else None)
    for s in (-1, 1): losanges(B, s * (w / 2 - .19), h0 + .15, haut - .3, c)
    for q, (d, h) in enumerate(((.2, .1), (.3, .1), (.42, .1))): B.box('crepi', 0, -d / 2 + .05, haut - .3 + q * .1, w + .04, d + .1, h, nuance('#fffaf0', .02), .02)
    B.box('peinture', 0, -.33, haut - .02, w + .08, .5, .05, c, .01); coppi(B, w + .1, 2.4, 1.05, haut + .08, -.66, '#b9683f'); B.box('mat', 0, 1.78, haut + 1.08, w + .1, .3, .16, '#9a5434', .06); B.pousse(Matrix.Translation((0, 1.86, haut + 1.1)) @ Matrix.Rotation(-.14, 4, 'X')); B.box('mat', 0, 2, 0, w + .1, 4, .05, '#9a5434', 0); B.tire()
    if lanterne: x = -w / 2 + .19; z = 2.75; B.tube('metal', [(x, -.2, z + .1), (x, -.42, z + .22), (x, -.5, z + .08)], .014, '#23262a', 6, doux=2); B.tour('metal', x, -.5, z - .02, [(.1, 0), (.02, .1)], '#23262a', 6, False); B.tour('lueur', x, -.5, z - .3, [(.05, 0), (.085, .27)], '#ffd08a', 6, False); B.lampe(x, -.55, z - .2, 22, '#ffb25e', .1)
    if bougain:
        for k in range(46): t = rnd.random(); B.feuilles(bougain * (w / 2 - .15 - (1 - t) * rnd.uniform(0, .4) - t * rnd.uniform(0, 2.3)), -.24 - .16 * t, .3 + t * (haut - .5), .38, ('#4f7d3a', '#6a9a48', '#86b35a'), 95, .1, fleurs=('#e0368f', '#ff5fa8', '#c42a86', '#ff86bd'), nf=210, e=(1, .5, 1))
    if enseigne:   # les lettres lumineuses sur le toit
        L = w * .92; B.box('peinture', 0, -.44, haut + .26, L, .06, 1.06, '#174c58', .02); B.box('metal', 0, -.5, haut + .28, L, .06, .05, '#2a2f33', .004); B.box('metal', 0, -.5, haut + 1.24, L, .06, .05, '#2a2f33', .004); [B.box('metal', s * L * .46, -.46, haut + .1, .06, .06, 1.2, '#2a2f33', .004) for s in (-1, 0, 1)]
        B.texte('lueur', enseigne, 'AbrilFatface-Regular.ttf', 0, -.6, haut + .76, .74, '#ffdf9a', L * .96, .05); B.lampe(0, -1.1, haut + .7, 40, '#ffa04a', .3)
    B.tire(); return M, w
def igreja(B, x, y):
    """Santa Rita : façade blanche bordée de pierre, fronton à volutes, une seule tour"""
    B.pousse(Matrix.Translation((x, y, 0))); w, h = 4.5, 6.6; g = '#a9a397'; B.box('mat', 0, 2.6, 0, w - .08, 5, h, '#dcd3c2', .02); po = '#2f6b4f'
    fen = [(-1.35, 3.5), (0, 3.5), (1.35, 3.5)]; tr = [(-.78, .78, 0, 2.7)] + [(a - .4, a + .4, z, z + 1.45) for a, z in fen]; mur(B, w, 0, h, tr, 'crepi', BR, .26)
    for s in (-1, 1): [B.box('pierre', s * (w / 2 - .17), -.06, .02 + k * .42, .42 if k % 2 else .34, .2, .41, nuance(g, .1), .015) for k in range(int(h / .42))]
    for z in (3.05, h - .1): B.box('pierre', 0, -.1, z, w + .16, .34, .17, nuance(g, .05), .025)
    B.box('bois', 0, .16, .1, 1.5, .08, 2.6, po, .01); [B.box('bois', s * .37, .1, .25 + k * .82, .54, .05, .66, melange(po, '#ffffff', .12), .02) for s in (-1, 1) for k in range(3)]; B.box('mat', 0, .1, .1, .03, .06, 2.55, '#1d3f30', 0)
    for s in (-1, 1): B.box('pierre', s * .9, -.05, 0, .26, .22, 2.7, nuance(g, .06), .02)
    B.prisme('pierre', [(1.1, 2.68)] + cintre(1.1, 2.68, .42, 13) + [(-1.1, 2.68)], -.16, .1, g); B.boule('pierre', 0, -.18, 2.92, .13, '#cfc8ba', (1, .5, 1.2))
    for a, z in fen:
        vitrage(B, a, z, .8, 1.45, .14, .3, False); [B.box('pierre', a + s * .47, -.05, z - .05, .15, .2, 1.52, nuance(g, .06), .015) for s in (-1, 1)]; B.prisme('pierre', [(a + p, q) for p, q in [(.56, z + 1.44)] + cintre(.56, z + 1.44, .26) + [(-.56, z + 1.44)]], -.13, .08, g); B.box('pierre', a, -.08, z - .15, 1.2, .28, .11, nuance(g, .05), .02)
        for q in (-.38, 0, .38): B.box('peinture', a + q, .07, z, .045, .06, 1.45, po, .004)
        for q in (0, .48, .96, 1.4): B.box('peinture', a, .07, z + q, .8, .06, .045, po, .004)
    # le fronton : deux volutes et une croix
    P = [(w / 2 + .05, h + .05), (w / 2 + .05, h + .28), (1.75, h + .42), (1.45, h + .85), (1.15, h + 1.3), (.72, h + 1.48), (.45, h + 1.85), (0, h + 2.05)]; P = P + [(-a, b) for a, b in P[::-1][1:]]; B.prisme('crepi', P, .02, .34, BR); B.tube('pierre', [(a, -.0, b) for a, b in P[1:-1]], .085, g, 8)
    B.tour('vitre', 0, 0, 0, [(0, 0), (.001, .001)], '#39464f', 4); B.pousse(Matrix.Translation((0, .0, h + .95)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('pierre', 0, 0, -.03, [(.42, 0), (.42, .08), (.3, .1), (.3, .04)], g, 22); B.tour('vitre_allumee', 0, 0, -.02, [(.3, 0), (.3, .02)], '#e8b060', 18); B.tire()
    B.box('pierre', 0, .1, h + 2.0, .12, .12, .85, g, .015); B.box('pierre', 0, .1, h + 2.42, .52, .12, .12, g, .015)
    coppi(B, w, 4.6, .3, h - .15, .4, '#a9603c')
    # la tour, à droite
    B.pousse(Matrix.Translation((w / 2 + .95, .1, 0))); t = 1.85; H = 8.4; B.box('mat', 0, t / 2 + .05, 0, t - .06, t - .1, H, '#dcd3c2', .02); mur(B, t, 0, H, [(-.24, .24, 3.7, 4.7), (-.4, .4, 6.4, 7.75)], 'crepi', BR, .2); B.box('mat', 0, .3, 6.4, .8, .05, 1.35, '#3a3f45', 0); B.box('vitre', 0, .12, 3.7, .48, .02, 1.0, '#39464f', 0); B.box('pierre', 0, -.06, 3.58, .75, .2, .1, g, .02)
    for s in (-1, 1): [B.box('pierre', s * (t / 2 - .13), -.05, .02 + k * .42, .32 if k % 2 else .25, .18, .41, nuance(g, .1), .015) for k in range(int(H / .42))]; B.pousse(Matrix.Translation((s * t / 2, t / 2, 0)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Z')); mur(B, t, 0, H, [], 'crepi', '#efe7d6', .08); B.tire()
    for z in (3.05, 6.0, H): B.box('pierre', 0, t / 2, z, t + .26, t + .26, .16, nuance(g, .05), .025)
    B.prisme('pierre', [(.52, 7.72)] + cintre(.52, 7.72, .34) + [(-.52, 7.72)], -.1, .1, g); B.tour('metal', 0, .1, 6.95, [(.27, 0), (.24, .06), (.18, .2), (.15, .38), (.05, .46)], '#9a7a3a', 16); B.box('bois', 0, .1, 7.42, .8, .07, .07, '#6d4527', .01)
    B.tour('crepi', 0, t / 2, H + .16, [(1.02, 0), (.98, .35), (.72, .85), (.36, 1.2), (.24, 1.5), (.06, 1.75)], BR, 8, False); B.tube('metal', [(0, t / 2, H + 1.8), (0, t / 2, H + 2.4)], .03, '#3a3d3f', 6); B.tube('metal', [(-.18, t / 2, H + 2.18), (.18, t / 2, H + 2.18)], .025, '#3a3d3f', 6); [B.tour('pierre', u * .84, t / 2 + v * .84, H + .16, [(.12, 0), (.07, .1), (.1, .22), (.01, .55)], g, 8) for u in (-1, 1) for v in (-1, 1)]; B.tire()
    for k in range(3): B.box('pierre', 0, -.55 + k * .22, k * .07 - .02, 3.0 - k * .3, .9, .09, nuance('#c6beb0', .05), .02)
    B.tire()
def coqueiro(B, x, y, h=5.2, penche=.7, r=1.75, n=13, obstacle=True, z=0.):
    """cocotier : tronc courbe annelé, palmes retombantes à folioles, noix vertes"""
    P = [(x + penche * (k / 8) ** 1.7, y - .1 * math.sin(k * .4), z + h * k / 8 - .03) for k in range(9)]; B.tube('bois', P, [.2, .145, .125, .115, .11, .105, .1, .098, .1], '#a08a6c', 9, doux=1); a, b = Vector(P[-2]), Vector(P[-1])
    for k in range(3, int(h / .2)): t = k * .2 / h; i = min(7, int(t * 8)); p = Vector(P[i]).lerp(Vector(P[i + 1]), t * 8 - i); B.tour('bois', p.x, p.y, p.z, [(.125 - .02 * t, 0), (.12 - .02 * t, .03)], nuance('#85705a', .1), 8, False)
    C = b + Vector((0, 0, .06)); g = np.random.default_rng(rnd.randrange(1 << 30)); V, F, K = [], [], []; vs = [np.array(lin(c)) for c in ('#5f8f35', '#7dab45', '#4a7a32', '#93b850')]
    for k in range(n):
        az = k * 2.399 + g.uniform(-.2, .2); el = [1.15, .8, .45, .1][k % 4] + g.uniform(-.1, .1); L = r * g.uniform(.88, 1.12); d = np.array([math.cos(az), math.sin(az), 0]); cot = np.array([-math.sin(az), math.cos(az), 0]); m = 15; Q = []
        for i in range(m + 1): t = i / m; Q.append(np.array(C) + d * L * (math.cos(el) * t + .12 * t * t) + np.array([0, 0, L * (math.sin(el) * t - .95 * t * t)]))
        B.tube('feuille', [tuple(q) for q in Q[::3]], .022, '#8a9a4a', 5, .006); c0 = vs[k % 4]
        for i in range(1, m + 1):
            t = i / m; f = L * .3 * math.sin(math.pi * min(1, .12 + t * .86)) ** .7; ax = Q[i] - Q[i - 1]; ax /= np.linalg.norm(ax)
            for s in (-1, 1): o = cot * s * .86 + ax * .55 + np.array([0, 0, -.42]); p = Q[i]; e = ax * .035; j = len(V); V += [p - e, p + o * f * .5 - e * 1.1 + [0, 0, .03], p + o * f, p + o * f * .5 + e * 1.1 + [0, 0, .03]]; F.append([j, j + 1, j + 2, j + 3]); q = c0 * g.uniform(.8, 1.2); K += [q * .75, q, np.minimum(q * 1.25, 1), q]
    B.add('feuille', np.array(V), F, np.clip(np.array(K), 0, 1)); [B.boule('peinture', C.x + .15 * math.cos(q), C.y + .15 * math.sin(q), C.z - .16, .105, nuance('#7fa23e' if q < 3 else '#c08a3a', .1), (.9, .9, 1.15)) for q in (.3, 1.6, 2.9, 4.0, 5.2)]
    if obstacle: B.obstacle(x, y, .35)
def barco(B, x, y, rot, L=4.4, c='#2f6fb0', c2='#f3c23c', cab=True, nom=None, z=-.08):
    """traineira : coque relevée aux deux bouts, liseré, cabine de couleur, mât et fanions"""
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')); n, m = 21, 9; larg = L * .17; T_ = np.linspace(-1, 1, n)
    bord = lambda t: larg * (1 - abs(t) ** 2.6) ** .75; haut = lambda t: .62 + .5 * abs(t) ** 2.4 * (1.25 if t < 0 else .8)
    def coque(k0, k1, c, e=0., mat='peinture'):
        V = [(t * L / 2 * (.86 + .14 * u), s * (bord(t) + e) * (.62 + .38 * u ** .6), haut(t) * u) for s in (-1, 1) for u in np.linspace(k0, k1, m) for t in T_]
        B.add(mat, V, [[(s * m + j) * n + i, (s * m + j) * n + i + 1, (s * m + j + 1) * n + i + 1, (s * m + j + 1) * n + i][::1 if s == 0 else -1] for s in (0, 1) for j in range(m - 1) for i in range(n - 1)], c, True)
    coque(0, .3, melange(c, '#201820', .45)); coque(.3, .82, c); coque(.82, 1, '#fbf6ea', .012); [B.tube('peinture', [(t * L / 2, s * (bord(t) + .01), haut(t)) for t in T_], .035, c2, 7) for s in (-1, 1)]
    B.add('bois', [(t * L / 2 * .97, s * bord(t) * .93, haut(t) * .74) for s in (-1, 1) for t in T_], [[i, i + 1, n + i + 1, n + i] for i in range(n - 1)], '#b98a55')
    if cab:
        B.box('peinture', L * .1, 0, .5, L * .26, larg * 1.25, .95, '#fbf6ea', .03); B.box('peinture', L * .1, 0, .5, L * .27, larg * 1.28, .3, c2, .02); B.box('peinture', L * .1, 0, 1.45, L * .36, larg * 1.55, .08, c, .02); [B.box('vitre', L * (.1 + s * .06), -larg * .63, .95, L * .085, .02, .34, '#33434e', 0) for s in (-1, 1)]
    X = -L * .16; B.tube('bois', [(X, 0, .5), (X, 0, 2.5)], .04, '#8a5a34', 7); B.tube('mat', [(X, 0, 2.45), (-L * .5, 0, haut(-1))], .008, '#e9e1d2', 4); B.tube('mat', [(X, 0, 2.45), (L * .47, 0, haut(.9))], .008, '#e9e1d2', 4)
    fanions(B, (X, 0, 2.45), (L * .47, 0, haut(.9)), ('#e9432f', '#f3c23c', '#2f8a5c', '#2f6fb0', '#fbf6ea'), .06, 9, True); [B.boule('peinture', u * L, -bord(2 * u) - .06, .42, .1, '#e2572f', (1, .7, 1.2)) for u in (-.18, .3)]
    if nom: B.texte('peinture', nom, 'Lobster-Regular.ttf', -L * .1, -larg * 1.0 - .035, .52, .21, '#fbf6ea', L * .44, .012)
    B.tire()
def mer(B):
    """la baie : l'eau verte, l'île et sa petite lumière, puis la montagne couverte de forêt (tout tient dans les 40 m du décor)"""
    g = np.random.default_rng(5); X, Y = np.arange(-39, 39.5, .75), np.arange(12.1, 36, .55); gx, gy = np.meshgrid(X, Y); r = (np.sin(gx * .5 + gy * 2.1) + np.sin(gx * .23 - gy * 2.9) + g.normal(size=gx.shape) * .7) / 3; t = np.clip((gy - 12) / 24, 0, 1)
    c = np.array(lin('#2a9a94')) * (1 - t[..., None]) + np.array(lin('#4fb6c2')) * t[..., None]; c = c * (1 + .26 * r[..., None]); c[r > .74] = lin('#dff4ee'); n, m = gx.shape
    B.add('mat', np.stack([gx, gy, np.full(gx.shape, -.05) + .03 * r], -1).reshape(-1, 3), np.array([[j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i] for j in range(n - 1) for i in range(m - 1)]), np.clip(c, 0, 1).reshape(-1, 3))
    def dos(y0, y1, base, amp, ph, c1, c2):
        n, m = 66, 10; V, C = [], []; q = np.random.default_rng(int(ph * 10)); z = lambda x, u: -.1 + (base + amp * math.sin(x * .12 + ph) + amp * .55 * math.sin(x * .27 + ph * 2) + amp * .25 * math.sin(x * .71)) * min(1, u * 1.15) ** .8
        for j in range(m):
            for i in range(n): x = -39 + 78 * i / (n - 1); u = j / (m - 1); V.append((x, y0 + (y1 - y0) * u, z(x, u))); C.append(np.array(melange(c1, c2, .5 + .5 * math.sin(x * .8 + j * 1.3))) * q.uniform(.9, 1.1))
        B.add('terre', V, np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]), np.array(C), True); return z
    z1 = dos(30.5, 35, 3.4, 1.1, 1.7, '#35703a', '#4f8a45'); z2 = dos(34.5, 39.2, 9.2, 2.6, 4.1, '#3f7a55', '#5c9468'); vt = (('#4f8a42', '#6aa552', '#3f7339'), ('#5f9a4a', '#82b35c', '#4a8040'), ('#3f7a4a', '#589a5c', '#326640'))
    for k in range(150): x = rnd.uniform(-38, 38); u = rnd.uniform(.04, .95); B.feuilles(x, 30.5 + 4.5 * u, z1(x, u) + .25, rnd.uniform(.6, 1.05), rnd.choice(vt), 170, .17)
    for k in range(110): x = rnd.uniform(-38, 38); u = rnd.uniform(.25, .98); B.feuilles(x, 34.5 + 4.7 * u, z2(x, u) + .15, rnd.uniform(.7, 1.15), (('#5f9a78', '#7fb092', '#4f8468')), 130, .2)
    # la forêt : des houppiers ronds serrés, sous les feuillages
    for z, y0, l, n, cs in ((z1, 30.5, 4.5, 330, ('#3f7a3c', '#5a9648', '#2f6636', '#689a48')), (z2, 34.5, 4.7, 420, ('#4a8560', '#5a9169', '#3c7352', '#6da377'))):
        for k in range(n): x = rnd.uniform(-38.5, 38.5); u = rnd.random() ** .8; t = rnd.uniform(.5, 1.1); B.boule('terre', x, y0 + l * u, z(x, u) + .1, t, nuance(rnd.choice(cs), .08), (1.15, .8, rnd.uniform(.6, .95)), 1)
    # l'île : une plage, des rochers, des cocotiers, une cabane
    x, y = IL; B.tour('terre', x, y, -.12, [(4.6, 0), (4.2, .16), (3.5, .34), (2.9, .42)], '#ecd8a4', 40, rond=1); B.tour('terre', x + .5, y + .5, .1, [(3.0, 0), (2.6, .7), (1.7, 1.5), (.7, 1.95), (0, 2.0)], '#6a9a4a', 30, rond=1)
    for k in range(34): a = rnd.uniform(0, 6.28); q = rnd.uniform(.3, 2.5); B.feuilles(x + .5 + q * math.cos(a), y + .6 + q * math.sin(a) * .9, .5 + 1.6 * (1 - (q / 2.8) ** 2), rnd.uniform(.5, .85), rnd.choice(vt), 260, .13)
    for u, v, s in ((-3.7, -1.0, .5), (-3.2, -1.9, .32), (3.9, -.9, .55), (3.4, -1.8, .3), (-4.1, .1, .4)): B.boule('roche', x + u, y + v, .05, s, nuance('#8a857c', .1), (1.2, 1, .8))
    for u, v, h, p in ((-1.9, -1.6, 3.3, -.8), (-1.2, -.6, 4.2, -.3), (2.6, -1.4, 3.5, .9), (1.6, -.4, 4.4, .4)): coqueiro(B, x + u, y + v, h, p, 1.35, 11, False, .3)
    B.box('bois', x + .5, y - 1.9, .35, 1.5, 1.0, 1.05, '#a9794a', .02); [B.box('bois', x - .22 + k * .16, y - 2.42, .36, .03, .03, 1.02, '#8a5f38', 0) for k in range(10)]; B.box('mat', x + .25, y - 2.43, .36, .42, .04, .85, '#4a3222', .005); B.box('vitre_allumee', x + .85, y - 2.43, .8, .36, .04, .34, '#ffc774', 0)
    for s in (-1, 1): B.add('bois', [(x - .45, y - 1.9 + s * .8, 1.3), (x + 1.45, y - 1.9 + s * .8, 1.3), (x + 1.45, y - 1.9, 2.0), (x - .45, y - 1.9, 2.0)], [[0, 1, 2, 3][::-s]], '#c9a45c')
    B.tube('bois', [(x - 1.15, y - 2.7, .3), (x - 1.15, y - 2.7, 1.75)], .04, '#6d4527', 6); B.tour('lueur', x - 1.15, y - 2.7, 1.72, [(.08, 0), (.13, .28)], '#ffe0a0', 6, False); B.tour('metal', x - 1.15, y - 2.7, 2.0, [(.17, 0), (.03, .14)], '#23262a', 6, False); B.repere('ilha', x - 1.15, y - 2.7)
    # les barques au mouillage
    barco(B, 2.9, 14.6, .12, 4.8, '#2f6fb0', '#f3c23c', nom='Boa Vista'); barco(B, -11.6, 16.0, -.15, 4.4, '#c8372f', '#fbf6ea'); barco(B, 12.6, 18.2, .2, 4.2, '#2f8a5c', '#f3c23c'); barco(B, 1.2, 20.6, -.1, 3.4, '#e9803a', '#2f6fb0', False); barco(B, -4.5, 22.5, .15, 3.8, '#e9b53a', '#c8372f')
def arriere(B):
    x = -31
    while x < 31:
        w = rnd.uniform(3.4, 4.8); xm = x + w / 2; x += w
        if abs(xm) < 13.2: continue
        h = 4.0 + rnd.uniform(-.4, .8) + 1.6 * min(1, (abs(xm) - 13) / 9); c = rnd.choice(('#2f6fb0', '#e9b53a', '#2f8a5c', '#b5462f', '#7a4f34')); B.box('crepi', xm, 15.6, 0, w - .08, 3, h, nuance('#f3ecdc', .04), .03); B.pousse(Matrix.Translation((xm, 14.1, 0))); coppi(B, w, 1.8, .8, h, -.35, '#b0623d'); B.tire(); B.box('mat', xm, 16.4, h + .72, w, 1.9, .06, '#9a5434', 0)
        for k in range(2): q = x - w + w * (k + .5) / 2; B.box('peinture', q, 14.07, h - 1.95, .86, .06, 1.45, c, .01); al = rnd.random() < .35; B.box('vitre_allumee' if al else 'vitre', q, 14.02, h - 1.85, .6, .05, 1.22, '#ffc774' if al else '#39464f', 0); B.box('peinture', q, 13.99, h - 1.85, .04, .03, 1.22, BR, 0)
    for x, h, p in ((-10.2, 6.2, .6), (-24, 7.4, -.5), (-19, 6.6, .7), (13.4, 6.4, .8), (20.5, 7.2, -.6), (26.5, 6.6, .5)): coqueiro(B, x, 17.4 if abs(x) > 12 else 12.6, h, p, 2.0, 13, False)
def canoa(B, x, y, rot):
    """une pirogue peinte sur ses tréteaux, un filet et deux rames"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'))
    for u in (-.95, .95): [B.tube('bois', [(u, s * .42, 0), (u, -s * .06, .62)], .035, '#8a5a34', 6) for s in (-1, 1)]; B.box('bois', u, 0, .5, .08, .8, .07, '#7a4f30', .01)
    n, m = 21, 7; T_ = np.linspace(-1, 1, n); la = lambda t: .36 * (1 - abs(t) ** 2.4) ** .8; ha = lambda t: .4 + .22 * abs(t) ** 3
    for k0, k1, c, e, f in ((0, .55, '#c8372f', 0, 1), (.55, .85, '#f3c23c', .006, 1), (.85, 1, '#2f6fb0', .012, 1), (.1, 1, '#d9b98a', -.035, -1)):
        V = [(t * 1.9 * (.88 + .12 * u), s * max(.01, la(t) + e) * u ** .5, .58 + ha(t) * u) for s in (-1, 1) for u in np.linspace(k0, k1, m) for t in T_]; B.add('peinture', V, [[(s * m + j) * n + i, (s * m + j) * n + i + 1, (s * m + j + 1) * n + i + 1, (s * m + j + 1) * n + i][::f if s == 0 else -f] for s in (0, 1) for j in range(m - 1) for i in range(n - 1)], c, True)
    [B.box('bois', u, 0, .88, .16, .62, .035, '#a5784a', .008) for u in (-.7, .1, .8)]; [B.tube('bois', [(-1.5, .05 + .1 * s, 1.03), (.9, .12 * s, .99), (1.7, .2 * s, 1.06)], .02, '#c79a63', 6) for s in (-1, 1)]; B.touffe(-.3, 0, .98, .26, ('#3f8a8a', '#5fa8a0', '#2f6f74'), 260, .06, (1.5, .9, .5))
    [B.boule('peinture', u, -.22, 1.04, .055, ('#e2572f', '#fbf6ea')[k % 2], (1, 1, 1.2), 1) for k, u in enumerate((-.62, -.42, -.2, .02))]; B.tire(); [B.obstacle(x + q * math.cos(rot), y + q * math.sin(rot), .62) for q in (-1.4, -.5, .5, 1.4)]
def doces(B, x, y, rot=0.):
    """la charrette de douceurs : une vitrine sur roues, des gâteaux de toutes les couleurs, un auvent rayé"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); c = '#2f6fb0'
    for u in (-.55, .55): B.pousse(Matrix.Translation((u, -.38, .27)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('peinture', 0, 0, -.02, [(.2, 0), (.27, 0), (.27, .05), (.2, .05), (.2, 0)], '#c8372f', 22, fonds=False); B.tour('peinture', 0, 0, -.02, [(.05, 0), (.05, .06)], '#f3c23c', 10); [B.box('peinture', 0, 0, -.005, .42, .026, .026, '#f3c23c', 0, R=Matrix.Rotation(q * math.pi / 4, 3, 'Z')) for q in range(4)]; B.tire()
    B.box('peinture', 0, 0, .34, 1.7, .7, .5, c, .02); B.box('peinture', 0, -.355, .42, 1.5, .02, .34, BR, .01); B.texte('peinture', 'Doces', 'Lobster-Regular.ttf', 0, -.375, .58, .24, '#c8372f', 1.0, .01); B.box('peinture', 0, 0, .84, 1.78, .78, .05, '#f3c23c', .015)
    for r in range(3):
        for k in range(8):
            X, Y, Z = -.72 + k * .205, -.22 + r * .2, .89 + r * .11; B.box('bois', X, Y, .89, .2, .19, .02 + r * .11, '#b98a58', 0) if r else None; q = (k + r * 3) % 5
            if q == 0: [B.boule('mat', X + u, Y + v, Z + .055, .036, '#4a2a1c', n=1) for u in (-.045, .045) for v in (-.045, .045)]
            elif q == 1: [B.boule('mat', X + u, Y + v, Z + .055, .036, '#fbf6ea', n=1) for u in (-.045, .045) for v in (-.045, .045)]
            elif q == 2: [B.tour('mat', X + u, Y, Z + .02, [(.04, 0), (.045, .03), (.03, .05)], '#f3b62c', 10) for u in (-.048, .048)]
            elif q == 3: B.box('mat', X, Y, Z + .02, .15, .14, .05, '#e58aa0', .012)
            else: B.box('mat', X, Y, Z + .02, .15, .14, .05, '#8a5a34', .012); B.box('mat', X, Y, Z + .07, .15, .14, .014, '#5f9440', .004)
    for u in (-.82, .82): [B.tube('bois', [(u, v, .84), (u, v, 2.0)], .025, BR, 6) for v in (-.32, .32)]
    B.pousse(Matrix.Translation((0, .42, 2.22))); auvent(B, 0, 0, 1.95, .95, '#c8372f', BR, .3); B.tire(); B.lampe(0, -.2, 1.85, 16, '#ffc27a', .1); [B.obstacle(x + u, y, .62) for u in (-.55, .55)] if not rot else None; B.tire()
def correio(B, x, y): B.box('metal', x, y, 0, .1, .1, .7, '#3a3d3f', .01); B.box('peinture', x, y, .66, .56, .4, .74, '#f3c21c', .06); B.box('peinture', x, y, .82, .57, .41, .1, '#1f4f9a', .005); B.box('mat', x, y - .205, 1.2, .36, .02, .045, '#1c1714', .004); B.texte('mat', 'CORREIO', 'AbrilFatface-Regular.ttf', x, y - .215, 1.04, .085, '#1f4f9a', .42, .008); B.obstacle(x, y, .4)
def construire(B):
    B.fumees = []; ab, lob, osb = 'AbrilFatface-Regular.ttf', 'Lobster-Regular.ttf', 'OldStandard-Bold.ttf'
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    casa(B, *e(G, 0, 0, .5), 1, '#2f8a5c', dict(col='#2f7a55', nom='Ateliê da Flora', etal='poterie', police=lob, or_='#fff3d0'), fleurs=(0,))
    casa(B, *e(G, 0, .5, 1), 1, '#e9a52a', dict(col='#e09a22', nom='Mercadinho', etal='epicerie', police=ab, or_='#fffaf0', banne=('#e09a22', '#fbf5e6')), balcon=True)
    casa(B, *e(G, 1, 0, .48), 1, '#b5462f', dict(col='#f1ece0', nom='Farmácia', etal='pharmacie', police=ab, or_='#b5262e'), fleurs=(1,))
    casa(B, *e(G, 1, .48, 1), 1, '#2f6fb0', dict(col='#2f6fb0', nom='Pousada Rosa', etal='fleurs', police=lob, or_='#fff3d0', banne=('#2f6fb0', '#fbf5e6')), fleurs=(0, 1), balcon=True, bougain=1)
    casa(B, *e(D, 0, 0, .52), 1, '#d9632f', dict(col='#c8562a', nom='Padaria Tomás', etal='pain', police=lob, or_='#fff3d0', banne=('#d9862f', '#fbf5e6'), cote=-1), fleurs=(1,), bougain=-1)
    casa(B, *e(D, 0, .52, 1), 2, '#1f7f8f', dict(col='#1f6f7f', nom='HOTEL', etal='galerie', police=ab, cote=-1), murs='#f6e9c8', balcon=True, fleurs=(0, 1, 2), enseigne='HOTEL')
    casa(B, *e(D, 1, 0, .48), 1, '#8a4fa0', dict(col='#d9577f', nom='Sorvetes', etal='patisserie', police=lob, or_='#fffaf0', banne=('#e98aa8', '#fbf5e6'), cote=-1), fleurs=(0,))
    casa(B, *e(D, 1, .48, 1), 1, '#2f6fb0', dict(col='#1f5a8a', nom='Barcos & Pesca', etal='cadeaux', police=osb, cote=-1), balcon=True)
    trottoir(B, G, 1.6, '#cfc6b4', '#aaa294'); trottoir(B, D, 1.6, '#cfc6b4', '#aaa294'); paves(B, -26, 26, -14, 11.7, ('#a89f92', '#b9ae9c', '#98928a', '#c4b7a0', '#a7988a'), .47, .34, dedans=lambda x, y: y < 8.2 or abs(x) < 8.2)
    # le parvis de l'église avance dans l'eau ; à droite, le quai
    B.box('pierre', -6.6, 15.0, -.12, 15.6, 6.6, .2, '#c9c0ae', .03); B.box('pierre', 5.0, 12.0, -.1, 8.0, .55, .32, '#d3cab8', .03); [B.box('pierre', 1.2 - k * 1.3, 11.72, -.06, 1.28, .3, .24, nuance('#c9c0ae', .08), .03) for k in range(11)]; [B.tour('bois', x, 12.0, .2, [(.13, 0), (.13, .5), (.1, .58)], '#7a5a3c', 10) for x in np.linspace(1.8, 8.2, 6)]; [B.tube('mat', [(1.8 + 1.28 * k + 1.28 * t, 11.98, .64 - .2 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 9)], .025, '#d9c9a0', 5) for k in range(5)]
    mer(B); arriere(B); igreja(B, -3.9, 12.7)
    # le flamboyant, ses racines dans un rond de pierre
    fl = ('#e23f22', '#f0622e', '#5f9440', '#c8301c', '#f58a3a', '#7fae46'); px, py = -8.4, 1.4; arbre(B, px, py, 5.0, 2.3, fl, tronc='#94836c', n=3600, grille=False, port='parasol', coeur='#4a5a28'); B.tour('pierre', px, py, 0, [(1.3, 0), (1.3, .34), (1.08, .35), (1.08, .2)], '#c9c0ae', 18, False); B.obstacle(px, py, 1.3); [B.feuille((px + r * math.cos(a), py + r * math.sin(a), .03), (math.cos(a), math.sin(a), .05), .12, ((.15, .1), (.5, .3), (.85, .15)), rnd.choice(('#e23f22', '#f58a3a'))) for r, a in ((rnd.uniform(1.4, 3), rnd.uniform(0, 6.28)) for _ in range(60))]
    canoa(B, 5.6, 2.6, .12); doces(B, 11.2, 1.0)
    coqueiro(B, -14.2, .9, 5.4, .9); coqueiro(B, 15.2, .6, 5.2, -.9); coqueiro(B, -13.3, 1.7, 4.2, -.5, 1.5, 11); banc(B, -11.6, -.2, 0, '#2f6fb0'); banc(B, 14.0, -1.4, 0, '#2f8a5c')
    for x, y in ((-10.4, 4.9), (3.4, 6.9), (8.4, 5.0), (15.6, 3.6), (-16.2, 1.6)): reverbere(B, x, y, 3.1, '#22302c')
    fn = ('#e9432f', '#f3c23c', '#2f8a5c', '#2f6fb0', '#e0368f', '#fbf6ea'); fanions(B, (-10.4, 4.9, 3.6), (3.4, 6.9, 3.6), fn, .35, 30, True); fanions(B, (3.4, 6.9, 3.6), (8.4, 5.0, 3.6), fn, .35, 14, True); fanions(B, (8.4, 5.0, 3.6), (15.6, 3.6, 3.6), fn, .35, 20, True)
    etal(B, -18.2, -4.4, .5, '#2f8a5c', '#fbf5e6', paniers='feira'); etal(B, -13.4, -3.2, .3, '#e9a52a', '#fbf5e6', paniers='frutaria')
    for x, y, c in ((8.8, 3.0, '#c8372f'), (18.2, -1.2, '#2f6fb0')): table_cafe(B, x, y, c)
    ardoise_menu(B, 7.0, 5.5, .1, 'Café'); ardoise_menu(B, 16.9, 1.7, -.4, 'Sorvete'); correio(B, 13.0, 4.1); velo(B, -13.6, 4.2, 0, .2, '#e09a22')
    for x, y in ((-6.6, 5.6), (6.4, 5.6), (-15.6, 3.6), (-19.4, .4), (10.8, 4.6), (19.6, .2)): pot(B, x, y, .29, .46, rnd.choice((('#e9432f', '#ff8fb0'), ('#e0368f', '#ffffff'), ('#f3c23c', '#f07a2c'))), rnd.choice(('#b8623c', '#2f6fb0', '#d9cdb8')))
    muret_fleuri(B, ('#e0368f', '#e9432f', '#f3c23c', '#ffffff'))
    for s in (-1, 1): B.box('pierre', s * 18, -8.6, 0, 12.8, .5, .7, '#d9d0be', .04); B.box('pierre', s * 18, -8.6, .7, 12.9, .62, .1, '#efe7d6', .03)
INFOS = dict(cle='paraty', jour=dict(az=-120, el=43, force=4.9, sol='#ffe4b8', ciel=('#5fb4e4', '#dff0ee'), amb='#b0d6ee', brume='#dcebe6'), soir=dict(ciel=('#2c3a7c', '#f58f6c'), brume='#7f7098'), marche=[[-19, 18.5], [-7.6, 5.9]])
