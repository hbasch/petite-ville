"""Ce que partagent les quartiers où l'on se promène (edi_riviere.py, edi_parc.py) : dalles, eau, maisons, arbres et collines dessinés avec peu de triangles.
Un quartier entier tient en 100 000 triangles au plus, contre 380 000 pour la place : il se charge et s'affiche sur un téléphone."""
from kit import *
AC = '#1f3a35'
def fond(B, x0, x1, y0, y1, c='#5d554c', z=-.1, pas=3.8):
    """la terre sous les dalles, en carreaux de moins de 9 m (au-delà, ranger.py croit à la place entière)"""
    nx, ny = math.ceil((x1 - x0) / pas), math.ceil((y1 - y0) / pas); X, Y = np.linspace(x0, x1, nx + 1), np.linspace(y0, y1, ny + 1); k = nx + 1
    B.add('terre', [(x, y, z) for y in Y for x in X], [[j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i] for j in range(ny) for i in range(nx)], c)
def dalles(B, x0, x1, y0, y1, cols, l=.78, p=.52, z=0., dedans=lambda x, y: True, joint=.025):
    y, r = y0, 0
    while y < y1 - .05:
        x = x0 - (l / 2 if r % 2 else 0); h = min(p, y1 - y)
        while x < x1:
            q = l * rnd.uniform(.75, 1.3); a, b = max(x, x0), min(x + q, x1)
            if b - a > .12 and dedans((a + b) / 2, y + h / 2): B.box('pave', (a + b) / 2, y + h / 2, z - .12 + rnd.uniform(-.008, .008), b - a - joint, h - joint, .13, nuance(rnd.choice(cols), .12), .03)
            x += q
        y += h; r += 1
def mur_bloc(B, w, z0, z1, trous, col, y=0., rang=.5, long=1.4):
    """mur de grandes pierres, percé"""
    z = z0
    while z < z1 - .05:
        h = min(rang, z1 - z)
        for a, b in libres(-w / 2, w / 2, z, z + h, trous):
            x = a - rnd.uniform(0, long * .6)
            while x < b - .01:
                l = long * rnd.uniform(.6, 1.25); s, e = max(a, x), min(b, x + l); e = b if b - e < .2 else e
                if e - s > .05: B.box('pierre', (s + e) / 2, y + .12 + rnd.uniform(-.014, .014), z, e - s - .02, .24, h - .02, nuance(col, .13), 0)
                x = e if e == b else x + l
        z += h
    zs = sorted({z0, z1, *[q for t in trous for q in t[2:4] if z0 < q < z1]})
    for s, e in zip(zs, zs[1:]):
        for a, b in libres(-w / 2, w / 2, s, e, trous): B.box('mat', (a + b) / 2, y + .16, s, b - a, .2, e - s, melange(col, '#5a4a42', .4), 0)
def fenetre(B, x, z, w, h, y=0., trim='#e6d6bc', cadre='#f6f2ea', allume=.3, fleurs=None):
    vitrage(B, x, z, w, h, y + .16, allume, rideau=False)
    for s in (-1, 1): B.box('pierre', x + s * (w / 2 + .06), y + .02, z, .14, .16, h, nuance(trim, .05), 0); B.box('peinture', x + s * (w / 2 - .03), y + .12, z, .06, .06, h, cadre, 0)
    B.box('pierre', x, y, z + h, w + .3, .2, .18, nuance(trim, .05), 0); B.box('pierre', x, y - .03, z - .12, w + .34, .3, .12, nuance(trim, .05), .015)
    for q in (0, h / 2 - .025, h - .05): B.box('peinture', x, y + .11, z + q, w - .1, .06, .05, cadre, 0)
    B.box('peinture', x, y + .125, z, .035, .04, h, cadre, 0)
    if fleurs:
        B.box('bois', x, y - .16, z - .02, w + .1, .2, .16, '#5b4636', 0); [B.touffe(x + (k - 1) * w * .34, y - .18, z + .2, .17, ('#4f7d3a', '#6a9a48'), 22, .1, devant=True) for k in range(3)]
        P = np.array([(x + rnd.uniform(-.5, .5) * w, y - .3 + rnd.uniform(-.04, .04), z + rnd.uniform(.14, .38)) for _ in range(9)]); B.corolles(P, np.tile([0, -1, .5], (9, 1)), .07, fleurs)
