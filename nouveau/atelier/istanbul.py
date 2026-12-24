"""Istanbul, Kuzguncuk : maisons de bois à encorbellement (cumba), grand platane, fontaine de marbre ; au fond le Bosphore, un vapur, la mosquée et le pont."""
from kit import *
G = [(-24.5, -1.6), (-16, 5.6), (-5.2, 7.4)]; D = [(5.2, 7.4), (16, 5.6), (24.5, -1.6)]; BL = '#fbf5e6'
def planches(B, w, z0, z1, trous, c, y=0.):
    """bardage : des planches couchées qui se recouvrent ; un morceau court est coupé en deux, pour garder un sommet éclairé entre deux fenêtres"""
    p = .21; n = max(1, round((z1 - z0) / p)); p = (z1 - z0) / n
    for k in range(n):
        for a, b in ((u + (v - u) * i / m, u + (v - u) * (i + 1) / m) for u, v in libres(-w / 2, w / 2, z0 + k * p, z0 + (k + 1) * p, trous) for m in (2 if v - u < 1.2 else 1,) for i in range(m)): B.box('peinture', (a + b) / 2, y + .05, z0 + k * p, b - a, .12, p + .015, nuance(c, .045), .008, R=Matrix.Rotation(.12, 3, 'X'))
def fenetre(B, x, z, w, h, volet=None, fleurs=None):
    for s in (-1, 1): B.box('peinture', x + s * (w / 2 + .045), -.05, z - .05, .1, .16, h + .1, BL, .012)
    B.box('peinture', x, -.07, z + h, w + .28, .24, .11, BL, .02); B.box('peinture', x, -.05, z + h + .13, w + .2, .16, .09, BL, .02); B.box('peinture', x, -.09, z - .13, w + .34, .28, .1, BL, .02)
    vitrage(B, x, z, w, h, .12, .25)
    for s in (-1, 1): B.box('peinture', x + s * (w / 2 - .03), .06, z, .06, .08, h, BL, .006)
    for q in (0, h * .62, h - .06): B.box('peinture', x, .06, z + q, w, .08, .055, BL, .006)
    B.box('peinture', x, .06, z, .04, .07, h, BL, .005)
    if volet:
        for s in (-1, 1): vx = x + s * (w / 2 + .34); B.box('peinture', vx, -.05, z, .38, .05, h, volet, .01); [B.box('peinture', vx, -.085, z + .07 + q * (h - .1) / 2, .26, .03, (h - .1) / 2 - .08, melange(volet, '#ffffff', .18), .01) for q in (0, 1)]
    if fleurs: jardiniere(B, x, -.24, z - .1, w + .1, fleurs, '#8a5a34')
