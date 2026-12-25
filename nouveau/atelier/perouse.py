"""Pérouse, Borgo Sant'Angelo : maisons de pierre et d'enduit chaud, toits de coppi, la grande fontaine, le palais et ses marches en éventail, l'arc étrusque, la tour de l'horloge ; au fond, les collines d'Ombrie."""
from kit import *
PANIERS |= {'frutta': ('orange', 'pomme', 'figue', 'citron', 'grenade', 'verte', 'fraise', 'orange'), 'verdura': ('artichaut', 'poireau', 'aubergine', 'carotte', 'tomate', 'salade', 'citron', 'radis')}
G = [(-24.5, -1.6), (-16, 5.6), (-6.6, 7.5)]; D = [(6.9, 7.5), (16, 5.6), (24.5, -1.6)]; TR = '#e9dfca'; ROSE = '#d8b09a'; PI = '#e2d3b8'; FO = (.3, 2.3)
def coppi(B, w, prof, haut, z, y0, col='#c0704a', vieux=('#e9b48a', '#7a3f2c'), fond='#8a4a30'):
    """toit de tuiles rondes, rang par rang ; quelques-unes plus claires, comme de vieilles tuiles"""
    a = math.atan2(haut, prof); L = math.hypot(haut, prof); B.pousse(Matrix.Translation((0, y0, z)) @ Matrix.Rotation(a, 4, 'X')); B.box('mat', 0, L / 2, -.1, w, L, .09, fond, 0); n = max(2, round(w / .27)); m = max(2, round(L / .36)); t = np.linspace(0, math.pi, 6); q = w / n
    for r in range(m):
        for k in range(n):
            x = -w / 2 + (k + .5) * q; y1, y2 = r * L / m - (.05 if r else .08), (r + 1) * L / m; ra, rb = q * .5, q * .42; h = .035
            V = [(x - ra * math.cos(u), y1, h + ra * .85 * math.sin(u)) for u in t] + [(x - rb * math.cos(u), y2, .005 + rb * .85 * math.sin(u)) for u in t]
            B.add('mat', V, [[i, i + 1, i + 7, i + 6] for i in range(5)] + ([[5, 4, 3, 2, 1, 0]] if not r else []), nuance(rnd.choice((col, col, melange(col, vieux[0], .45), melange(col, vieux[1], .3))), .1))
    B.tire()
def arche(r, h, z, x=0., n=13, pointe=1.): return [(x - r, z), (x + r, z)] + [(x + r * math.cos(t), z + h + r * pointe * math.sin(t)) for t in np.linspace(0, math.pi, n)]
def voussoirs(B, x, z, r, y, c, l=.26, n=11, ep=.16):
    """les pierres en éventail d'un arc plein cintre"""
    for k in range(n): a, b = math.pi * k / n + .012, math.pi * (k + 1) / n - .012; B.prisme('pierre', [(x + r * math.cos(a), z + r * math.sin(a)), (x + (r + l) * math.cos(a), z + (r + l) * math.sin(a)), (x + (r + l) * math.cos(b), z + (r + l) * math.sin(b)), (x + r * math.cos(b), z + r * math.sin(b))][::-1], y - ep, y, nuance(c, .08))
def persienne(B, x, z, w, h, c, fleurs=None, ouvert=True, cadre=TR):
    B.box('pierre', x, -.04, z - .12, w + .34, .26, .11, nuance(cadre, .04), .02); B.box('pierre', x, -.02, z + h, w + .3, .16, .15, nuance(cadre, .04), .02)
    for s in (-1, 1): B.box('pierre', x + s * (w / 2 + .06), 0, z, .13, .14, h, nuance(cadre, .04), .012)
    vitrage(B, x, z, w, h, .15, .28)
    for s in (-1, 1): B.box('peinture', x + s * (w / 2 - .035), .1, z, .07, .07, h, '#f3ead8', .008); B.box('peinture', x + s * .028, .1, z, .05, .06, h, '#f3ead8', .006)
    for q in (0, h * .62, h - .06): B.box('peinture', x, .1, z + q, w, .06, .05, '#f3ead8', .006)
    for s in (-1, 1):
        l = w / 2; vx = x + s * (w / 2 + .14 + l / 2); B.box('peinture', vx, -.045, z - .02, l, .04, h + .04, nuance(c, .04), .008)
        for k in range(int(h / .1)): B.box('peinture', vx, -.075, z + .07 + k * .1, l - .1, .03, .055, nuance(melange(c, '#ffffff', .08), .06), 0, R=Matrix.Rotation(.5, 3, 'X'))
        B.box('metal', vx - s * (l / 2 - .03), -.09, z - .06, .035, .05, .07, '#2a2826', .005)
    if fleurs: jardiniere(B, x, -.24, z - .06, w + .1, fleurs, '#b8623c')