def toit(B, w, prof, haut, z, col, y0=-.3, rang=.42, lg=1.05):
    a = math.atan2(haut, prof); L = math.hypot(haut, prof); B.pousse(Matrix.Translation((0, y0, z)) @ Matrix.Rotation(a, 4, 'X')); B.box('mat', 0, L / 2, -.12, w, L, .1, melange(col, '#2a2a2a', .5), 0)
    for r in range(int(L / rang) + 1):
        x = -w / 2 - (lg / 2 if r % 2 else 0)
        while x < w / 2:
            s, e = max(x, -w / 2), min(x + lg, w / 2)
            if e - s > .06: B.box('ardoise', (s + e) / 2, min(r * rang + rang * .6, L), rnd.uniform(0, .01), e - s - .02, rang * 1.25, .04, nuance(col, .16), 0, R=Matrix.Rotation(-.09, 3, 'X'))
            x += lg
    B.tire()
def maison(B, x0, x1, y, etages, col, nb=3, pign=0., ard='#5c6874', h0=.35, fh=2.35, trim='#ecdcc0', porte=None, colombage=False, fleurs=None, chem=1, allume=.35, rang=.5, long=1.4):
    """maison de pierre vue de face ; pign : hauteur du pignon sur la rue (0 : le toit descend vers nous) ; colombage : pans de bois dans le pignon"""
    w = x1 - x0 - .04; B.pousse(Matrix.Translation(((x0 + x1) / 2, y, 0))); H = h0 + etages * fh + .3; T = []
    for e in range(etages):
        for k in range(nb):
            x = -w / 2 + w * (k + .5) / nb; z = h0 + .6 + e * fh; T.append((x - .42, x + .42, z, z + 1.35)) if not (porte is not None and e == 0 and k == porte) else T.append((x - .5, x + .5, 0, 2.1))
    mur_bloc(B, w, 0, H, T, col, 0, rang, long); B.box('mat', 0, 3.2, 0, w, 5.9, H, melange(col, '#5a4a42', .3), 0)
    for i, (a, b, z, t) in enumerate(T):
        if z == 0: B.box('peinture', (a + b) / 2, .16, 0, .96, .06, 2.05, '#2f5f55', 0); [B.box('peinture', (a + b) / 2 + s * .22, .125, q, .34, .03, r, '#3b7468', 0) for s in (-1, 1) for q, r in ((.2, .7), (1.05, .8))]; B.boule('metal', b - .16, .1, 1.0, .035, '#d9a94a', n=1); B.box('pierre', (a + b) / 2, .0, 2.1, 1.4, .3, .22, trim, .02); B.box('pierre', (a + b) / 2, -.25, 0, 1.5, .5, .12, trim, .02)
        else: fenetre(B, (a + b) / 2, z, b - a, t - z, trim=trim, allume=allume, fleurs=fleurs if fleurs and i % 2 else None)
    for s in (-1, 1): [B.box('pierre', s * (w / 2 - .13 - .05 * (k % 2)), .02, k * .5, .28 + .1 * (k % 2), .24, .48, nuance(trim, .06), 0) for k in range(int(H / .5))]
    B.box('pierre', 0, -.02, H - .02, w + .1, .34, .14, trim, .02)
    if pign:
        P = [(-w / 2, H + .1), (w / 2, H + .1), (0, H + .1 + pign)]; n = 6
        for k in range(n): q0, q1 = k / n, (k + 1) / n; a, b = w / 2 * (1 - q0), w / 2 * (1 - q1); B.prisme('crepi' if colombage else 'pierre', [(-a, H + .1 + pign * q0), (a, H + .1 + pign * q0), (b + .001, H + .1 + pign * q1), (-b - .001, H + .1 + pign * q1)], .04, .3, nuance('#efe2c8', .03) if colombage else nuance(col, .1))
        if colombage:
            for x in np.arange(-w / 2 + .5, w / 2 - .2, .62): h = pign * (1 - abs(x) / (w / 2)); B.box('bois', x, .01, H + .1, .11, .07, h, '#5a3a2a', 0)
            for q in (0, .42): B.box('bois', 0, .005, H + .1 + pign * q, w * (1 - q), .08, .13, '#5a3a2a', 0)
        fenetre(B, 0, H + .45, .7, 1.0, -.03, trim=trim, allume=1)
        for s in (-1, 1): L = math.hypot(w / 2, pign) + .3; R = Matrix.Rotation(s * math.atan2(pign, w / 2), 3, 'Y'); B.box('ardoise', s * w / 4, 2.8, H + .12 + pign / 2, L, 6.4, .1, ard, 0, R=R); B.box('bois', s * w / 4, -.42, H + .06 + pign / 2, L, .1, .22, trim, 0, R=R)
    else:
        toit(B, w + .1, 3.0, 2.4, H + .1, ard)
        for k in range(max(1, nb - 1)):
            x = -w / 2 + w * (k + 1) / nb; B.box('mat', x, .9, H + .45, 1.0, 1.5, 1.1, trim, 0); B.pousse(Matrix.Translation((x, .13, H + .55))); fenetre(B, 0, .05, .62, .85, trim=trim, allume=allume); B.tire(); B.prisme('ardoise', [(x - .68, H + 1.5), (x + .68, H + 1.5), (x, H + 2.05)], .0, 1.9, ard)
    if chem: x = w / 2 - .7; z = H + (pign * .3 if pign else 1.5); B.box('pierre', x, 2.2, z, .9, .6, 1.7 + pign * .3, melange(col, '#8a7a68', .25), 0); B.box('pierre', x, 2.2, z + 1.7 + pign * .3, 1.05, .75, .12, trim, 0); [B.tour('mat', x + u, 2.2, z + 1.8 + pign * .3, [(.09, 0), (.075, .4)], '#c26f45', 7) for u in (-.28, 0, .28)]; p = B.m[-1] @ Vector((x, 2.2, z + 2.3 + pign * .3)); B.fumees.append([round(q, 2) for q in p])
    B.tire()