def maison(B, a, b, etages, c, bout, volet=None, fleurs=(), chem=1, treille=None, cumba=True):
    M, w = place(*a, *b); B.pousse(M); w -= .06; h0, fh = 3.35, 2.65; haut = h0 + etages * fh + .2; wc = min(3.0, w * .52) if cumba else 0; av = .8; ww, wh = .7, 1.62
    B.box('crepi', 0, 3.7, 0, w, 6.6, haut, melange(c, '#6a5a4a', .3), .03); devanture(B, w, h0, **bout); B.box('peinture', 0, -.03, h0, w + .04, .3, .16, BL, .02)
    cote = (w - wc) / 4 + wc / 2; xs = [-cote, cote] if cumba else [-w * .27, w * .27]; tr = [(x - ww / 2, x + ww / 2, h0 + .65 + e * fh, h0 + .65 + e * fh + wh) for e in range(etages) for x in xs]
    mur(B, w, h0 + .16, haut, tr, 'crepi', c, .14); planches(B, w, h0 + .16, haut, tr, c)
    for i, (x0, x1, z0, z1) in enumerate(tr): fenetre(B, (x0 + x1) / 2, z0, ww, wh, volet if (w - wc) / 2 > 1.75 or not cumba else None, ('#e9432f', '#ff8fb0') if i in fleurs else None)
    for s in (-1, 1): B.box('peinture', s * (w / 2 - .08), -.04, h0 + .16, .18, .16, haut - h0 - .16, BL, .015)
    for e in range(1, etages): B.box('peinture', 0, -.05, h0 + e * fh + .16, w, .14, .13, BL, .015)
    if cumba:
        z0 = h0 + .32; B.pousse(Matrix.Translation((0, -av, 0))); tc = [(x - ww / 2, x + ww / 2, h0 + .65 + e * fh, h0 + .65 + e * fh + wh) for e in range(etages) for x in (-wc * .23, wc * .23)]
        mur(B, wc, z0, haut, tc, 'crepi', c, .14); planches(B, wc, z0, haut, tc, melange(c, '#ffffff', .1)); [fenetre(B, (p + q) / 2, r, ww * .92, wh) for p, q, r, _ in tc]
        for s in (-1, 1):
            B.box('peinture', s * (wc / 2 - .06), av / 2, z0, .12, av, haut - z0, nuance(c, .03), .01); B.box('peinture', s * (wc / 2 - .03), -.03, z0, .16, .16, haut - z0, BL, .015)
            for q in (-1, 1): B.prisme('peinture', [(s * (wc / 2 - .3) + q * .06, z0), (s * (wc / 2 - .3) - q * .06, z0), (s * (wc / 2 - .3) - q * .06, z0 - .1), (s * (wc / 2 - .3) + q * .06, z0 - .1)][::q], .02, av, BL)
            B.tube('peinture', [(s * (wc / 2 - .3), av * (1 - math.cos(t)) + .06, z0 - .02 - .62 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 7)], .07, BL, 8)
        B.box('peinture', 0, av / 2, z0 - .06, wc + .1, av + .1, .12, BL, .02); [B.box('peinture', 0, -.05, h0 + e * fh + .16, wc, .14, .13, BL, .015) for e in range(1, etages)]; B.tire()
    B.box('peinture', 0, -.62, haut - .02, w + .1, 1.5, .1, BL, .02); [B.box('bois', -w / 2 + .15 + k * (w - .3) / int(w / .45), -1.0, haut - .13, .08, .75, .12, '#a5784a', .01) for k in range(int(w / .45) + 1)]
    pan(B, w + .1, 2.3, 1.15, haut + .12, 'tuile', '#c0603f', -1.4); B.box('mat', 0, 1.0, haut + 1.24, w + .1, .3, .14, '#a8502f', .05); B.pousse(Matrix.Translation((0, 1.1, haut + 1.26)) @ Matrix.Rotation(-.12, 4, 'X')); B.box('mat', 0, 2, 0, w + .1, 4, .05, '#a8502f', 0); B.tire()
    if chem: s = chem; cheminee(B, s * (w / 2 - .7), 1.3, haut + .9, .6, 1.2, 2, '#b0603f', 'brique'); p = B.m[-1] @ Vector((s * (w / 2 - .7), 1.3, haut + 2.6)); B.fumees.append([round(q, 2) for q in p])
    if treille:
        for k in range(34): t = rnd.random(); B.feuilles(treille * (w / 2 - .2 - (1 - t) * rnd.uniform(0, .5) - t * rnd.uniform(0, 1.7)), -.2 - .2 * t, .5 + t * (h0 + fh * .9), .4, ('#4f7d3a', '#6a9a48', '#86b35a'), 110, .1, fleurs=('#a884d8', '#c5a6ea', '#8f6cc4'), nf=190, e=(1, .5, 1))
    B.tire()