def casa(B, a, b, etages, c, bout, volet='#4f6b4a', genre='crepi', fleurs=(), chem=1, vigne=None, corniche=True, linge=False):
    M, w = place(*a, *b); B.pousse(M); w -= .05; h0, fh = 3.35, 2.7; haut = h0 + etages * fh + .25; B.box('crepi', 0, 3.8, 0, w, 6.8, haut, melange(c, '#6a5a4a', .3), .03); devanture(B, w, h0, **bout); B.box('pierre', 0, -.03, h0, w + .04, .3, .17, nuance(TR, .03), .025)
    n = max(2, round(w / 2.15)); ww, wh = .78, 1.5; xs = [(k + .5) * w / n - w / 2 for k in range(n)]; tr = [(x - ww / 2, x + ww / 2, h0 + .72 + e * fh, h0 + .72 + e * fh + wh) for e in range(etages) for x in xs]; mur(B, w, h0 + .17, haut, tr, genre, c, .16)
    if genre == 'crepi':   # chaînages d'angle et taches où la pierre réapparaît
        for s in (-1, 1): [B.box('pierre', s * (w / 2 - (.17 if k % 2 else .23)), -.015, h0 + .2 + k * .34, .3 if k % 2 else .42, .07, .32, nuance(PI, .08), .015) for k in range(int((haut - h0 - .3) / .34))]
        for _ in range(3): px, pz = rnd.uniform(-w / 2 + .8, w / 2 - .8), rnd.uniform(h0 + .3, haut - .6); [B.box('pierre', px + rnd.uniform(-.3, .3), -.002, pz + k * .13, rnd.uniform(.2, .36), .03, .11, nuance(PI, .12), .01) for k in range(3)] if all(abs(px - x) > ww + .75 for x in xs) else None
    for i, (x0, x1, z0, z1) in enumerate(tr): persienne(B, (x0 + x1) / 2, z0, ww, wh, volet, ('#d9402f', '#f08a5a', '#ffffff') if i in fleurs else None)
    for e in range(1, etages): B.box('pierre', 0, -.03, h0 + e * fh + .2, w, .1, .12, nuance(TR, .04), .015)
    B.box('pierre', 0, -.12, haut - .16, w + .04, .34, .16, nuance(TR, .04), .02); m = int(w / .42); [B.box('bois', -w / 2 + .12 + k * (w - .24) / m, -.38, haut - .02, .1, .8, .12, '#7a4f30', .012) for k in range(m + 1)]; B.box('bois', 0, -.36, haut + .1, w + .08, .86, .04, '#9a6a42', .008)
    coppi(B, w + .1, 2.4, .95, haut + .2, -.82); B.box('mat', 0, 1.62, haut + 1.12, w + .1, .3, .16, '#a85a38', .06); B.pousse(Matrix.Translation((0, 1.7, haut + 1.14)) @ Matrix.Rotation(-.14, 4, 'X')); B.box('mat', 0, 2, 0, w + .1, 4, .05, '#a85a38', 0); B.tire()
    if chem: s = chem; cheminee(B, s * (w / 2 - .9), 1.3, haut + .75, .6, 1.0, 1, '#c98a66', 'brique'); p = B.m[-1] @ Vector((s * (w / 2 - .9), 1.3, haut + 2.3)); B.fumees.append([round(q, 2) for q in p])
    if vigne:
        for k in range(38): t = rnd.random(); B.feuilles(vigne * (w / 2 - .15 - (1 - t) * rnd.uniform(0, .4) - t * rnd.uniform(0, 1.9)), -.16 - .12 * t, .4 + t * (haut - .9), .38, ('#c9482a', '#e0793a', '#a83a2a', '#8fa04a', '#d99a3a'), 150, .11, e=(1, .45, 1))
    if linge:
        z = h0 + .72 + fh - .5; x0, x1 = xs[0] + .1, xs[-1] - .1; B.tube('mat', [(x0 + (x1 - x0) * t, -.62, z - .16 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 11)], .01, '#e9e1d2', 4); [B.tube('metal', [(x, .0, z + .05), (x, -.64, z)], .014, '#3a3d3f', 5) for x in (x0, x1)]
        for k, col in enumerate(('#fbf6ea', '#c8372f', '#fbf6ea', '#6f9ab8', '#f0cf7a', '#fbf6ea')):
            t = (k + .7) / 6.4; x = x0 + (x1 - x0) * t; zz = z - .16 * math.sin(math.pi * t); l, h = ((.42, .62), (.3, .5), (.5, .8), (.34, .55), (.42, .5), (.3, .6))[k]; B.add('tissu', [(x + (i / 4 - .5) * l, -.62 + .035 * math.sin(i * 2 + k) * j, zz - h * j / 3) for j in range(4) for i in range(5)], [[j * 5 + i, (j + 1) * 5 + i, (j + 1) * 5 + i + 1, j * 5 + i + 1] for j in range(3) for i in range(4)], nuance(col, .03))
    B.tire(); return M, w
def scatole(B, M, w, cote=1):
    """la vitrine de la chocolaterie : des boîtes, des rubans et des rangées de chocolats en papier d'argent"""
    B.pousse(M); W = w - .1; dx = cote * (W / 2 - .78); x0, x1 = (-W / 2 + .3, dx - .75) if cote > 0 else (dx + .75, W / 2 - .3); H = 3.35 - .95 - .69
    for q in range(3):
        z = .69 + q * H / 3 + .045; n = int((x1 - x0) / .36)
        for k in range(n):
            x = x0 + (k + .5) * (x1 - x0) / n
            if (k + q) % 3 == 0: cadeau(B, x, .27, z, .24, .14, *(('#33508c', '#f3d9a0'), ('#7a2f2a', '#f3d9a0'), ('#5a3826', '#e9b53a'))[k % 3])
            elif (k + q) % 3 == 1: B.box('mat', x, .27, z, .3, .24, .015, '#f4efe2', .004); [B.boule('peinture', x + u * .09, .27 + v * .075, z + .045, .036, ('#b9c6d8', '#d8dfe8')[(u + v) % 2], (1, 1, 1.05), 1) for u in (-1, 0, 1) for v in (-1, 0, 1)]
            else: B.box('mat', x, .27, z, .3, .24, .015, '#f4efe2', .004); [B.box('mat', x + u * .1, .27 + v * .08, z + .015, .075, .06, .04, ('#4a2a1c', '#6a3c26', '#3a2016')[(u + v) % 3], .012) for u in (-1, 0, 1) for v in (-1, 0, 1)]
    B.tire()