def arbre_leger(B, x, y, h=4.6, r=1.7, cols=('#6f9a3e', '#8bb34d', '#577f34', '#a4c25c'), n=640, t=.15, tronc='#6b5442', port='rond', coeur=None): arbre(B, x, y, h, r, cols, tronc, n=n, grille=False, port=port, t=t, coeur=coeur)
def saule_leger(B, x, y, h=5., r=2.2, rot=0., n=26, cols=('#8fae4a', '#a9c65e', '#74963c', '#bcd070')):
    tr = '#6a5a48'; top = Vector((x + .5 * math.cos(rot), y + .3 * math.sin(rot), h * .72)); B.tube('bois', [(x, y, -.03), (x, y, .3), (x + .1 * math.cos(rot), y, h * .35), top[:]], [.3, .2, .16, .12], tr, 8, doux=1); B.touffe(*top, r * .62, cols, 200, .17, (1, 1, .5))
    for k in range(n):
        a = k * 2.4; q = r * math.sqrt((k + .5) / n); c = top + Vector((q * math.cos(a), q * math.sin(a) * .8, (h - top.z) * (1 - (q / r) ** 2) * .9 + .1)); L = h * rnd.uniform(.38, .6) * (.5 + .5 * q / r); p = c + Vector((.35 * math.cos(a), .3 * math.sin(a), -L))
        for j in range(6): o = c.lerp(p, (j + .3) / 6); B.feuilles(*o, .22 - .016 * j, cols, 17, .125, e=(.8, .8, 1.8), plein=.2)
    B.obstacle(x, y, .4)
def herbe(B, zone, n, cols=('#6f9a46', '#85ad54', '#5b863a', '#a0c064'), h=(.1, .24), r=random.Random(4)):
    """des touffes de brins ; zone() donne un point (x, y, z) ou None"""
    V, F, C = [], [], []
    for _ in range(n):
        p = zone(r)
        if not p: continue
        x, y, z = p; c = np.array(lin(r.choice(cols))); H = r.uniform(*h)
        for _ in range(6):
            a, q, l = r.uniform(0, 6.28), r.uniform(0, .1), r.uniform(.03, .1); u, v = math.cos(a), math.sin(a); X, Y = x + u * q, y + v * q; k = len(V); V += [(X - v * .018, Y + u * .018, z), (X + v * .018, Y - u * .018, z), (X + u * l, Y + v * l, z + H * r.uniform(.7, 1.1))]; F.append([k, k + 1, k + 2]); C += [c * .55, c * .55, np.minimum(c * 1.25, 1)]
    B.add('feuille', V, F, np.array(C))