def bosphore(B):
    """l'eau, l'autre rive, la mosquée, le pont et un vapur (tout tient dans les 40 m du décor)"""
    g = np.random.default_rng(11); X, Y = np.arange(-39, 39.5, .75), np.arange(12.2, 36, .55); gx, gy = np.meshgrid(X, Y); r = (np.sin(gx * .55 + gy * 2.3) + np.sin(gx * .21 - gy * 3.1) + g.normal(size=gx.shape) * .7) / 3; t = np.clip((gy - 12) / 24, 0, 1)
    c = np.array(lin('#2f8fa3')) * (1 - t[..., None]) + np.array(lin('#5fb3c9')) * t[..., None]; c = c * (1 + .28 * r[..., None]); c[r > .72] = lin('#dff2f2'); n, m = gx.shape
    B.add('mat', np.stack([gx, gy, np.full(gx.shape, -.05) + .03 * r], -1).reshape(-1, 3), np.array([[j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i] for j in range(n - 1) for i in range(m - 1)]), np.clip(c, 0, 1).reshape(-1, 3))
    # l'autre rive
    n, m = 60, 9; V = []
    for j in range(m):
        for i in range(n): x = -39 + 78 * i / (n - 1); u = j / (m - 1); V.append((x, 34.2 + 5.2 * u, -.1 + (3.6 + 2.2 * math.sin(x * .16 + 1.2) + .8 * math.sin(x * .47)) * min(1, u * 1.35) ** .8))
    B.add('terre', V, np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]), '#7f9f5a', True); B.box('pierre', 0, 34.1, -.1, 78, .5, .5, '#d9cdb8', .03)
    for k in range(120): x = rnd.uniform(-38, 38); u = rnd.uniform(.15, 1); B.feuilles(x, 34.6 + 4.4 * u, .4 + 3.4 * u, rnd.uniform(.5, 1.0), rnd.choice((('#6f8f45', '#87a552', '#577a3b'), ('#4f7446', '#638a52', '#40633a'), ('#d86aa8', '#e98cc0', '#c4549a'))), 170, .15)
    for k in range(54):
        x = -37 + 74 * (k + .5) / 54 + rnd.uniform(-.3, .3); y = 34.5 + rnd.random() * 3.2
        if -7.5 < x < .8: continue
        z = max(0, (y - 34.6) * 1.05); w = rnd.uniform(.9, 1.5); h = rnd.uniform(1.3, 2.3); c = nuance(rnd.choice(('#f1e0c0', '#e7b7a0', '#f5efe0', '#d98a6a', '#b9c9c4')), .06); B.box('crepi', x, y, z - .3, w, 1, h + .3, c, .02); B.prisme('mat', [(x - w / 2 - .1, z + h), (x + w / 2 + .1, z + h), (x, z + h + .5)], y - .6, y + .5, '#c0603f'); [B.box('vitre', x + s * w * .24, y - .51, z + q, .22, .03, .4, '#39464f', 0) for s in (-1, 1) for q in ((.4, 1.2) if h > 1.8 else (.5,))]
    # la mosquée sur son quai
    x, y, z = -3.2, 33.6, 0; c = '#efe6d4'; o = '#d8ccb6'; pl = '#7d8b94'; B.box('pierre', x, y, -.1, 8.4, 3.6, .6, '#d9cdb8', .04); B.box('mat', x, y + .4, .5, 4.6, 2.6, 4.4, c, .05); B.box('mat', x, y - .8, .5, 6.4, 1.2, 2.3, c, .05); B.box('mat', x, y - .8, 2.8, 6.6, 1.4, .16, o, .03); B.box('mat', x, y + .4, 4.9, 4.9, 2.9, .18, o, .03)
    arc = lambda px, pz, l, h, yy: B.prisme('vitre', [(px - l, pz), (px + l, pz)] + [(px + l * math.cos(t), pz + h + l * math.sin(t)) for t in np.linspace(0, math.pi, 9)], yy - .04, yy, '#5a6d7c')
    [arc(x + q, 3.1, .34, .9, y - .92) for q in (-1.4, 0, 1.4)]; [arc(x + q, .95, .28, .8, y - 1.42) for q in (-2.4, -1.2, 0, 1.2, 2.4)]
    B.tour('mat', x, y + .4, 5.08, [(2.0, 0), (2.0, .55), (2.1, .6)], c, 28); B.tour('mat', x, y + .4, 5.68, [(2.05 * math.cos(t), 1.75 * math.sin(t)) for t in np.linspace(0, 1.5, 14)], pl, 28); B.tour('metal', x, y + .4, 7.4, [(.12, 0), (.14, .12), (.04, .25), (.09, .4), (.02, .8)], '#d8a94a', 10)
    for s in (-1, 1):
        [B.tour('mat', x + s * 2.0, y + q, 5.0, [(.34, 0), (.34, .45), (.3, .5), (.18, .8), (.02, .95)], c, 12) for q in (-.8,)]; mx = x + s * 2.95
        B.tour('mat', mx, y + .2, .5, [(.42, 0), (.42, 3.2), (.27, 3.7), (.26, 7.0), (.46, 7.25), (.46, 7.5), (.24, 7.52), (.23, 8.7), (.3, 8.8)], c, 14); B.tour('mat', mx, y + .2, 9.3, [(.3, 0), (.02, 2.0)], pl, 14); B.tour('metal', mx, y + .2, 11.2, [(.05, 0), (.07, .15), (.01, .5)], '#d8a94a', 8)
    # le pont : deux pylônes, un tablier en légère courbe, des câbles
    p0, p1 = Vector((38, 25.5, 0)), Vector((-38, 38.5, 0)); P = lambda u, z: (p0.lerp(p1, u) + Vector((0, 0, z)))[:]; tab = lambda u: 7.6 + 1.0 * math.sin(math.pi * u); gr = '#aab4ba'; ta, tb = .2, .8; H = 15.2
    for k in range(76): a, b = Vector(P(k / 76, tab(k / 76))), Vector(P((k + 1) / 76, tab((k + 1) / 76))); m_ = (a + b) / 2; B.box('mat', m_.x, m_.y, m_.z - .2, (b - a).length + .02, 1.0, .36, gr, .02, R=Matrix.Rotation(math.atan2(b.y - a.y, b.x - a.x), 3, 'Z'))
    for u in (ta, tb):
        for s in (-.62, .62): q = P(u, 0); B.box('mat', q[0], q[1] + s, -.1, .5, .42, H + .1, '#b9c2c6', .04)
        [B.box('mat', P(u, 0)[0], P(u, 0)[1], zz, .46, 1.5, .6, '#b9c2c6', .04) for zz in (H - .7, tab(u) - .9)]
    def cable(u): return H - .2 - (H - tab(.5) - .9) * (1 - ((u - .5) / .3) ** 2) if ta <= u <= tb else (H - .2) + (tab(u) - H + .4) * (abs(u - (ta if u < ta else tb)) / .2)
    for s in (-.55, .55):
        B.tube('mat', [(P(u, cable(u))[0], P(u, cable(u))[1] + s, cable(u)) for u in np.linspace(0, 1, 61)], .075, '#8f9aa2', 6)
        for u in np.linspace(.03, .97, 48): q = P(u, 0); B.tube('mat', [(q[0], q[1] + s, tab(u) + .1), (q[0], q[1] + s, max(tab(u) + .15, cable(u)))], .025, '#9aa5ac', 4)
    # le vapur
    B.pousse(Matrix.Translation((2.6, 21.5, 0)) @ Matrix.Rotation(-.1, 4, 'Z')); co = lambda L, z: [(-L / 2, -.1), (-L / 2 + .7, -1.05), (L / 2 - 1.5, -1.05), (L / 2, 0), (L / 2 - 1.5, 1.05), (-L / 2 + .7, 1.05)]
    B.dalle('mat', co(9.4, 0), -.05, .45, '#23313c', .02); B.dalle('mat', co(9.5, 0), .45, 1.0, '#fbf8f0', .03); B.dalle('bois', co(9.2, 0), 1.0, 1.06, '#b98a55', .01); B.box('mat', -.4, 0, 1.06, 6.6, 1.7, .95, '#fbf8f0', .04); B.box('mat', -.4, 0, 2.01, 7.2, 1.95, .1, '#e9e1cf', .02); B.box('mat', -.4, 0, 2.11, 4.8, 1.5, .8, '#fbf8f0', .04); B.box('mat', -.4, 0, 2.91, 5.3, 1.75, .09, '#e9e1cf', .02); B.box('mat', 1.5, 0, 3.0, .9, 1.1, .7, '#fbf8f0', .04); B.box('vitre', 1.5, -.56, 3.2, .7, .03, .35, '#39464f', 0)
    for k in range(11): B.box('vitre_allumee' if k % 3 == 0 else 'vitre', -3.3 + k * .58, -.86, 1.35, .38, .03, .42, '#e8b060' if k % 3 == 0 else '#33434e', 0)
    for k in range(8): B.box('vitre', -2.45 + k * .58, -.76, 2.35, .38, .03, .36, '#33434e', 0)
    B.tour('mat', -.9, 0, 3.0, [(.42, 0), (.4, 1.3)], '#e9b53a', 20); B.tour('mat', -.9, 0, 4.0, [(.43, 0), (.42, .34)], '#23262b', 20); B.tube('mat', [(3.2, 0, 1.0), (3.2, 0, 3.6)], .04, '#8a5a34', 6); B.add('tissu', [(-4.4, 0, 2.2), (-5.2, .05, 2.15), (-5.2, .05, 1.7), (-4.4, 0, 1.75)], [[0, 1, 2, 3]], '#c8242f'); B.tube('mat', [(-4.4, 0, 1.0), (-4.4, 0, 2.3)], .03, '#8a5a34', 5)
    for s in (-1, 1): B.tour('peinture', s * 2.6, -1.0, 1.2, [(.13, 0), (.17, .05), (.13, .1)], '#e2572f', 12)
    p = B.m[-1] @ Vector((-.9, 0, 4.5)); B.fumees.append([round(q, 2) for q in p]); B.tire()
    for k in range(26): B.boule('mat', 2.6 - 4.9 - k * .16 + rnd.uniform(-.1, .1), 21.9 + rnd.uniform(-.35, .35) - .0 * k, 0, rnd.uniform(.08, .2), '#f2fbfb', (1.6, 1, .3), 1)