def palais(B, x, y):
    """le palais : pierre blanche et rose, fenêtres à trois lancettes, créneaux, portail et marches en éventail ; le griffon et le lion au-dessus de la porte"""
    w, h = 8.4, 9.2; B.pousse(Matrix.Translation((x, y, 0))); pz = 1.0; B.box('mat', 0, 2.6, 0, w - .1, 4.6, h, '#cdbb9f', .02)
    fen = [(q * 2.55, z) for z in (3.9, 6.55) for q in (-1, 0, 1)]; tr = [(-.95, .95, 0, pz + 2.35)] + [(a - .72, a + .72, z, z + 1.55) for a, z in fen if (a, z) != (0, 3.9)]; mur(B, w, 0, h, tr, 'pierre', '#e6d8c0', .3)
    for z in (3.35, 6.1, h - .25): B.box('pierre', 0, -.04, z, w + .1, .3, .16, nuance(ROSE, .05), .02)
    for a, z in fen:
        if (a, z) == (0, 3.9): continue
        B.box('vitre', a, .22, z, 1.44, .02, 1.55, '#2c3a44', 0)
        if rnd.random() < .5: B.box('vitre_allumee', a, .2, z + .05, .4, .02, .95, '#ffc774', 0)
        for k in (-1, 0, 1): q = a + k * .46; B.prisme('pierre', [(q + .23 * math.cos(t), z + 1.0 + .3 * math.sin(t)) for t in np.linspace(math.pi, 0, 9)] + [(q + .23, z + 1.56), (q - .23, z + 1.56)], -.02, .16, nuance(TR, .04))
        for k in (-.69, -.23, .23, .69): B.tour('pierre', a + k, .05, z, [(.055, 0), (.055, .06), (.035, .09), (.035, .92), (.06, 1.0)], nuance(TR, .04), 10)
        B.prisme('pierre', [(a - .85, z + 1.55), (a + .85, z + 1.55), (a, z + 2.12)], -.08, .1, nuance(ROSE, .05)); B.tour('pierre', a, -.1, z + 1.68, [(.0, 0), (.1, .1), (.0, .2)], TR, 8); B.box('pierre', a, -.06, z - .13, 1.75, .3, .13, nuance(TR, .04), .02)
    n = 9
    for k in range(n): q = -w / 2 + (k + .5) * w / n; B.box('pierre', q, .12, h - .02, w / n * .58, .4, .62, nuance('#e6d8c0', .08), .03); B.box('pierre', q, .12, h + .6, w / n * .58 + .08, .48, .09, nuance(ROSE, .05), .02)
    # le portail
    B.box('mat', 0, .35, pz, 1.9, .04, 2.35, '#3a2618', 0)
    for s in (-1, 1):
        B.box('bois', s * .42, .22, pz, .8, .1, 1.62, '#6a4226', .015); [B.box('bois', s * .42, .15, pz + .12 + k * .5, .6, .04, .4, '#80522f', .015) for k in range(3)]; [B.boule('metal', s * .42 + u, .14, pz + .08 + k * .5, .022, '#c9973f', n=1) for k in range(4) for u in (-.3, .3)]
        for k in range(3): B.tour('pierre', s * (.92 + k * .13), .16 - k * .12, pz, [(.085, 0), (.085, .1), (.055, .14), (.055, 1.5), (.09, 1.62)], nuance((TR, ROSE, TR)[k], .05), 10)
    for k in range(3): voussoirs(B, 0, pz + 1.62, .86 + k * .13, .12 - k * .12, (TR, ROSE, TR)[k], .14, 13, .12)
    B.prisme('mat', [(.84 * math.cos(t), pz + 1.62 + .84 * math.sin(t)) for t in np.linspace(math.pi, 0, 15)], .16, .2, '#6f93b0'); B.boule('mat', 0, .15, pz + 1.95, .2, '#e9c46a', (1, .2, 1)); B.boule('mat', 0, .13, pz + 1.95, .1, '#f7ead0', (1, .3, 1))
    # le griffon (à gauche) et le lion, en bronze
    for s in (-1, 1):
        B.prisme('pierre', [(s * 1.05 - .5, 4.3), (s * 1.05 + .5, 4.3), (s * 1.05 + .36, 4.02), (s * 1.05 - .36, 4.02)][::-1], -.5, .05, TR); br = '#4f7566'; X = lambda u: s * 1.05 + s * u; Y = -.24; z = 4.3
        for u in (-.28, .2): [B.tube('metal', [(X(u), Y + v, z), (X(u + .02), Y + v, z + .3)], .045, br, 7) for v in (-.09, .09)]
        B.boule('metal', X(-.04), Y, z + .4, .17, br, (2.0, .85, 1)); B.tube('metal', [(X(.2), Y, z + .42), (X(.3), Y, z + .68)], .11, br, 8, .09); B.boule('metal', X(.33), Y, z + .78, .13, br, (1.1, .9, 1)); B.tube('metal', [(X(-.36), Y, z + .42), (X(-.52), Y, z + .55), (X(-.46), Y, z + .78)], .028, br, 6)
        if s < 0:
            B.tube('metal', [(X(.42), Y, z + .78), (X(.54), Y, z + .72)], .05, '#d8a94a', 7, .01)
            for v in (-1, 1): B.add('metal', [(X(.1), Y + v * .1, z + .5), (X(-.02), Y + v * .2, z + 1.02), (X(-.3), Y + v * .24, z + 1.12), (X(-.44), Y + v * .22, z + .92), (X(-.2), Y + v * .12, z + .5)], [[0, 1, 2, 3, 4], [4, 3, 2, 1, 0]], melange(br, '#d8a94a', .25))
        else: [B.boule('metal', X(.3) + .14 * math.cos(t), Y + .02, z + .76 + .15 * math.sin(t), .07, melange(br, '#d8a94a', .3), n=1) for t in np.linspace(0, 5.6, 9)]
    # les marches en éventail
    for k in range(6):
        r = 4.5 - k * .5; q = 24
        for i in range(q): t0, t1 = math.pi + i * math.pi / q, math.pi + (i + 1) * math.pi / q; j = .006 / r; B.dalle('pierre', [((r - .56) * math.cos(t0 + j), (r - .56) * .82 * math.sin(t0 + j)), (r * math.cos(t0 + j), r * .82 * math.sin(t0 + j)), (r * math.cos(t1 - j), r * .82 * math.sin(t1 - j)), ((r - .56) * math.cos(t1 - j), (r - .56) * .82 * math.sin(t1 - j))], k * pz / 6 - .02, (k + 1) * pz / 6, nuance((TR, ROSE)[i % 2 if k % 2 else (i + 1) % 2], .06), .02)
    B.box('pierre', 0, -.8, pz - .12, 3.4, 1.8, .115, nuance(TR, .03), .02); B.box('pierre', 0, .1, pz - .1, 1.9, .6, .1, TR, .01); B.tire()