def pres(B, x0, x1, y0, y1, z, cols=('#78ac44', '#659a3a', '#92bd55'), pas=.6, graine=3):
    """de l'herbe rase : z(x, y) donne la hauteur, ou None pour un trou"""
    r = np.random.default_rng(graine); X, Y = np.arange(x0, x1 + pas * .5, pas), np.arange(y0, y1 + pas * .5, pas); k = len(X); V = []; C = []; ok = []; a, b, c = (np.array(lin(q)) for q in cols)
    for y in Y:
        for x in X: h = z(x, y); ok.append(h is not None); V.append((x, y, h or 0)); t = .5 + .3 * math.sin(x * .9 + y * .4) + .3 * math.sin(y * 1.3 - x * .35); C.append((a * (1 - t) + (b if t < .7 else c) * t) * r.uniform(.9, 1.1))
    F = [[j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i] for j in range(len(Y) - 1) for i in range(k - 1)]; F = [f for f in F if all(ok[q] for q in f)]; B.add('terre', V, np.array(F), np.clip(np.array(C), 0, 1), True)
def eau(B, x0, x1, y0, y1, z, cols=('#4d7f7c', '#8fbcb4', '#2f5a5c'), pas=.42, ecume=()):
    """la rivière coule selon x ; ecume : (x, y, rayon) où l'eau blanchit"""
    X, Y = np.arange(x0, x1 + pas, pas), np.linspace(y0, y1, max(2, round((y1 - y0) / pas)) + 1); gx, gy = np.meshgrid(X, Y); r = np.random.default_rng(5); on = (np.sin(gx * .7 + gy * 2.6) + np.sin(gx * 1.9 - gy * 3.7) + r.normal(size=gx.shape) * .5) / 3; a, b, s = (np.array(lin(q)) for q in cols)
    u = np.clip((gy - y0) / (y1 - y0), 0, 1)[..., None]; c = a * (1 - u) + b * u; bord = np.exp(-((y1 - gy) / .7) ** 2)[..., None] * .55; c = c * (1 - bord) + s * bord; c = c * (1 + .22 * on[..., None])
    for x, y, q in ecume: m = np.clip(1.15 - np.hypot(gx - x, (gy - y) * 1.2) / q, 0, 1)[..., None] * (.6 + .4 * on[..., None]); c = c * (1 - m) + np.array(lin('#f2f7f2')) * m
    n, k = gx.shape; B.add('vitre', np.stack([gx, gy, z + .015 * on], -1).reshape(-1, 3), np.array([[j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i] for j in range(n - 1) for i in range(k - 1)]), np.clip(c, 0, 1).reshape(-1, 3))
def colline(B, y0, y1, z, c1, c2, x=39., n=56, m=9, graine=2):
    """z(x, u) : la hauteur, u allant de 0 devant à 1 derrière"""
    r = np.random.default_rng(graine); V, C = [], []; a, b = np.array(lin(c1)), np.array(lin(c2))
    for j in range(m):
        for i in range(n): X = -x + 2 * x * i / (n - 1); u = j / (m - 1); V.append((X, y0 + (y1 - y0) * u, z(X, u))); C.append((a * (1 - u) + b * u) * r.uniform(.9, 1.08))
    B.add('terre', V, np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]), np.clip(np.array(C), 0, 1), True)
def rochers(B, P, c='#8d8478'):
    for x, y, z, r in P: v, f = SPH[1]; g = np.random.default_rng(int(abs(x * 97 + y * 31))); B.add('roche', v * g.uniform(.75, 1.15, (len(v), 1)) * [r * 1.2, r, r * .7] + [x, y, z], f, nuance(c, .14))
def bosquets(B, P, cols, n=60, t=.3):
    for x, y, z, r in P: B.touffe(x, y, z, r, cols, n, t, devant=True)
def rang_eau(B, x0, x1, y0, y1, trous=()):
    """la rivière arrête les pas : des ronds le long des deux rives, sauf aux passages (xa, xb, ya, yb)"""
    dans = lambda x, y, m=.0: any(a - m < x < b + m and c - m < y < d + m for a, b, c, d in trous)
    for x in np.arange(x0, x1, .85):
        for y in (y0 + .7, y1 - .7):
            if not dans(x, y, .7): B.obstacle(x, y, .7)
    for y in np.arange(y0 + .7, y1 - .6, .85):
        for a, b, c, d in trous:
            for x in (a - .7, b + .7):
                if y < d + .7: B.obstacle(x, y, .7)
    for x in np.arange(x0, x1, 1.5):
        if not dans(x, (y0 + y1) / 2, 1.5): B.obstacle(x, (y0 + y1) / 2, 1.5)