def arriere(B):
    x = -31
    while x < 31:
        w = rnd.uniform(3.2, 4.6); xm = x + w / 2; x += w
        if abs(xm) < 12.5: continue
        h = 4.2 + rnd.uniform(-.4, .8) + 1.8 * min(1, (abs(xm) - 12) / 9); c = nuance(rnd.choice(('#e9c46a', '#d98a78', '#8fb5b0', '#f1e4c8', '#a9b98a', '#c98a9a')), .05); B.box('crepi', xm, 15.6, 0, w - .08, 3, h, c, .03); B.pousse(Matrix.Translation((xm, 14.1, 0))); pan(B, w, 1.7, .9, h, 'tuile', '#b9583a', -.35); B.tire(); B.box('mat', xm, 16.2, h + .8, w, 1.9, .06, '#a8502f', 0); [B.box('peinture', x - w + w * (k + .5) / 3, 14.07, h - 1.85, .74, .05, 1.4, BL, .01) for k in range(3)]; [B.box('vitre_allumee' if rnd.random() < .3 else 'vitre', x - w + w * (k + .5) / 3, 14.03, h - 1.75, .52, .04, 1.2, '#ffc774' if rnd.random() < .3 else '#39464f', 0) for k in range(3)]
    for k in range(26): x = rnd.choice((-1, 1)) * rnd.uniform(8.5, 29); B.feuilles(x, 18.5 + rnd.uniform(-1, 2), 3 + rnd.uniform(-1, 1.6) * (abs(x) > 12) - (abs(x) < 12), rnd.uniform(1.1, 1.8), rnd.choice((('#6f8f45', '#87a552', '#577a3b'), ('#4f7446', '#638a52', '#40633a'), ('#d86aa8', '#e98cc0', '#c4549a'))), 900, .13)