def torre(B, x, y):
    """la tour de l'horloge, avec sa cloche : la maison de Leo"""
    w = 2.7; B.pousse(Matrix.Translation((x, y, 0))); H = 11.4; B.box('mat', 0, w / 2 + .1, 0, w - .06, w - .1, H, '#b9a78a', .02); mur(B, w, 0, H, [(-.28, .28, 5.0, 6.1)], 'pierre', '#d9c7a6', .3)
    for s in (-1, 1): B.pousse(Matrix.Translation((s * w / 2, w / 2, 0)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Z')); mur(B, w, 4, H, [], 'pierre', '#cdbb9a', .1); B.tire()
    B.box('vitre_allumee', 0, .2, 5.0, .56, .02, 1.1, '#ffc774', 0); voussoirs(B, 0, 6.1, .28, .02, TR, .18, 7, .06)
    for z in (4.2, 7.3, H): B.box('pierre', 0, w / 2, z, w + .24, w + .24, .17, nuance(TR, .04), .025)
    B.pousse(Matrix.Translation((0, -.02, 9.35)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('pierre', 0, 0, 0, [(1.16, 0), (1.16, .1), (1.0, .14), (1.0, .06)], TR, 32); B.tour('mat', 0, 0, .07, [(1.0, 0), (1.0, .02)], '#2f4f7a', 32); B.tour('mat', 0, 0, .09, [(.62, 0), (.62, .012)], '#f4ead2', 28); B.tire()
    for k in range(12): t = k * math.pi / 6; B.box('mat', .81 * math.sin(t), -.13, 9.35 + .81 * math.cos(t) - .1, .07 if k % 3 else .11, .02, .2, '#f0d27a', .004, R=Matrix.Rotation(t, 3, 'Y'))
    for t, l, e in ((math.radians(300), .5, .09), (math.radians(60), .78, .06)): B.box('mat', math.sin(t) * l / 2, -.16, 9.35 + math.cos(t) * l / 2 - l / 2, e, .02, l, '#c8372f', .004, R=Matrix.Rotation(t, 3, 'Y'))
    B.boule('metal', 0, -.17, 9.35, .08, '#d8a94a', (1, .4, 1))
    z = H + .17; [B.box('pierre', u * (w / 2 - .28), w / 2 + v * (w / 2 - .28), z, .52, .52, 2.3, nuance('#d9c7a6', .06), .03) for u in (-1, 1) for v in (-1, 1)]; B.box('mat', 0, w - .1, z, w - .5, .06, 2.3, '#7f93a4', 0)
    [B.prisme('pierre', [(-w / 2, z + 2.9), (-w / 2, z + 1.45), (-.83, z + 1.45)] + [(.83 * math.cos(t), z + 1.45 + .83 * math.sin(t)) for t in np.linspace(math.pi, 0, 13)] + [(w / 2, z + 1.45), (w / 2, z + 2.9)], yy, yy + .5, nuance('#d9c7a6', .04)) for yy in (0,)]
    B.tour('metal', 0, .9, z + .62, [(.56, 0), (.5, .1), (.4, .35), (.34, .68), (.2, .84), (.06, .9)], '#9a7a3a', 20); B.boule('metal', 0, .9, z + .6, .11, '#6a5226'); B.box('bois', 0, .9, z + 1.5, 1.9, .16, .16, '#6d4527', .02); B.box('pierre', 0, w / 2, z + 2.88, w + .3, w + .3, .17, nuance(TR, .04), .025)
    zz = z + 3.05; q = w / 2 + .3; [B.add('mat', [(-q + 2 * q * k / 12, w / 2 - q, zz), (-q + 2 * q * (k + 1) / 12, w / 2 - q, zz), (0, w / 2, zz + 1.35)], [[0, 1, 2]], nuance('#b9623e', .14)) for k in range(12)]; [B.add('mat', [(s * q, w / 2 - q, zz), (s * q, w / 2 + q, zz), (0, w / 2, zz + 1.35)], [[0, 1, 2], [2, 1, 0]], '#a85a38') for s in (-1, 1)]
    B.tube('metal', [(0, w / 2, zz + 1.3), (0, w / 2, zz + 2.6)], .03, '#3a3d3f', 6); B.add('tissu', [(0, w / 2, zz + 2.55), (.45, w / 2 - .05, zz + 2.5), (.9, w / 2, zz + 2.5), (.9, w / 2, zz + 2.05), (.45, w / 2 - .05, zz + 2.08), (0, w / 2, zz + 2.1)], [[0, 1, 4, 5], [1, 2, 3, 4], [5, 4, 1, 0], [4, 3, 2, 1]], '#c8242f')
    B.tire()
def arco(B, x, y):
    """l'arc étrusque : de gros blocs, un passage qui laisse voir les collines, une petite loge au-dessus"""
    B.pousse(Matrix.Translation((x, y, 0))); w, r = 4.6, 1.25; c = '#c9b592'
    for s in (-1, 1):
        for k in range(8):
            for q in range(2): l = (w / 2 - r) / 2; B.box('pierre', s * (r + l * (q + .5)), .6, k * .45, l - .015, 1.2, .435, nuance(c, .13), .03)
    [B.box('pierre', -w / 2 + .38 + i * .77, .6, 4.95 + k * .42, .755, 1.2, .405, nuance(c, .12), .03) for k in range(2) for i in range(6)]
    B.prisme('pierre', [(-w / 2, 4.95), (-w / 2, 3.6), (-r - .42, 3.6)] + [((r + .42) * math.cos(t), 3.5 + (r + .1) * math.sin(t)) for t in np.linspace(math.pi, 0, 15)] + [(r + .42, 3.6), (w / 2, 3.6), (w / 2, 4.95)], .05, 1.15, c); voussoirs(B, 0, 3.5, r, .1, '#dccaa8', .42, 13, .14)
    B.box('pierre', 0, .55, 5.79, w + .2, 1.5, .18, nuance(TR, .05), .03); [B.tour('pierre', q, .2, 5.97, [(.12, 0), (.12, .08), (.075, .12), (.075, 1.2), (.12, 1.3)], TR, 12) for q in np.linspace(-w / 2 + .3, w / 2 - .3, 5)]; B.box('mat', 0, 1.1, 5.97, w, .1, 1.3, '#a8876a', 0); B.box('pierre', 0, .55, 7.27, w + .1, 1.4, .15, nuance(TR, .05), .02); B.pousse(Matrix.Translation((0, 0, 0))); coppi(B, w + .3, 1.5, .6, 7.45, -.25); B.tire()
    B.tour('metal', 0, .55, 3.7, [(.02, 0), (.02, .9)], '#2a2826', 6); B.tour('lueur', 0, .55, 3.3, [(.1, 0), (.15, .34)], '#ffd08a', 6, False); B.lampe(0, .3, 3.2, 30, '#ffb25e', .12); B.tire()
def fontana(B, x, y):
    """la grande fontaine : deux vasques à pans, panneaux roses et blancs, trois nymphes de bronze"""
    B.tour('pierre', x, y, 0, [(3.0, 0), (3.0, .13), (2.75, .14), (2.75, .27), (2.45, .28)], TR, 40, False); n = 20; R = 2.05
    for k in range(n):
        a = (k + .5) * 2 * math.pi / n; l = 2 * R * math.tan(math.pi / n); M = Matrix.Translation((x + R * math.cos(a), y + R * math.sin(a), 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z'); B.pousse(M); B.box('pierre', 0, .07, .27, l, .16, .82, nuance('#ece2cf', .04), .01); B.box('pierre', 0, -.02, .38, l - .16, .04, .58, nuance(ROSE, .07), .012); B.box('pierre', 0, -.045, .46, l - .3, .03, .42, nuance('#f3ead8', .04), .012); B.boule('pierre', 0, -.06, .7, .1, nuance('#d9c4a6', .05), (.8, .35, 1.3), 1); B.boule('pierre', 0, -.065, .86, .055, nuance('#d9c4a6', .05), (1, .6, 1), 1)
        B.box('pierre', 0, .05, 1.09, l + .05, .34, .1, nuance(TR, .04), .025); B.box('pierre', 0, .05, .25, l + .04, .3, .09, nuance(ROSE, .05), .02); B.tire(); a = k * 2 * math.pi / n; r = R / math.cos(math.pi / n) + .03; B.tour('pierre', x + r * math.cos(a), y + r * math.sin(a), .3, [(.05, 0), (.032, .06), (.032, .7), (.055, .78)], TR, 8)
    B.tour('mat', x, y, .3, [(1.95, 0), (1.95, .66)], '#4b9fb4', 32); B.tour('pierre', x, y, .9, [(.62, 0), (.5, .1), (.42, .3), (.5, .55)], TR, 16); m = 12; r2 = 1.12
    for k in range(m):
        a = (k + .5) * 2 * math.pi / m; l = 2 * r2 * math.tan(math.pi / m); B.pousse(Matrix.Translation((x + r2 * math.cos(a), y + r2 * math.sin(a), 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z')); B.box('pierre', 0, .06, 1.42, l, .15, .46, nuance('#f0e6d3', .04), .01); B.box('pierre', 0, -.02, 1.5, l - .14, .04, .28, nuance(ROSE, .07), .012); B.box('pierre', 0, .04, 1.88, l + .05, .26, .08, nuance(TR, .04), .02); B.tire(); a = k * 2 * math.pi / m; q = r2 / math.cos(math.pi / m) + .02; B.box('pierre', x + q * math.cos(a), y + q * math.sin(a), 1.4, .13, .13, .56, nuance(TR, .04), .03); B.boule('metal', x + (q + .07) * math.cos(a), y + (q + .07) * math.sin(a), 1.68, .045, '#4f7566', n=1)
        P = [(x + (q + .1 + .62 * t) * math.cos(a), y + (q + .1 + .62 * t) * math.sin(a), 1.68 + .12 * t - .84 * t * t) for t in np.linspace(0, 1, 8)]; B.tube('mat', P, .018, '#cfeaf0', 5, .026)
    B.tour('pierre', x, y, 1.4, [(1.05, 0), (1.05, .04)], '#cbb999', 24); B.tour('mat', x, y, 1.5, [(1.05, 0), (1.05, .3)], '#5cb0c2', 24); br = '#4f7566'; B.tour('metal', x, y, 1.75, [(.2, 0), (.13, .2), (.11, .6), (.5, .72), (.62, .85), (.55, .86), (.2, .8)], br, 20)
    for k in range(3):
        a = k * 2 * math.pi / 3 + .52; px, py = x + .17 * math.cos(a), y + .17 * math.sin(a); B.tour('metal', px, py, 2.58, [(.13, 0), (.1, .3), (.075, .46), (.1, .62), (.05, .74), (.035, .78)], br, 10); B.boule('metal', px, py, 3.45, .075, br); B.tube('metal', [(px + .07 * math.cos(a), py + .07 * math.sin(a), 3.18), (px + .2 * math.cos(a), py + .2 * math.sin(a), 3.3), (px + .1 * math.cos(a), py + .1 * math.sin(a), 3.6)], .026, br, 6)
    B.tour('metal', x, y, 3.55, [(.05, 0), (.2, .1), (.26, .2), (.2, .2)], br, 14)
    for r, k in ((1.5, 6), (2.4, 9), (.8, 1)): [B.obstacle(x + (r if k > 1 else 0) * math.cos(t), y + (r if k > 1 else 0) * math.sin(t), .75) for t in np.linspace(0, 2 * math.pi, k + 1)[:-1]]
def colline(B):
    """les collines d'Ombrie : champs, oliviers gris, cyprès, un village au loin"""
    def dos(y0, y1, base, amp, ph, c1, c2):
        n, m = 66, 9; V, C = [], []; r = np.random.default_rng(int(ph * 10)); z = lambda x, u: (base + amp * math.sin(x * .13 + ph) + amp * .5 * math.sin(x * .29 + ph * 2)) * min(1, u * 1.3) ** .85
        for j in range(m):
            for i in range(n): x = -39 + 78 * i / (n - 1); u = j / (m - 1); V.append((x, y0 + (y1 - y0) * u, z(x, u))); k = int((x + 40) / 5.5 + 1.4 * math.sin(j * .8 + ph)) % 3; C.append(np.array(lin((c1, c2, melange(c1, c2, .5))[k])) * r.uniform(.93, 1.07))
        B.add('terre', V, np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]), np.array(C), True); return z
    z1 = dos(16.5, 24, 1.6, .9, 1.3, '#7f9440', '#c79f43'); z2 = dos(24, 31.5, 4.6, 1.3, 3.1, '#6f9048', '#a89a48'); z3 = dos(31.5, 39, 7.6, 1.7, 5.2, '#7d9c78', '#93a87c')
    for k in range(64):
        x = rnd.uniform(-37, 37); c, y0, y1, z = rnd.choice(((1, 16.5, 24, z1), (2, 24, 31.5, z2))); u = rnd.uniform(.25, .95); y = y0 + (y1 - y0) * u; r = rnd.uniform(.55, .85); B.tour('bois', x, y, z(x, u) - .1, [(.09, 0), (.06, r)], '#7a6a54', 6); B.feuilles(x, y, z(x, u) + r * 1.15, r, ('#8f9f78', '#a6b38c', '#76875f'), 230, .13)
    for k in range(46):
        x = rnd.choice((-1, 1)) * rnd.uniform(3, 37); c, y0, y1, z = rnd.choice(((1, 16.5, 24, z1), (2, 24, 31.5, z2), (3, 31.5, 39, z3))); u = rnd.uniform(.3, .95); h = rnd.uniform(1.7, 2.7); y = y0 + (y1 - y0) * u; [B.feuilles(x, y, z(x, u) + h * (.14 + .2 * q), h * (.19 - .035 * abs(q - 1.2)), ('#3f5a3a', '#4c6a42', '#33492f'), 260, .13, e=(1, 1, 1.7)) for q in range(5)]
    def village(cx, y, u, z, n, e):
        for k in range(n):
            x = cx + (k - n / 2) * 1.05 * e + rnd.uniform(-.2, .2); yy = y + rnd.uniform(-.5, .5); zz = z(x, u) - .3; w, h = rnd.uniform(.9, 1.3) * e, rnd.uniform(1.2, 2.1) * e; B.box('crepi', x, yy, zz, w, 1, h, nuance(rnd.choice(('#ecd9b4', '#e3c49a', '#dcb79a', '#f0e4cc')), .05), .02); B.prisme('mat', [(x - w / 2 - .08, zz + h), (x + w / 2 + .08, zz + h), (x, zz + h + .42 * e)], yy - .6, yy + .5, nuance('#b9623e', .08)); [B.box('vitre', x + s * w * .22, yy - .51, zz + h * .55, .16, .03, .28, '#39464f', 0) for s in (-1, 1)]
        B.box('crepi', cx, y + .3, z(cx, u), .8 * e, .8, 3.6 * e, '#e3cfa8', .02); B.tour('mat', cx, y + .3, z(cx, u) + 3.6 * e, [(.62 * e, 0), (.02, .8 * e)], '#b9623e', 4, False); B.box('vitre', cx, y - .11, z(cx, u) + 2.8 * e, .26 * e, .03, .5 * e, '#39464f', 0)
    village(-6.3, 27.8, .5, z2, 7, 1.0); village(17, 29, .66, z2, 9, 1.0); village(-24, 29, .66, z2, 8, 1.0); village(5.2, 35.5, .53, z3, 6, .8)
def arriere(B):
    x = -31
    while x < 31:
        w = rnd.uniform(3.0, 4.4); xm = x + w / 2; x += w
        if abs(xm) < 11.2: continue
        h = 4.6 + rnd.uniform(-.4, 1.0) + 2.6 * min(1, (abs(xm) - 11) / 8); c = nuance(rnd.choice(('#e6c08a', '#dba57a', '#efdcb4', '#d9b8a0', '#e9cfa0')), .05); B.box('crepi', xm, 14.6, 0, w - .06, 3, h, c, .03); B.pousse(Matrix.Translation((xm, 13.1, 0))); coppi(B, w, 1.8, .75, h, -.3); B.tire(); B.box('mat', xm, 15.4, h + .62, w, 1.9, .06, '#a85a38', 0)
        for k in range(2): q = x - w + w * (k + .5) / 2; B.box('peinture', q, 13.07, h - 1.8, .66, .05, 1.2, TR, .01); B.box('vitre_allumee' if rnd.random() < .3 else 'vitre', q, 13.03, h - 1.72, .48, .04, 1.04, '#ffc774' if rnd.random() < .3 else '#39464f', 0); [B.box('peinture', q + s * .5, 13.04, h - 1.8, .28, .04, 1.2, '#5f7a58', .006) for s in (-1, 1)]
    B.box('crepi', -14.6, 15.2, 0, 1.9, 1.9, 11.6, '#cfb994', .03); [B.box('pierre', -14.6 + q, 14.2, 11.6, .36, .2, .5, '#cfb994', .02) for q in (-.75, 0, .75)]; B.box('pierre', -14.6, 15.2, 11.3, 2.1, 2.1, .2, '#e0cda8', .02); [B.box('vitre', -14.6, 14.23, z, .34, .04, .7, '#39464f', 0) for z in (8.2, 10.1)]
def vespa(B, x, y, rot, c='#8fc1b5'):
    """un scooter, 1,7 m, tourné vers -x"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(.07, 4, 'X')); cr = '#f4ead2'; mt = '#c9ccca'
    for u in (-.58, .5): B.pousse(Matrix.Translation((u, 0, .22)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('mat', 0, 0, -.055, [(.13, 0), (.2, .0), (.22, .03), (.22, .08), (.2, .11), (.13, .11)], '#2a2826', 20); B.tour('metal', 0, 0, -.06, [(.13, 0), (.05, -.015), (.05, .135), (.13, .12)], mt, 16); B.tire()
    B.boule('peinture', -.58, 0, .34, .2, c, (1.3, .62, .8)); B.box('peinture', -.1, 0, .2, .75, .34, .07, c, .03); B.box('mat', -.1, 0, .27, .6, .26, .012, '#3a3632', .004)
    B.prisme('peinture', [(-.46, .24), (-.38, .24), (-.52, .9), (-.6, .9)], -.24, .24, c); B.boule('peinture', .42, 0, .48, .26, c, (1.5, .85, .85)); [B.boule('peinture', .5, s * .17, .42, .17, melange(c, '#ffffff', .1), (1.45, .7, .85)) for s in (-1, 1)]; B.boule('mat', .28, 0, .75, .16, '#8a4f2c', (1.9, .8, .36)); B.boule('mat', .62, 0, .77, .11, '#8a4f2c', (1.4, .9, .45))
    B.tube('peinture', [(-.53, 0, .85), (-.5, 0, 1.0)], .06, c, 10); B.boule('peinture', -.52, 0, 1.03, .09, c, (1.1, 1, .8)); B.tube('metal', [(-.4, -.3, 1.03), (-.5, -.1, 1.05), (-.5, .1, 1.05), (-.4, .3, 1.03)], .016, mt, 7); [B.tube('mat', [(-.42, s * .22, 1.035), (-.37, s * .35, 1.02)], .026, '#2a2826', 8) for s in (-1, 1)]; B.boule('lueur', -.6, 0, 1.03, .06, '#ffe6b0', (.6, 1, 1)); B.tube('metal', [(-.48, -.18, 1.05), (-.52, -.26, 1.25)], .008, mt, 5); B.boule('metal', -.52, -.27, 1.28, .06, mt, (.4, 1, .8))
    B.box('peinture', .84, 0, .5, .02, .16, .1, cr, .005); B.tube('metal', [(0, .1, .25), (.1, .2, 0)], .012, mt, 5); B.tire(); B.obstacle(x, y, .75)
def boite_rossa(B, x, y): B.box('metal', x, y, 0, .09, .09, .75, '#3a3d3f', .01); B.box('peinture', x, y, .72, .5, .34, .62, '#c4241c', .05); B.box('mat', x, y - .175, 1.16, .34, .02, .04, '#1c1714', .004); B.box('mat', x, y - .18, .82, .34, .015, .22, '#f4efe2', .006); B.texte('mat', 'POSTE', 'AbrilFatface-Regular.ttf', x, y - .19, 1.25, .08, '#fbf6ea', .36, .008); B.obstacle(x, y, .4)
def botte(B, x, y, r=.34, h=.85): B.tour('bois', x, y, 0, [(r * .8, 0), (r, h * .35), (r, h * .65), (r * .8, h), (r * .72, h), (r * .7, h - .04)], '#9a6a3e', 18); [B.tour('metal', x, y, z, [(q, 0), (q, .05)], '#4a4d50', 18) for z, q in ((h * .12, r * .9), (h * .32, r * 1.01), (h * .62, r * 1.01), (h * .84, r * .9))]
def construire(B):
    B.fumees = []; ab, lob, osb = 'AbrilFatface-Regular.ttf', 'Lobster-Regular.ttf', 'OldStandard-Bold.ttf'
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    casa(B, *e(G, 0, 0, .5), 2, '#e2a96e', dict(col='#3f5a7a', nom='Cartoleria', etal='livres', police=lob), '#5f7a58', fleurs=(1,), chem=-1)
    casa(B, *e(G, 0, .5, 1), 1, '#dccbaa', dict(col='#7a3f2a', nom='Alimentari', etal='epicerie', police=ab, or_='#fff3d0', banne=('#4f7a4a', '#fbf5e6')), '#7a4f34', 'pierre', fleurs=(0, 1))
    casa(B, *e(G, 1, 0, .46), 2, '#e8c48c', dict(col='#f1ece0', nom='Farmacia', etal='pharmacie', police=ab, or_='#2f7a55'), '#4f6b4a', fleurs=(0, 3), chem=-1, linge=True)
    scatole(B, *casa(B, *e(G, 1, .46, 1), 1, '#d99a80', dict(col='#4a2c20', nom='Cioccolateria Rosa', etal='vide', police=lob, or_='#f3d9a0', banne=('#33508c', '#f7ecd6')), '#5a3f30', fleurs=(0, 1), vigne=1))
    casa(B, *e(D, 0, 0, .54), 1, '#ecd09a', dict(col='#8a2f2a', nom='Bar Tommaso', etal='cafe', police=lob, or_='#fff3d0', banne=('#c23a2a', '#fbf5e6'), cote=-1), '#4f6b4a', fleurs=(1, 2), chem=-1)
    casa(B, *e(D, 0, .54, 1), 2, '#d9c8a8', dict(col='#3f4f3f', nom='Antichità', etal='poterie', police=osb, cote=-1), '#6b4a34', 'pierre', fleurs=(2,), vigne=1)
    casa(B, *e(D, 1, 0, .48), 1, '#e3b08a', dict(col='#e9b53a', nom='POSTE', etal='poste', police=ab, or_='#1f3f7a', cote=-1), '#5f7a58', fleurs=(0,), chem=-1)
    casa(B, *e(D, 1, .48, 1), 2, '#e9cf9c', dict(col='#2f5f8a', nom='Ceramiche', etal='poterie', police=lob, cote=-1), '#7a4f34', fleurs=(0, 3))
    trottoir(B, G, 1.6, '#d6c4a8', '#c0aa8c'); trottoir(B, D, 1.6, '#d6c4a8', '#c0aa8c'); fx, fy = FO; paves(B, -26, 26, -14, 13.4, ('#b98f74', '#c49d80', '#a98066', '#c9aa8c', '#b5937c'), .34, .17, dedans=lambda x, y: (y < 8.2 or abs(x) < 8) and math.hypot(x - fx, y - fy) > 4.0); rosace(B, fx, fy, 2.9, .36, 4, .42, lambda k, i: nuance('#e2d3b8' if (k + i // 2) % 2 else '#b57a62', .08))
    palais(B, .3, 12.4); torre(B, 6.75, 11.2); arco(B, -6.4, 11.6); fontana(B, fx, fy); colline(B); arriere(B)
    au = ('#d98a2f', '#e0a83a', '#b9632a', '#c9b04a'); arbre(B, -15.4, .5, 4.9, 1.8, au, n=2000, port='platane'); arbre(B, 15.4, -.4, 4.7, 1.8, ('#c9482a', '#d9742f', '#a83a2a', '#e0a83a'), n=2000); banc(B, -11.4, .9, 0, '#7a4f30'); banc(B, 12.2, .4, 0, '#7a4f30')
    for x, y in ((-10.8, 4.1), (4.6, 6.9), (10.1, 2.4), (15.6, 3.6), (-15.6, 2.6), (-4.0, 6.9)): reverbere(B, x, y, 3.1, '#2a2d30')
    fn = ('#c8242f', '#fbf5e6'); fanions(B, (-10.8, 4.1, 3.6), (-4.0, 6.9, 3.6), fn, .3, 14); fanions(B, (4.6, 6.9, 3.6), (10.1, 2.4, 3.6), fn, .35, 18)
    for x, y in ((8.0, 4.7), (10.6, 4.3)): table_cafe(B, x, y, '#c23a2a', '#3a3d3f')
    etal(B, -18.3, -4.6, .5, '#4f7a4a', '#fbf5e6', paniers='verdura'); etal(B, 18.4, -4.8, -.5, '#c23a2a', '#fbf5e6', paniers='frutta'); etal(B, -13.4, -3.4, .3, '#d9862f', '#fbf5e6', paniers='frutta')
    ardoise_menu(B, 6.6, 5.6, .1, 'Caffè'); vespa(B, 14.4, 3.2, -.22); boite_rossa(B, 17.9, 2.2); [botte(B, x, y) for x, y in ((-13.7, 4.7), (-13.0, 4.95))]; B.obstacle(-13.35, 4.8, .8); velo(B, -19.0, .9, 0, .7, '#c23a2a')
    for x, y, r in ((-2.5, 9.0, .3), (3.4, 9.0, .3), (-6.9, 6.1, .3), (-12.6, 5.2, .26), (-17.0, 3.2, .28), (13.2, 5.1, .28), (5.6, 7.0, .3), (19.6, .3, .28)): pot(B, x, y, r, .48, rnd.choice((('#d9402f', '#ff9a6a'), ('#f3c23c', '#ffffff'), ('#e0793a', '#c8372f'))), '#b8623c')
    for x, y in ((-5.3, 8.6), (5.9, 8.6)): B.tour('mat', x, y, 0, [(.3, 0), (.42, .45), (.46, .46), (.46, .56), (.34, .56)], '#b8623c', 16); [B.feuilles(x, y, .85 + q * .42, .3 - .055 * q, ('#3f5a3a', '#4c6a42', '#33492f'), 260, .07, e=(1, 1, 1.3)) for q in range(5)]
    for s in (-1, 1):
        B.box('pierre', s * 18, -8.6, 0, 12.8, .5, .7, '#d6c4a0', .04); B.box('pierre', s * 18, -8.6, .7, 12.9, .62, .1, '#e6d8bc', .03)
        for k in range(20): B.feuilles(s * (12 + k * .62), -9.5, .75 + rnd.uniform(0, .3), rnd.uniform(.45, .7), ('#8f9f6a', '#6f8a4a', '#a8a45a'), 220, .1, fleurs=(rnd.choice(('#d9862f', '#c8372f', '#f3c23c', '#ffffff')),), nf=130)
INFOS = dict(cle='perouse', jour=dict(az=-142, el=36, force=4.8, sol='#ffd9a0', ciel=('#7fb6de', '#fbe3bd'), amb='#b8d0e6', brume='#ecdfc8'), soir=dict(ciel=('#3a3f7a', '#f0925f'), brume='#8f6a86'), marche=[[-19, 18.5], [-7.6, 5.9]])