def cesme(B, x, y):
    """fontaine de quartier : marbre, arc brisé et carreaux d'Iznik"""
    m = '#ece4d6'; f = '#cfc3ae'; B.box('pierre', x, y + .1, 0, 3.0, 1.9, .14, f, .02); B.box('pierre', x, y + .4, .14, 2.4, .9, 2.7, m, .03); [B.box('pierre', x + s * 1.12, y - .1, .14, .26, .26, 2.6, m, .03) for s in (-1, 1)]; B.box('pierre', x, y + .25, 2.8, 2.9, 1.4, .16, f, .03); B.box('pierre', x, y + .3, 2.96, 2.5, 1.1, .2, m, .03)
    ogive = lambda r, h, z: [(x - r, z), (x + r, z)] + [(x + r * math.cos(t), z + h + r * 1.15 * math.sin(t)) for t in np.linspace(0, math.pi, 15)]
    B.prisme('peinture', ogive(.86, 1.05, .75), y - .1, y - .05, f); B.prisme('peinture', ogive(.74, 1.05, .8), y - .14, y - .1, '#f6f2e8')
    for i in range(5):
        for j in range(5):
            u, v = -.52 + i * .26, 1.02 + j * .26
            if u * u + max(0, v - 1.75) ** 2 < .42: B.box('peinture', x + u, y - .15, v - .11, .235, .02, .235, ('#1f6f9a', '#eef4f2')[(i + j) % 2], .006); B.boule('peinture', x + u, y - .163, v, .05, ('#eef4f2', '#c8372f')[(i + j) % 2], (1, .25, 1), 1)
    B.box('pierre', x, y - .42, .14, 1.7, .62, .55, m, .04); B.box('mat', x, y - .42, .67, 1.4, .4, .04, '#4aa3b5', 0); B.tube('metal', [(x, y - .12, 1.0), (x, y - .3, 1.02), (x, y - .36, .94)], .03, '#d8a94a', 8); B.tour('mat', x, y + .3, 3.16, [(1.0, 0), (.8, .25), (.4, .5), (.06, .62)], '#7d8b94', 8, False); B.tour('metal', x, y + .3, 3.76, [(.06, 0), (.08, .1), (.01, .4)], '#d8a94a', 8)
    for q in (-1.0, 0, 1.0): B.obstacle(x + q, y - .1, .75)
def table_basse(B, x, y, c, n=3, dec=.4):
    """petite table ronde, tabourets bas en paille, verres de thé"""
    B.tour('metal', x, y, .5, [(.4, 0), (.43, .03), (.4, .035)], '#c98a3a', 22); [B.tube('bois', [(x + .24 * math.cos(a), y + .24 * math.sin(a), 0), (x - .16 * math.cos(a), y - .16 * math.sin(a), .5)], .02, '#6d4527', 6) for a in (.5, 2.1, 3.7, 5.3)]
    for k in range(n):
        a = dec + k * 2 * math.pi / n; u, v = x + .8 * math.cos(a), y + .8 * math.sin(a); B.box('bois', u, v, .34, .36, .36, .05, c, .015); B.box('tissu', u, v, .385, .3, .3, .03, '#e3c27a', .01); [B.box('bois', u + p * .14, v + q * .14, 0, .05, .05, .35, c, .008) for p in (-1, 1) for q in (-1, 1)]
        p, q = x + .22 * math.cos(a), y + .22 * math.sin(a); B.tour('peinture', p, q, .537, [(.06, 0), (.065, .01)], '#fbf6ea', 12); B.tour('peinture', p, q, .547, [(.024, 0), (.03, .03), (.021, .06), (.032, .1)], '#b8401f', 10)
    B.obstacle(x, y, .95)
def construire(B):
    B.fumees = []; ab, lob, osb = 'AbrilFatface-Regular.ttf', 'Lobster-Regular.ttf', 'OldStandard-Bold.ttf'
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    maison(B, *e(G, 0, 0, .5), 2, '#8fb5b0', dict(col='#2f5f6a', nom='Kitabevi', etal='livres', police=osb), fleurs=(0,))
    maison(B, *e(G, 0, .5, 1), 1, '#f0c25a', dict(col='#4f7a3a', nom='Manav', etal='epicerie', police=lob, or_='#fff3d0', banne=('#4f7a3a', '#fbf5e6')), fleurs=(0, 1), chem=-1)
    maison(B, *e(G, 1, 0, .46), 2, '#e79a8a', dict(col='#f1ece0', nom='Eczane', etal='pharmacie', police=ab, or_='#b3262e'), fleurs=(1, 2))
    maison(B, *e(G, 1, .46, 1), 1, '#c9584a', dict(col='#1f5a50', nom='Çınaraltı', etal='the', police=lob, or_='#ffe9b0', banne=('#c23a2a', '#fbf5e6')), fleurs=(0, 1), chem=-1, treille=1)
    maison(B, *e(D, 0, 0, .52), 1, '#f3e3b8', dict(col='#b8622f', nom='Tahsin Usta', etal='pain', police=lob, or_='#fff3d0', banne=('#d9862f', '#fbf5e6')), fleurs=(0, 1), treille=-1)
    maison(B, *e(D, 0, .52, 1), 2, '#9ab8d6', dict(col='#6a3f6a', nom='Foto Figen', etal='galerie', police=ab, cote=-1), fleurs=(1, 2), chem=-1)
    maison(B, *e(D, 1, 0, .48), 1, '#e9d9bd', dict(col='#e9b53a', nom='PTT', etal='poste', police=ab, or_='#1f4f8a', cote=-1), fleurs=(0,))
    maison(B, *e(D, 1, .48, 1), 2, '#a9bf8a', dict(col='#5a3826', nom='Antika', etal='poterie', police=osb, cote=-1), fleurs=(0, 3), chem=-1)
    trottoir(B, G, 1.6, '#d2c8b6', '#a9a196'); trottoir(B, D, 1.6, '#d2c8b6', '#a9a196'); fx, fy = 5.0, 2.6; paves(B, -26, 26, -14, 11.7, ('#9c958c', '#aca498', '#8c8883', '#b8ab98', '#a39a94'), .3, .22, dedans=lambda x, y: y < 8.2 or abs(x) < 7.5)
    B.box('pierre', 0, 12.0, -.1, 26, .55, .3, '#d9cdb8', .03); [B.tour('metal', x, 11.95, .2, [(.13, 0), (.11, .1), (.09, .4), (.15, .48), (.1, .58)], '#2f3b40', 12) for x in np.linspace(-6, 6, 7)]; [B.tube('metal', [(x + t * 2, 11.95, .62 - .22 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 9)], .025, '#2f3b40', 5) for x in np.linspace(-6, 4, 6)]
    bosphore(B); arriere(B); cesme(B, fx, fy)
    # le platane et le jardin de thé
    px, py = -5.6, 2.4; pt = ('#7fa64a', '#97bb5c', '#64883a', '#b3cc6e'); B.tour('bois', px, py, 0, [(.72, 0), (.5, .3), (.42, 1.0), (.4, 2.2), (.3, 3.4)], '#9a8a72', 14); [B.boule('mat', px + .4 * math.cos(a), py + .4 * math.sin(a), h, .14, rnd.choice(('#cfc3a4', '#7f7058')), (1, 1, 1.5), 1) for a, h in ((-1.6, .9), (-2.2, 1.6), (-1.1, 1.5), (-1.8, 2.3), (-.8, 2.1))]; arbre(B, px, py, 6.6, 2.7, pt, tronc='#9a8a72', n=3600, grille=False); B.obstacle(px, py, .8)
    B.tour('pierre', px, py, 0, [(1.15, 0), (1.15, .32), (.95, .33), (.95, .2)], '#cfc3ae', 16, False); B.obstacle(px, py, 1.15)
    for x, y, c in ((-8.6, 2.2, '#c23a2a'), (-7.6, 4.4, '#2f7a86'), (-3.0, 4.6, '#c23a2a'), (-10.6, 3.9, '#d9962b')): table_basse(B, x, y, c)
    B.box('bois', -1.6, 6.15, 0, 1.5, .6, .8, '#7a4f30', .02); B.box('tissu', -1.6, 6.13, .8, 1.6, .7, .03, '#c23a2a', .01); B.box('tissu', -1.6, 5.78, .5, 1.6, .02, .32, '#c23a2a', .004); [B.tour('peinture', -1.2 + k * .13, 6.0, .83, [(.024, 0), (.03, .03), (.021, .06), (.032, .1)], '#dfe9e6', 10) for k in range(5)]; B.obstacle(-1.6, 6.1, .8); theiere(B, -1.95, 6.05, .83, '#f3ead8')
    er = ('#d86aa8', '#e98cc0', '#c4549a', '#f0a8d0'); arbre(B, 14.0, 1.1, 4.9, 1.9, er, n=2000); arbre(B, -13.6, .9, 4.6, 1.7, er, n=1800); banc(B, 14.0, -.3, 0, '#2f6b6a'); banc(B, -13.6, -.5, 0, '#2f6b6a')
    for x, y in ((-10.0, 5.1), (2.6, 6.6), (7.5, 5.0), (15.0, 4.1), (-16.2, 1.6)): reverbere(B, x, y, 3.1, '#26383c')
    fn = ('#c8372f', '#fbf5e6', '#1f7f8f', '#e9b53a'); fanions(B, (-10.0, 5.1, 3.6), (2.6, 6.6, 3.6), fn, .4, 24); fanions(B, (2.6, 6.6, 3.6), (7.5, 5.0, 3.6), fn, .4, 14)
    etal(B, 18.6, -5.0, -.5, '#1f7f8f', '#fbf5e6'); etal(B, -17.0, -2.6, .55, '#4f7a3a', '#fbf5e6')
    # la charrette à simit
    sx, sy = 7.5, .1; B.box('bois', sx, sy, .55, 1.2, .62, .5, '#c8372f', .02); B.box('peinture', sx, sy - .32, .68, 1.0, .02, .22, '#f3c23c', .004); B.texte('mat', 'SİMİT', ab, sx, sy - .34, .79, .15, '#8a1f1a', .8, .01); B.box('vitre', sx, sy + .1, 1.05, 1.1, .3, .02, '#8fb0b8', 0); [B.box('bois', sx + s * .56, sy + q, 1.05, .05, .05, .85, '#c8372f', .008) for s in (-1, 1) for q in (-.27, .27)]; B.box('bois', sx, sy, 1.9, 1.35, .8, .07, '#f3c23c', .02)
    for k in range(4):
        for j in range(3): B.tour('mat', sx - .42 + k * .28, sy - .1 + .14 * (j % 2), 1.08 + j * .075, [(.07, .0), (.12, .0), (.135, .03), (.12, .065), (.07, .065), (.055, .03), (.07, 0)], nuance('#b9702f', .12), 14)
    for s in (-1, 1): B.pousse(Matrix.Translation((sx + s * .42, sy - .36, .34)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('bois', 0, 0, -.03, [(.3, 0), (.34, 0), (.34, .06), (.3, .06), (.3, 0)], '#3a2a20', 20, False); [B.tube('bois', [(-.3 * math.cos(a), -.3 * math.sin(a), 0), (.3 * math.cos(a), .3 * math.sin(a), 0)], .015, '#e9c46a', 5) for a in np.linspace(0, math.pi, 5)[:-1]]; B.tire()
    B.obstacle(sx, sy, .95)
    ardoise_menu(B, -4.6, 5.9, .1, 'Çay'); ardoise_menu(B, 9.7, 5.5, -.1, 'Börek'); velo(B, 13.6, 4.4, 0, -.25, '#1f7f8f'); boite = (17.8, 2.4); B.box('peinture', *boite, .5, .5, .4, .75, '#e9b53a', .04); B.box('metal', *boite, 0, .08, .08, .5, '#3a3d3f', .01); B.texte('mat', 'PTT', ab, boite[0], boite[1] - .21, .85, .16, '#1f4f8a', .4, .01); B.obstacle(*boite, .4)
    for x, y in ((-5.6, 6.2), (5.7, 6.2), (-15.6, 3.6), (-19.4, .4), (11.2, 5.0), (19.6, .2), (3.6, 7.6), (-3.6, 7.7)): pot(B, x, y, .29, .46, rnd.choice((('#e9432f', '#ff8fb0'), ('#e98cc0', '#ffffff'), ('#c8372f', '#f3c23c'))), rnd.choice(('#b8623c', '#1f7f8f', '#d9cdb8')))
    for s in (-1, 1):
        B.box('pierre', s * 18, -8.6, 0, 12.8, .5, .7, '#cfc3ae', .04); B.box('pierre', s * 18, -8.6, .7, 12.9, .62, .1, '#e6dccb', .03)
        for k in range(20): B.feuilles(s * (12 + k * .62), -9.5, .75 + rnd.uniform(0, .3), rnd.uniform(.45, .7), ('#5c8c45', '#7bab57', '#4a7638'), 220, .1, fleurs=(rnd.choice(('#d86aa8', '#c8372f', '#f3c23c', '#ffffff')),), nf=150)
INFOS = dict(cle='istanbul', jour=dict(az=-146, el=40, force=4.8, sol='#ffe0b0', ciel=('#7dbbe0', '#fbe6c8'), amb='#b4d2ea', brume='#e9e4d8'), soir=dict(ciel=('#34407c', '#f59a6c'), brume='#8f7096'), marche=[[-19, 18.5], [-7.6, 5.9]])
