"""Le mobilier propre à une ville : fontaines, kiosque, cabine, boîtes aux lettres, colonne, charrette… Chaque ville appelle les siens ; le mobilier commun (étals, arbres, pots, tables) est dans kit.py.
Planche de contrôle : python cuire.py rue <dossier> 24, python ranger.py <dossier> rue ../maisons/_rue, puis essais/objets.js <dossier> pieces _rue (voir rue.py)."""
from kit import *
OR = '#c9973f'; EAU = '#dff0f4'; FACE = Matrix.Rotation(math.pi / 2, 4, 'X')   # FACE : un tour couché, face vers -y
def ecailles(B, mat, x, y, z, prof, rangs, n, c1, c2, h=.12, bosse=.012):
    """rangs d'écailles posées sur un tour : prof (r,z), rangs de n écailles arrondies qui se recouvrent"""
    P = [np.array(p, float) for p in lisse_(prof, 4)]; s = np.concatenate([[0], np.cumsum([np.linalg.norm(b - a) for a, b in zip(P, P[1:])])]); at = lambda t: np.array([np.interp(t, s, [p[i] for p in P]) for i in (0, 1)]); V, F, C = [], [], []
    for k in range(rangs):
        t0 = s[-1] * k / rangs; t1 = min(s[-1], t0 + s[-1] / rangs * 1.35)
        for i in range(n):
            a, w = (i + .5 * (k % 2)) * 2 * math.pi / n, math.pi / n * .98; m = len(V); c = np.array(nuance(melange(c1, c2, k / max(1, rangs - 1)), .1))
            for u, t, d in ((0, 0, 1), (-.62, .22, .8), (-1, .55, .5), (-.9, 1, 0), (.9, 1, 0), (1, .55, .5), (.62, .22, .8)): r, h_ = at(t0 + (t1 - t0) * t); q = a + u * w; r += bosse * (.4 + d); V.append((x + r * math.cos(q), y + r * math.sin(q), z + h_ + bosse * .3)); C.append(np.minimum(c * (.78 + .4 * d), 1))
            F.append([m, m + 6, m + 5, m + 4, m + 3, m + 2, m + 1])
    B.add(mat, np.array(V), F, np.array(C))
def pans(B, mat, x, y, prof, n, cols, a0=0.):
    """toit à n pans : chaque pan a sa couleur et ses arêtes vives"""
    for i in range(n):
        a, b = a0 + i * 2 * math.pi / n, a0 + (i + 1) * 2 * math.pi / n; v = [(x + r * math.cos(t), y + r * math.sin(t), z) for r, z in prof for t in (a, b)]; B.add(mat, v, [[2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2] for k in range(len(prof) - 1)], cols[i % len(cols)])
def jet(B, P, r=.018): B.tube('peinture', P, [r * .7, *[r] * (len(P) - 2), r * 1.5], EAU, 7, doux=3); x, y, z = P[-1]; [B.tore('peinture', x, y, z + .004, q, .008, EAU, 14, 4) for q in (.05, .1)]
def rosette(B, x, y, z, r, c1, c2, n=28, mat='feuille', pointe=1.):
    """boule d'écailles pointues (artichaut, chardon)"""
    V, F, C = [], [], []; B.boule(mat, x, y, z, r * .86, melange(c1, c2, .3), n=2)
    for k in range(n):
        t, a = math.acos(1 - 2 * (k + .5) / n), k * 2.4; o = np.array([math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)]); s = np.array([-math.sin(a), math.cos(a), 0]); m = np.cross(o, s); l = r * .62; P = np.array([x, y, z]) + o * r * .88; q = np.array(nuance(melange(c1, c2, k / n), .1)); i = len(V)
        V += [P - m * l * .6, P - s * l * .5 + o * r * .06, P + m * l * .75 * pointe + o * r * .2, P + s * l * .5 + o * r * .06]; F.append([i, i + 1, i + 2, i + 3]); C += [q * .65, q, np.minimum(q * 1.3, 1), q]
    B.add(mat, np.array(V), F, np.array(C))

# ---------------------------------------------------------------- Édimbourg
def fontaine_chardon(B, x, y):
    """bassin à huit pans, fût cannelé, vasque festonnée, et le chardon d'Écosse"""
    p, clair, fonce = '#cdbd9f', '#e2d6c0', '#b3a385'; B.tour('pierre', x, y, 0, [(1.75, 0), (1.75, .14), (1.45, .15), (1.45, .55), (1.55, .58), (1.55, .7), (1.3, .7), (1.3, .5)], p, 8, False); B.tour('vitre', x, y, .56, [(1.32, 0), (1.3, .01)], '#5f8f98', 24)
    for k in range(8):
        a = (k + .5) * math.pi / 4; B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z')); q = -1.45 * math.cos(math.pi / 8)
        B.box('pierre', 0, q, .2, .86, .05, .3, clair, .02); B.box('pierre', 0, q - .02, .245, .72, .04, .21, p, .015); B.pousse(Matrix.Translation((0, q - .035, .35)) @ FACE); B.tour('pierre', 0, 0, 0, [(.075, 0), (.06, .02), (0, .03)], clair, 14); B.tire(); B.tire()
        a = k * math.pi / 4; B.box('pierre', x + 1.47 * math.cos(a), y + 1.47 * math.sin(a), .14, .17, .17, .6, clair, .025, R=Matrix.Rotation(a, 3, 'Z')); B.boule('pierre', x + 1.47 * math.cos(a), y + 1.47 * math.sin(a), .79, .085, clair)
    B.tour('pierre', x, y, .3, [(.46, 0), (.46, .34), (.4, .38), (.4, .46), (.33, .5)], [fonce, p, clair, clair, p], 24)
    B.tour('pierre', x, y, .8, [(.29, 0), (.25, .1), (.225, .5), (.25, .84)], [p, p, clair, clair], 36, cote=lambda a: 1 - .10 * max(0, math.cos(12 * a))); B.tour('pierre', x, y, 1.62, [(.26, 0), (.31, .03), (.31, .07), (.26, .1)], clair, 24)
    B.tour('pierre', x, y, 1.7, [(.26, 0), (.5, .06), (.72, .16), (.78, .25), (.74, .27), (.62, .2), (0, .17)], [fonce, p, p, clair, clair, p, p], 48, cote=lambda a: 1 + .045 * math.cos(12 * a), rond=1, fonds=False); B.tour('vitre', x, y, 1.915, [(.66, 0), (0, .005)], '#7fb0ba', 24, fonds=False)
    for k in range(8): a = k * math.pi / 4 + .13; c, s = math.cos(a), math.sin(a); jet(B, [(x + .77 * c, y + .77 * s, 1.95), (x + .88 * c, y + .88 * s, 1.88), (x + .98 * c, y + .98 * s, 1.45), (x + 1.03 * c, y + 1.03 * s, .58)])
    B.tour('pierre', x, y, 1.9, [(.17, 0), (.12, .1), (.1, .42), (.16, .5), (.36, .58), (.4, .65), (.36, .66), (0, .6)], [p, p, clair, clair, p, clair, clair, p], 24, rond=1, fonds=False)
    for k in range(4): a = k * math.pi / 2 + .5; c, s = math.cos(a), math.sin(a); jet(B, [(x + .39 * c, y + .39 * s, 2.55), (x + .47 * c, y + .47 * s, 2.5), (x + .53 * c, y + .53 * s, 2.25), (x + .55 * c, y + .55 * s, 1.93)], .013)
    # le chardon : tige, deux feuilles dentées, calice d'écailles, houppe
    v1, v2 = '#3f6a45', '#86a868'; B.tour('mat', x, y, 2.5, [(.07, 0), (.045, .1), (.06, .22)], v1, 12)
    for a in (-2.6, -.5, 1.4): c, s = math.cos(a), math.sin(a); B.add('mat', [(x + .05 * c, y + .05 * s, 2.55), (x + .2 * c - .07 * s, y + .2 * s + .07 * c, 2.66), (x + .26 * c - .02 * s, y + .26 * s + .02 * c, 2.68), (x + .34 * c - .06 * s, y + .34 * s + .06 * c, 2.74), (x + .46 * c, y + .46 * s, 2.72), (x + .34 * c + .06 * s, y + .34 * s - .06 * c, 2.74), (x + .26 * c + .02 * s, y + .26 * s - .02 * c, 2.68), (x + .2 * c + .07 * s, y + .2 * s - .07 * c, 2.66)], [[0, 7, 6, 2, 1], [6, 5, 4, 3, 2]], v2)
    rosette(B, x, y, 2.9, .2, v2, v1, 34, 'mat', 1.25); B.tour('mat', x, y, 3.02, [(.1, 0), (.12, .06), (.17, .2), (.215, .36), (.17, .37), (0, .33)], ['#7a4a9a', '#8a5ab0', '#a878cc', '#c9a0e4', '#b088d4', '#9a6cc0'], 30, cote=lambda a: 1 + .13 * math.cos(10 * a), fonds=False)
    B.tour('mat', x, y, 3.3, [(.1, 0), (.12, .16), (0, .14)], ['#a878cc', '#d4b0ea', '#c49adf'], 20, cote=lambda a: 1 + .16 * math.cos(10 * a), fonds=False)
def cabine(B, x, y, z=.1):
    """la cabine rouge : trois faces de carreaux, toit bombé, couronne ; la lumière reste allumée"""
    r, r2, no = '#c4241c', '#d63a2c', '#1d1a1a'; L = .9; B.pousse(Matrix.Translation((x, y, z))); B.box('mat', 0, 0, 0, L + .06, L + .06, .09, no, .015); q = L / 2 - .055
    for u in (-1, 1): [B.box('peinture', u * q, v * q, .09, .11, .11, 1.98, r, .015) for v in (-1, 1)]
    B.box('peinture', 0, .3, .09, .7, .03, 1.96, '#8f1a16', 0); B.box('mat', 0, .27, .4, .7, .03, 1.62, '#ecdcb8', 0); B.box('mat', 0, 0, .1, .8, .8, .02, '#6a5a4a', 0); B.box('peinture', 0, 0, 2.085, .905, .905, .135, r2, 0); B.box('mat', 0, .245, 1.5, .4, .02, .22, '#3f6f9a', .004); B.box('peinture', 0, .2, .96, .6, .16, .03, '#8f1a16', .006); B.box('peinture', .02, .22, 1.02, .24, .12, .36, '#2a2f36', .02); B.tube('mat', [(-.05, .13, 1.36), (-.02, .12, 1.4), (.06, .12, 1.4), (.09, .13, 1.36)], .02, '#15171a', 7, doux=1)
    for a in (0, -math.pi / 2, math.pi / 2):
        B.pousse(Matrix.Rotation(a, 4, 'Z')); f = -L / 2 + .035; B.box('peinture', 0, f, .09, .7, .05, .34, r, .01); B.box('peinture', 0, f - .03, .15, .54, .02, .2, r2, .01);
        [B.box('peinture', u, f, .43, .05, .045, 1.52, r, .008) for u in (-.325, .325)]; [B.box('peinture', u, f - .004, .43, .02, .035, 1.52, r2, .003) for u in (-.165, .165)]; [B.box('peinture', 0, f - .002, .43 + 1.5 * k / 8, .64, .035, .022, r2, .003) for k in range(9)]
        B.box('peinture', 0, f - .01, 1.95, .72, .06, .1, r, .01); B.box('mat', 0, -L / 2 - .008, 2.09, .74, .03, .13, '#fbf3e4', .006); B.box('peinture', 0, -L / 2 + .02, 2.05, L + .03, .08, .03, r2, .008); B.box('peinture', 0, -L / 2 + .02, 2.225, L + .05, .1, .035, r2, .01)
        t = np.linspace(-1, 1, 11); B.prisme('peinture', [(u * .47, 2.26 + .11 * (1 - u * u)) for u in t] + [(.47, 2.25), (-.47, 2.25)], -L / 2 - .025, -L / 2 + .06, r)
        B.box('metal', 0, -L / 2 - .035, 2.285, .11, .015, .018, OR, .003); [B.boule('metal', u, -L / 2 - .035, 2.315 + .008 * (u == 0), .014, OR, n=1) for u in (-.04, 0, .04)]
        if not a: B.texte('mat', 'TELEPHONE', 'OldStandard-Bold.ttf', 0, -L / 2 - .025, 2.155, .085, no, .66, .004, 1); B.box('metal', .27, f - .05, .98, .02, .04, .16, OR, .006)
        B.tire()
    n = 9; g = np.linspace(-1, 1, n); B.add('peinture', [(.46 * u, .46 * v, 2.255 + .11 * (1 - u * u) + .11 * (1 - v * v)) for v in g for u in g], [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(n - 1) for i in range(n - 1)], r2, True)
    B.lampe(0, 0, 1.9, 12, '#ffd08a', .15); B.tire(); B.obstacle(x, y - .05, .75)
def boite_lettres(B, x, y, z=0):
    """la boîte cylindrique anglaise"""
    r, r2, no = '#c4241c', '#d8382c', '#1c1a1b'; B.tour('peinture', x, y, z, [(.27, 0), (.27, .05), (.25, .07), (.25, .24), (.235, .27)], no, 24); B.tour('peinture', x, y, z + .27, [(.225, 0), (.215, .03), (.215, 1.0), (.235, 1.03), (.235, 1.07), (.215, 1.1), (.215, 1.2)], r, 24, fonds=False)
    B.tour('peinture', x, y, z + 1.4, [(.2, -.03), (.29, -.01), (.3, .03), (.285, .07), (.2, .15), (.07, .19), (0, .195)], [r, r2, r2, r2, r2, r2, r2], 24, fonds=False); B.boule('peinture', x, y, z + 1.6, .04, r2, (1, 1, .6))
    B.pousse(Matrix.Translation((x, y, z))); B.box('mat', 0, -.2, 1.13, .24, .05, .035, no, .004); B.box('peinture', 0, -.225, 1.172, .28, .06, .025, r2, .01)
    a = np.linspace(-.55, .55, 9); F = lambda R, z0, z1, c, m='peinture': B.add(m, [(R * math.sin(t), -R * math.cos(t), h) for h in (z0, z1) for t in a], [[i, i + 1, i + 10, i + 9] for i in range(8)], c, True); F(.222, .36, 1.06, r2); [B.box('peinture', .222 * math.sin(t), -.222 * math.cos(t), .35, .014, .014, .72, '#8f1a16', 0) for t in (-.63, .63)]; [B.tube('peinture', [(.224 * math.sin(t), -.224 * math.cos(t), h) for t in a], .007, '#8f1a16', 5) for h in (.349, 1.071)]
    B.box('mat', 0, -.226, .72, .15, .012, .2, '#fbf6ea', .004); [B.box('mat', 0, -.233, .76 + .03 * k, .1 - .02 * (k % 2), .003, .008, '#5a5f66', 0) for k in range(5)]; B.box('metal', 0, -.228, .5, .06, .014, .08, OR, .004); [B.boule('metal', u, -.234, .6, .012, OR, n=1) for u in (-.03, 0, .03)]; B.tire(); B.obstacle(x, y, .4)
def tonneau(B, x, y, h=.72):
    """seize douelles de deux bois, cerclées de fer, le fond en creux"""
    n = 16; P = [(.235, 0), (.275, h * .22), (.295, h * .5), (.275, h * .78), (.235, h)]
    for i in range(n): a, b = (i + .03) * 2 * math.pi / n, (i + .97) * 2 * math.pi / n; B.add('bois', [(x + r * math.cos(t), y + r * math.sin(t), z) for r, z in P for t in (a, (a + b) / 2, b)], [[3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3] for k in range(4) for j in range(2)], nuance(('#8a5a34', '#a06c42')[i % 2], .12), True)
    B.tour('bois', x, y, 0, [(.225, .01), (.265, h * .22), (.285, h * .5), (.265, h * .78), (.225, h - .01)], '#3a2416', 16, fonds=False); B.tour('bois', x, y, h, [(.238, -.004), (.236, .008), (.212, .008), (.21, -.03)], '#a87448', 20, fonds=False); B.tour('bois', x, y, h - .03, [(.215, 0), (0, .002)], '#7a4e2e', 16, fonds=False); [B.box('bois', x, y + q, h - .03, 2 * math.sqrt(.21 ** 2 - q * q) - .01, .064, .01, nuance('#8f6038', .12), 0) for q in (-.14, -.07, 0, .07, .14)]
    for q, r in ((.08, .252), (.3, .286), (.68, .286), (.9, .252)): B.tour('metal', x, y, h * q, [(r, 0), (r + .01, .004), (r + .01, .038), (r, .042)], '#3f4448', 20, fonds=False)
    B.obstacle(x, y, .4)

# ---------------------------------------------------------------- Coyoacán
def kiosque(B, x, y):
    f, or_, bl, cr = '#1f5f52', '#f3c23c', '#2f6fb0', '#f7efe0'; B.tour('pierre', x, y, 0, [(1.95, 0), (1.95, .5), (2.05, .52), (2.05, .62), (0, .62)], '#d8b48c', 8, False); a8 = math.pi / 8
    for k in range(8):   # soubassement à carreaux
        a = k * math.pi / 4 + math.pi / 8
        if abs((a + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < .1: continue
        B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z')); R = 1.95 * math.cos(math.pi / 8); [B.box('peinture', -.6 + i * .2, -R - .008, .12, .17, .02, .17, (bl, or_, cr)[i % 3], .005, R=None) for i in range(7)]; [B.box('peinture', -.6 + i * .2, -R - .008, .3, .17, .02, .17, (cr, bl, or_)[i % 3], .005) for i in range(7)]; B.tire()
    for k in range(4):
        h = .62 - .155 * k; Y = y - 1.78 - .26 * k; B.box('pierre', x, Y - .1, 0, 1.35, .5, h - .03, '#c9a57c', .01); B.box('pierre', x, Y - .1, h - .035, 1.42, .54, .035, cr, .012); [B.box('peinture', x - .6 + i * .15, Y - .352, h - .145, .135, .012, .1, (bl, cr)[i % 2], .003) for i in range(9)]
    P = [(x + 1.75 * math.cos(a8 + k * math.pi / 4), y + 1.75 * math.sin(a8 + k * math.pi / 4)) for k in range(8)]
    for k, (u, v) in enumerate(P):
        B.tour('metal', u, v, .62, [(.1, 0), (.1, .06), (.06, .1), (.045, .2), (.042, 1.8), (.07, 1.84), (.05, 1.88), (.11, 2.08)], f, 12); [B.tore('metal', u, v, z, .05, .012, or_, 12, 5) for z in (.86, 2.42)]; x2, y2 = P[(k + 1) % 8]; L = lambda t, z: (u + (x2 - u) * t, v + (y2 - v) * t, z)
        if k != 5: [B.tube('metal', [L(0, .62 + q), L(1, .62 + q)], .02, f, 6) for q in (.13, .72)]; [B.tube('metal', [L(t, .75), L(t, 1.34)], .011, f, 5) for t in np.linspace(.08, .92, 9)]
        B.tube('metal', [L(t, 2.62 - .26 * abs(2 * t - 1) ** 2.2) for t in np.linspace(0, 1, 11)], .028, f, 6); [B.tube('metal', [L(t0 + .1 * s * math.cos(q), 2.52 + .09 * math.sin(q)) for q in np.linspace(-.6, 4.2, 9)], .011, f, 5) for t0, s in ((.14, 1), (.86, -1))]
    prof = [(2.18, 2.74), (1.72, 3.02), (1.2, 3.42), (.62, 3.74), (.42, 3.8)]; pans(B, 'peinture', x, y, prof, 8, ('#b23e24', '#ea9560'), a8); B.tour('mat', x, y, 2.7, [(2.1, 0), (0, .02)], '#e9cfa4', 8, False); pans(B, 'peinture', x, y, [(2.2, 2.64), (2.22, 2.75)], 8, (cr,), a8)
    for k in range(8):
        a = a8 + k * math.pi / 4; B.tube('peinture', [(x + (r + .01) * math.cos(a), y + (r + .01) * math.sin(a), z + .01) for r, z in prof], .036, or_, 7); B.boule('metal', x + 2.22 * math.cos(a), y + 2.22 * math.sin(a), 2.74, .055, or_)
        B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a + math.pi / 8 + math.pi / 2, 4, 'Z')); R = 2.2 * math.cos(math.pi / 8); W = 2 * 2.2 * math.sin(math.pi / 8) / 6
        for i in range(6): c = -W * 3 + W * (i + .5); B.prisme('peinture', [(c - W * .5, 2.66), (c + W * .5, 2.66), (c + W * .42, 2.56), (c + W * .2, 2.5), (c, 2.47), (c - W * .2, 2.5), (c - W * .42, 2.56)], -R - .012, -R + .004, (cr, or_)[i % 2])
        B.tire()
    B.tour('peinture', x, y, 3.8, [(.42, 0), (.42, .05), (.36, .06)], cr, 8, False); B.tour('lueur', x, y, 3.86, [(.15, 0), (.15, .34)], '#ffd08a', 8, False); [B.tour('peinture', x + .3 * math.cos(a), y + .3 * math.sin(a), 3.86, [(.028, 0), (.022, .06), (.022, .3), (.03, .36)], f, 7) for a in np.arange(8) * math.pi / 4 + a8]
    B.tour('peinture', x, y, 4.2, [(.42, 0), (.42, .04)], cr, 8, False); pans(B, 'peinture', x, y, [(.44, 4.23), (.3, 4.4), (.14, 4.62), (.04, 4.72)], 8, ('#b23e24', '#ea9560'), a8); B.boule('metal', x, y, 4.8, .1, or_); B.tour('metal', x, y, 4.86, [(.03, 0), (.012, .12), (.004, .2)], or_, 8)
    B.lampe(x, y, 2.4, 60, '#ffb25e', .15); [B.obstacle(x + 1.2 * math.cos(t), y + 1.2 * math.sin(t), 1.05) for t in np.linspace(0, 6.28, 9)]; B.obstacle(x, y - 2.1, .8)
def buzon(B, x, y, z=0):
    """la boîte de la poste mexicaine : rose vif et vert"""
    ro, ve, cr = '#d8247a', '#1f7a5a', '#fbf3e4'; B.pousse(Matrix.Translation((x, y, z))); [B.box('metal', u, v, 0, .05, .05, .34, '#2f3438', .008) for u in (-.17, .17) for v in (-.12, .12)]; B.box('peinture', 0, 0, .3, .52, .42, .82, ro, .035, 2); B.box('peinture', 0, 0, .3, .54, .44, .12, ve, .03, 2)
    a = np.linspace(0, math.pi, 13); B.pousse(Matrix.Translation((0, 0, 1.08))); B.prisme('peinture', [(.275 * math.cos(t), .2 * math.sin(t)) for t in a], -.225, .225, ve); B.prisme('peinture', [(.23 * math.cos(t), .15 * math.sin(t)) for t in a], -.235, -.2, ro); B.tire()
    B.box('mat', 0, -.225, 1.0, .32, .02, .045, '#1c1a1b', .004); B.box('peinture', 0, -.245, 1.05, .36, .06, .025, cr, .008); B.box('peinture', 0, -.215, .74, .44, .014, .18, cr, .006); B.texte('mat', 'BUZÓN', 'AbrilFatface-Regular.ttf', 0, -.224, .83, .125, ve, .38, .006, 1)
    B.box('peinture', 0, -.214, .48, .4, .014, .22, melange(ro, '#ffffff', .18), .008); B.prisme('mat', [(-.1, .52), (.1, .52), (.1, .66), (-.1, .66)], -.232, -.226, cr); B.prisme('mat', [(-.1, .66), (.1, .66), (0, .58)], -.236, -.232, melange(cr, ve, .35)); B.box('metal', .16, -.23, .57, .025, .02, .04, OR, .004); B.tire(); B.obstacle(x, y, .42)
def cactus(B, x, y, z, e=1., pot_='#2f6fb0'):
    """cierge à huit côtes, bras relevés, fleurs roses au sommet"""
    cote = lambda a: 1 + .16 * math.cos(8 * a); v, cl = '#3f7a44', '#8fc07a'
    if pot_: B.tour('mat', x, y, z, [(.3 * e, 0), (.31 * e, .03), (.4 * e, .5 * e), (.43 * e, .51 * e), (.43 * e, .6 * e), (.37 * e, .6 * e), (.36 * e, .53 * e)], [melange(pot_, '#000000', .3), pot_, pot_, melange(pot_, '#ffffff', .15), melange(pot_, '#ffffff', .15), pot_, melange(pot_, '#000000', .3)], 20); B.tour('mat', x, y, z + .3 * e, [(.375 * e, 0), (.36 * e, .06 * e)], '#f3c23c', 20, fonds=False); B.tour('mat', x, y, z + .545 * e, [(.365 * e, 0), (0, .02)], '#8a6a4a', 16, fonds=False); z += .56 * e
    def cierge(X, Y, Z, h, r):
        P = lisse_([(r * .8, 0), (r, h * .15), (r, h * .7), (r * .86, h * .88), (r * .5, h * .97), (0, h)], 1); A = np.arange(32) * math.pi / 16; k = np.array([cote(t) for t in A]); V = np.concatenate([np.stack([X + q * k * np.cos(A), Y + q * k * np.sin(A), np.full(32, Z + w)], 1) for q, w in P]); m = len(P)
        C = np.tile(np.where((np.arange(32) % 4 == 0)[:, None], np.array(lin(cl)), np.array(lin(v)) * np.where((np.arange(32) % 4 == 2)[:, None], .62, 1.)), (m, 1)); B.add('feuille', V, [[j * 32 + i, j * 32 + (i + 1) % 32, (j + 1) * 32 + (i + 1) % 32, (j + 1) * 32 + i] for j in range(m - 1) for i in range(32)], C, True)
        for i in range(8): [B.box('mat', X + r * 1.17 * math.cos(i * math.pi / 4), Y + r * 1.17 * math.sin(i * math.pi / 4), Z + h * (.12 + .15 * j), .018, .018, .018, '#f7efe0', 0, R=Matrix.Rotation(i * math.pi / 4 + .78, 3, 'Z')) for j in range(5)] if math.sin(i * math.pi / 4) < .3 else None
    cierge(x, y, z, 1.75 * e, .15 * e)
    for s, h0, h, d in ((1, .5, .75, .34), (-1, .3, .72, .32)): B.tube('feuille', [(x + s * .08 * e, y - .02, z + h0 * e), (x + s * d * .75 * e, y - .04, z + (h0 + .02) * e), (x + s * d * e, y - .05, z + (h0 + .16) * e)], .092 * e, v, 12, doux=2); cierge(x + s * d * e, y - .05, z + (h0 + .12) * e, h * e, .105 * e)
    B.corolles([(x + a * e, y - b * e, z + c * e) for a, b, c in ((.0, .02, 1.75), (.09, .08, 1.68), (.34, .06, 1.37), (-.32, .06, 1.14))], [(0, -.2, 1), (.6, -.6, .7), (.1, -.3, 1), (-.1, -.3, 1)], .1 * e, '#e8428a', '#f3c23c', 6)
def nopal(B, x, y, z, e=1., pot_='#e0a03a'):
    """figuier de Barbarie : des raquettes l'une sur l'autre, bordées de fruits"""
    if pot_: B.tour('mat', x, y, z, [(.3 * e, 0), (.31 * e, .03), (.4 * e, .5 * e), (.43 * e, .51 * e), (.43 * e, .6 * e), (.37 * e, .6 * e), (.36 * e, .53 * e)], [melange(pot_, '#000000', .3), pot_, pot_, melange(pot_, '#ffffff', .15), melange(pot_, '#ffffff', .15), pot_, melange(pot_, '#000000', .3)], 20); B.tour('mat', x, y, z + .3 * e, [(.375 * e, 0), (.36 * e, .06 * e)], '#c8372f', 20, fonds=False); B.tour('mat', x, y, z + .545 * e, [(.365 * e, 0), (0, .02)], '#8a6a4a', 16, fonds=False); z += .56 * e
    def raq(X, Z, a, h, dy=0., fruits=0):
        B.pousse(Matrix.Translation((x + X * e, y + dy * e, z + Z * e)) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Rotation(rnd.uniform(-.25, .25), 4, 'Z')); h *= e; B.boule('feuille', 0, 0, h * .48, h * .5, nuance(rnd.choice(('#4f8f4a', '#5f9f55', '#6fae62')), .06), (.66, .15, 1), 3)
        for i in range(9): t, q = i * 2.4, h * .36 * math.sqrt((i + .5) / 9); B.box('mat', q * .66 * math.cos(t), -h * .074 * math.sqrt(max(.1, 1 - (q / (h * .5)) ** 2)) - .002, h * .48 + q * math.sin(t), .014, .012, .014, '#f7efe0', 0)
        for i in range(fruits): t = math.pi / 2 + (i - (fruits - 1) / 2) * .42; B.boule('peinture', h * .33 * math.cos(t), -.01, h * .48 + h * .52 * math.sin(t), .042 * e, nuance('#d8325a', .1), (.8, .8, 1.25), 1)
        B.tire()
    raq(0, 0, 0, .7, 0); raq(-.14, .52, -.62, .52, .02, 3); raq(.15, .56, .5, .56, -.03, 2); raq(.02, .66, -.05, .5, .06, 3); raq(-.4, .9, -.35, .36, 0, 2); raq(.38, 1.0, .3, .38, -.04, 3)

# ---------------------------------------------------------------- Montmartre
def fontaine_wallace(B, x, y):
    """quatre cariatides sous un dôme à écailles"""
    v, cl, fo = '#1f5a48', '#2f7a62', '#143f33'; B.tour('pierre', x, y, 0, [(.88, 0), (.88, .15), (.64, .17), (.64, .3)], '#cbbfa8', 8, False)
    B.tour('peinture', x, y, .3, [(.46, 0), (.46, .08), (.4, .12), (.4, .2), (.33, .24), (.3, .5), (.33, .74), (.42, .78), (.42, .86)], [fo, v, cl, v, v, v, v, cl, v], 8, False); B.tour('peinture', x, y, 1.16, [(.4, 0), (.5, .05), (.52, .11), (.47, .13), (.42, .06), (0, .04)], [v, v, cl, cl, fo, fo], 28, fonds=False); B.tour('vitre', x, y, 1.235, [(.44, 0), (0, .004)], '#5f8f98', 20, fonds=False)
    for k in range(4):   # volutes et coquilles du socle
        a = k * math.pi / 2; c, s = math.cos(a), math.sin(a); q = lambda r, z: (x + r * c, y + r * s, z); B.tube('peinture', [q(.44, .43), q(.425, .55), q(.35, .7), q(.335, .86), q(.385, 1.0), q(.46, 1.1)], [.06, .055, .042, .04, .05, .035], cl, 8, doux=2, bouts=True)
        a += math.pi / 4; B.pousse(Matrix.Translation((x, y, .78)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z')); [B.boule('peinture', .11 * math.sin(t), -.315, .1 * math.cos(t) - .02, .035, cl, (.7, .5, 1.3), 1) for t in np.linspace(-1.3, 1.3, 5)]; B.boule('peinture', 0, -.33, -.05, .04, OR, (1, .6, 1), 1); B.tire()
    for k in range(4):
        a = -math.pi / 2 + (k - 1.5) * math.pi / 2; B.pousse(Matrix.Translation((x + .33 * math.cos(a), y + .33 * math.sin(a), 1.27)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z'))   # la figure regarde dehors (-y)
        B.tour('peinture', 0, 0, 0, [(.115, 0), (.105, .05), (.082, .28), (.078, .46), (.088, .55), (.058, .66)], [fo, v, v, cl, cl, v], 20, cote=lambda t: 1 + .10 * math.cos(10 * t), rond=1); B.tour('peinture', 0, 0, .64, [(.056, 0), (.074, .1), (.078, .17), (.055, .23), (.024, .25), (.022, .3)], [v, cl, cl, cl, v, v], 14, rond=1); B.tore('peinture', 0, 0, .655, .058, .011, OR, 14, 5); [B.boule('peinture', u, -.055, .79, .032, cl, n=1) for u in (-.032, .032)]
        B.boule('peinture', 0, -.004, .985, .05, cl, (.9, 1, 1.15)); B.boule('peinture', 0, .035, 1.01, .042, fo); B.boule('peinture', 0, -.006, 1.03, .049, fo, (1.05, 1.0, .5)); B.boule('peinture', 0, -.053, .98, .011, cl, n=1)
        for s in (-1, 1): B.tube('peinture', [(s * .07, 0, .855), (s * .125, -.01, .87), (s * .13, -.005, .99), (s * .075, 0, 1.12)], [.026, .023, .019, .017], cl, 8, doux=2)
        B.tire()
    B.tube('peinture', [(x, y, 2.4), (x, y, 1.24)], .012, EAU, 6); B.tour('peinture', x, y, 2.36, [(.3, 0), (.5, .03), (.53, .07), (.53, .13), (.47, .16)], [fo, v, cl, v, cl], 32); [B.boule('peinture', x + .53 * math.cos(t), y + .53 * math.sin(t), 2.46, .022, OR, n=1) for t in np.arange(16) * math.pi / 8]
    D = [(.47, 0), (.44, .14), (.34, .3), (.2, .41), (.1, .46)]; B.tour('peinture', x, y, 2.52, D, fo, 28, rond=1); ecailles(B, 'peinture', x, y, 2.52, D, 5, 16, cl, v)
    for k in range(4): a = k * math.pi / 2 + .4; c, s = math.cos(a), math.sin(a); q = lambda r, z: (x + r * c, y + r * s, z); B.tube('peinture', [q(.17, 2.97), q(.12, 3.04), q(.055, 3.16), q(.085, 3.3), q(.13, 3.34)], [.055, .045, .032, .02, .034], cl, 8, doux=2, bouts=True)
    B.tour('peinture', x, y, 2.98, [(.06, 0), (.045, .2), (.075, .3), (.05, .36), (.012, .56)], [v, v, cl, v, OR], 14, rond=1); B.obstacle(x, y, .95)
def colonne_morris(B, x, y):
    """colonne d'affiches : quatre vraies affiches en aplats, corniche à denticules, dôme à écailles"""
    v, cl, fo, no, cr = '#1f5a48', '#2f7a62', '#143f33', '#2a2420', '#fbf3e0'; lim = 'Limelight-Regular.ttf'; R = .62
    B.tour('peinture', x, y, 0, [(.74, 0), (.74, .1), (.7, .13), (.7, .28), (.74, .31), (.72, .36), (.64, .4)], [fo, v, cl, v, cl, cl, v], 32); B.tour('peinture', x, y, .4, [(R, 0), (R, 2.2)], fo, 32); [B.tore('metal', x, y, z, .65, .014, OR, 32, 5) for z in (.42, 2.53)]
    B.tour('peinture', x, y, 2.5, [(R, 0), (.7, .06), (.7, .14), (.82, .2), (.84, .3), (.78, .32)], [v, cl, v, v, cl, v], 32); [B.box('peinture', x + .725 * math.cos(t), y + .725 * math.sin(t), 2.58, .05, .05, .07, cl, .006, R=Matrix.Rotation(t, 3, 'Z')) for t in np.arange(24) * math.pi / 12]
    D = [(.8, 0), (.74, .12), (.5, .34), (.28, .62), (.17, .84)]; B.tour('peinture', x, y, 2.82, D, fo, 32, rond=1); ecailles(B, 'peinture', x, y, 2.82, D, 6, 20, cl, v, bosse=.014); B.tour('peinture', x, y, 3.66, [(.18, 0), (.21, .04), (.12, .1), (.07, .2), (.1, .3), (.06, .38), (.012, .56)], [v, cl, v, v, OR, OR, OR], 16, rond=1)
    for k in range(4):
        a0 = -math.pi / 2 + (k - 1.5) * .86; B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a0 + math.pi / 2, 4, 'Z')); n = [0]
        def colle(P, c, mat='mat', d=None):   # un aplat collé sur la colonne : (u, z), u le long du tour
            if sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(P, [*P[1:], P[0]])) < 0: P = P[::-1]
            n[0] += 1; r = R + .012 + .0042 * (n[0] if d is None else d); B.add(mat, [(r * math.sin(u / R), -r * math.cos(u / R), z) for u, z in P], [list(range(len(P)))], c)
        rect = lambda u0, u1, z0, z1, c, m=7, d=None: [colle([(p, z0), (q, z0), (q, z1), (p, z1)], c, d=n[0] + 1 if j == 0 else n[0]) for j, (p, q) in enumerate(zip(np.linspace(u0, u1, m)[:-1], np.linspace(u0, u1, m)[1:]))]; el = lambda u, z, a, b, c, m=16: colle([(u + a * math.cos(t), z + b * math.sin(t)) for t in np.linspace(0, 2 * math.pi, m, False)], c)
        rect(-.245, .245, .52, 2.42, cr); fond = ('#c8453a', '#e9b44a', '#2f6f8a', '#5f2f55')[k]; rect(-.225, .225, .55, 2.39, fond)
        if k == 0:   # le chat noir devant la lune
            el(.02, 1.45, .19, .3, '#f6d98a', 20); el(.0, 1.05, .15, .3, no); el(.02, 1.42, .095, .1, no); [colle([(.02 + s * .03, 1.5), (.02 + s * .1, 1.46), (.02 + s * .085, 1.6)], no) for s in (-1, 1)]; colle([(.12, .85), (.19, .95), (.2, 1.2), (.15, 1.36), (.12, 1.34), (.16, 1.18), (.14, 1.0), (.08, .92)], no); [el(.02 + s * .04, 1.43, .02, .026, '#f6d98a', 8) for s in (-1, 1)]; rect(-.225, .225, .55, .82, no)
        elif k == 1:   # la contrebasse et ses notes
            b, bf = '#8a3f24', '#5a2416'; el(-.02, 1.0, .165, .22, bf, 18); el(-.02, 1.02, .145, .19, b, 18); el(-.02, 1.32, .12, .15, bf, 16); el(-.02, 1.31, .1, .13, b, 16); rect(-.04, 0, 1.2, 1.94, no, 2); el(-.02, 1.97, .035, .05, bf, 10); [colle([(-.02 + s * .06, 1.08), (-.02 + s * .075, 1.08), (-.02 + s * .06, 1.24), (-.02 + s * .045, 1.24)], no) for s in (-1, 1)]; rect(-.07, .03, .96, .98, cr, 2); [(el(u, z, .03, .024, no, 10), rect(u + .018, u + .03, z, z + .16, no, 2)) for u, z in ((.13, 1.5), (.15, 1.75), (-.17, 1.7))]
        elif k == 2:   # le bal : deux danseurs sous un lampion
            el(-.13, 1.86, .05, .06, '#f6d98a', 12); el(.12, 1.92, .05, .06, '#e98a5a', 12); colle([(.0, .78), (.2, .86), (.1, 1.3), (.02, 1.45), (-.05, 1.3)], '#e8425a'); colle([(.0, .78), (.1, .82), (.05, 1.25), (-.02, 1.2)], '#c22a48'); colle([(-.17, .72), (-.11, .72), (-.075, 1.05), (-.05, .72), (.0, .72), (-.03, 1.3), (-.04, 1.5), (-.15, 1.5), (-.16, 1.2)], no); el(-.095, 1.6, .042, .056, '#f0c8a4', 12); el(.045, 1.55, .04, .054, '#f0c8a4', 12); colle([(-.145, 1.62), (-.05, 1.65), (-.06, 1.7), (-.13, 1.69)], no); el(.075, 1.59, .045, .05, '#8a3f24', 10); colle([(-.06, 1.44), (.12, 1.62), (.14, 1.6), (-.04, 1.38)], no); rect(-.225, .225, .55, .7, '#f6d98a')
        else:   # l'opéra : un masque et un rideau
            [colle([(s * .225, 2.05), (s * .1, 2.05), (s * .15, 1.6), (s * .19, 1.2), (s * .225, .8)], '#a8242c') for s in (-1, 1)]; colle([(-.15, 1.5), (-.1, 1.58), (0, 1.55), (.1, 1.58), (.15, 1.5), (.13, 1.25), (.06, 1.06), (0, 1.0), (-.06, 1.06), (-.13, 1.25)], cr); [el(s * .065, 1.4, .038, .03, no, 12) for s in (-1, 1)]; colle([(-.05, 1.17), (0, 1.13), (.05, 1.17), (0, 1.1)], '#c22a48'); colle([(-.012, 1.36), (.012, 1.36), (.02, 1.25), (-.02, 1.25)], '#e9d8b8'); colle([(.12, 1.56), (.2, 1.86), (.24, 1.74), (.15, 1.5)], '#f6d98a')
        B.texte('mat', ('CHAT', 'JAZZ', 'BAL', 'OPÉRA')[k], lim, 0, -R - .058, 2.21, .2, cr if k != 1 else no, .37, .004, 1); B.box('mat', 0, -R - .05, .62, .3, .004, .035, cr if k in (0, 3) else no, 0); B.tire()
    B.obstacle(x, y, .85); B.obstacle(x, y - .3, .7)
def coeur_sacre(B, k=1., y=-.034):
    """le Sacré-Cœur en aplats, 0,72 x 0,48, au centre bas en (0, 0)"""
    bl, om, gr = '#fbf5ea', '#d9d2cb', '#a9b0b8'; pr = lambda P, c, d: B.prisme('mat', [(u * k, v * k) for u, v in P], y - d, y - d + .006, c); r = lambda x0, x1, z0, z1, c, d: pr([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], c, d); dome = lambda u, z, a, h, c, d: pr([(u - a, z), (u + a, z)] + [(u + a * math.cos(t) * (1 - .12 * math.sin(t)), z + h * math.sin(t)) for t in np.linspace(.25, math.pi - .25, 9)], c, d)
    r(-.2, .2, 0, .15, bl, .006); r(.08, .2, 0, .15, om, .010)
    for u in (-.155, .155): r(u - .045, u + .045, .15, .21, bl, .008); dome(u, .21, .05, .1, bl, .010); dome(u + .018, .212, .026, .085, om, .014); r(u - .004, u + .004, .3, .335, gr, .012)
    r(-.075, .075, .15, .25, bl, .016); r(.025, .075, .15, .25, om, .02); [r(u - .012, u + .012, .165, .23, '#7f8b98', .024) for u in (-.05, 0, .05)]; dome(0, .25, .088, .19, bl, .02); dome(.034, .252, .042, .165, om, .024); r(-.012, .012, .43, .465, bl, .026); r(-.004, .004, .465, .5, gr, .026)
    pr([(-.07, 0), (.07, 0), (.07, .1), (0, .15), (-.07, .1)], '#efe6d6', .014); [pr([(u - .014, 0), (u + .014, 0), (u + .014, .055), (u, .075), (u - .014, .055)], '#6f7a86', .02) for u in (-.042, 0, .042)]
def ciel(B, a, bandes, y):
    """bandes de ciel (z0, z1, couleur) d'une toile large de 2 a : coupées en colonnes, sinon l'ombre du cadre, prise aux coins, noircirait tout"""
    X = (-a, -a * .86, -a * .4, a * .4, a * .86, a)
    for z0, z1, c in bandes: B.add('mat', [(x, y, z) for z in (z0, z1) for x in X], [[i, i + 1, i + 7, i + 6] for i in range(5)], c)
def paysage_paris(B, w, h):
    """toile : ciel en bandes, butte, basilique et toits ; origine au milieu du bas de la toile"""
    x = w / 2; ciel(B, x - .003, [(h * z, h * e, c) for z, e, c in ((.94, .995, '#7fb0d2'), (.72, .94, '#8fbbd8'), (.5, .72, '#b3d2e2'), (.05, .5, '#e6e2d2'))], -.013); [B.boule('mat', u * w, -.018, v * h, r * w, '#fdfaf2', (2.2, .08, .8), 1) for u, v, r in ((-.32, .84, .035), (-.25, .87, .045), (.31, .76, .04), (.38, .78, .03))]
    B.prisme('mat', [(-x, 0), (x, 0), (x, h * .27), (w * .2, h * .37), (-w * .2, h * .37), (-x, h * .24)], -.024, -.016, '#8fae72'); B.prisme('mat', [(-x, 0), (x, 0), (x, h * .18), (w * .1, h * .27), (-x, h * .16)], -.03, -.024, '#6f9458'); B.pousse(Matrix.Translation((0, 0, h * .34))); coeur_sacre(B, w * .92, -.02); B.tire()
    for u, q, c, t in ((-.44, .2, '#ead9b8', '#6a7f94'), (-.33, .26, '#d9b99a', '#5a6f84'), (-.22, .17, '#f0e3c8', '#c06a4a'), (.24, .19, '#ead9b8', '#5a6f84'), (.35, .27, '#dcc09c', '#6a7f94'), (.45, .21, '#f0e3c8', '#c06a4a')):
        e = .058; X = u * w; B.box('mat', X, -.05, 0, e * 2 * w, .02, q * h, c, 0); B.prisme('mat', [(X - e * 1.12 * w, q * h), (X + e * 1.12 * w, q * h), (X + e * .8 * w, (q + .1) * h), (X - e * .8 * w, (q + .1) * h)], -.066, -.04, t); [B.box('mat', X + s * e * .45 * w, -.062, q * h * .45, e * .34 * w, .004, q * h * .3, '#5f7184', 0) for s in (-1, 1)]
    [B.boule('mat', u * w, -.056, v * h, r * w, c, (1, .1, .85), 1) for u, v, r, c in ((-.13, .06, .05, '#4f7d3a'), (-.06, .04, .04, '#6a9a48'), (.13, .05, .05, '#4f7d3a'), (.06, .03, .045, '#86a04a'))]
def chevalet_peintre(B, x, y):
    """le chevalet, la toile en cours, la palette et le tabouret du peintre"""
    b = '#a5784a'; [B.tube('bois', [(x + u, y + v, 0), (x + u * .1, y + .05, 1.68)], .02, b, 7, bouts=True) for u, v in ((-.4, -.12), (.4, -.12))]; B.tube('bois', [(x, y + .52, 0), (x, y + .08, 1.6)], .02, b, 7); B.box('bois', x, y - .1, .68, .92, .1, .035, b, .008); B.box('bois', x, y - .045, .5, .6, .03, .05, b, .006); B.box('bois', x, y + .03, 1.45, .12, .06, .1, b, .01)
    B.pousse(Matrix.Translation((x, y - .1, .72)) @ Matrix.Rotation(-.13, 4, 'X')); B.box('mat', 0, 0, 0, .96, .035, .7, '#f4ead6', .006); B.pousse(Matrix.Translation((0, -.016, .02))); paysage_paris(B, .92, .66); B.tire(); B.tire()
    X, Y = x + .78, y - .1; [B.tube('bois', [(X + .15 * math.cos(a), Y + .15 * math.sin(a), 0), (X + .1 * math.cos(a), Y + .1 * math.sin(a), .5)], .015, '#7a5232', 6) for a in np.arange(4) * 1.571 + .6]; B.tour('bois', X, Y, .5, [(.17, 0), (.185, .01), (.185, .03), (.16, .04)], '#94693f', 18)
    B.pousse(Matrix.Translation((X, Y - .02, .548)) @ Matrix.Rotation(.3, 4, 'Z')); B.dalle('bois', [(.17 * math.cos(t) * (1 + .12 * math.cos(2 * t + .5)), .12 * math.sin(t) * (1 + .1 * math.cos(t))) for t in np.linspace(0, 2 * math.pi, 16, False)], 0, .012, '#c79a63', .003); [B.boule('peinture', .105 * math.cos(a), .068 * math.sin(a), .016, .021, c, (1, 1, .45), 1) for a, c in zip(np.linspace(.2, 4.4, 6), ('#c8372f', '#f3c23c', '#3f74b8', '#fdfaf2', '#4f8f4a', '#8a5ab0'))]; B.tire()
    B.tour('metal', x - .3, y - .11, .715, [(.035, 0), (.04, .075), (.034, .075)], '#8fb0b8', 12); [B.tube('bois', [(x - .3, y - .11, .74), (x - .3 + a, y - .11 + c, .92)], [.005, .007], q, 5) for a, c, q in ((.04, .02, '#c8372f'), (-.03, .01, '#3f74b8'), (.0, -.03, '#e0a02e'))]; B.obstacle(x, y, .55); B.obstacle(X, Y, .3)

# ---------------------------------------------------------------- Istanbul
def cesme(B, x, y):
    """fontaine de quartier : marbre, arc brisé et panneau d'Iznik à tulipes"""
    m, f, bl, tq, ro, pa = '#ece4d6', '#cfc3ae', '#1f5f94', '#2f8a7a', '#c8372f', '#f6f2e8'; B.box('pierre', x, y + .1, 0, 3.0, 1.9, .14, f, .02); B.box('pierre', x, y + .4, .14, 2.4, .9, 2.7, m, .03); B.box('pierre', x, y + .25, 2.8, 3.1, 1.6, .1, m, .03); B.box('pierre', x, y + .25, 2.72, 2.8, 1.4, .1, f, .03); B.box('pierre', x, y + .3, 2.9, 2.4, 1.1, .2, m, .03)
    for s in (-1, 1): X = x + s * 1.12; B.box('pierre', X, y - .1, .14, .32, .32, .16, f, .03); B.tour('pierre', X, y - .1, .3, [(.13, 0), (.13, .06), (.1, .1), (.095, 2.0), (.12, 2.08), (.16, 2.3), (.16, 2.42)], [f, m, m, m, f, m, m], 16)
    og = lambda r, h, z: [(x - r, z), (x + r, z)] + [(x + r * math.cos(t) * (1 - .10 * math.sin(2 * min(t, math.pi - t))), z + h + r * 1.2 * math.sin(t) ** .85) for t in np.linspace(0, math.pi, 19)]
    B.prisme('peinture', og(.92, .64, .72), y - .1, y - .05, f); B.prisme('peinture', og(.8, .64, .78), y - .13, y - .1, bl); B.prisme('peinture', og(.72, .64, .84), y - .15, y - .13, pa); P = [(q[0], y - .115, q[1]) for q in og(.86, .64, .75)[2:]]; B.tube('pierre', P, .035, m, 8)
    Y = y - .15; pr = lambda Q, c, d=.012: B.prisme('peinture', Q, Y - d, Y, c)
    def fleche(X, Z, a, l, w, c, d=.012): co, si = math.cos(a), math.sin(a); g = lambda u, v: (X + u * co - v * si, Z + u * si + v * co); pr([g(0, 0), g(l * .3, -w), g(l * .75, -w * .7), g(l, 0), g(l * .75, w * .7), g(l * .3, w)], c, d)
    def tulipe(X, Z, a, h, c=ro, e=1.):   # tige, feuilles, trois pétales
        co, si = math.cos(a), math.sin(a); X2, Z2 = X + h * co, Z + h * si; B.tube('peinture', [(X, Y - .008, Z), (X + h * .5 * co + .02 * si, Y - .008, Z + h * .5 * si), (X2, Y - .008, Z2)], .011, bl, 5, doux=2); [fleche(X + h * .25 * co, Z + h * .25 * si, a + s * .55, .24 * e, .035 * e, tq, .012 + .002 * s) for s in (-1, 1)]; [fleche(X2, Z2, a + s * .42, .17 * e, .04 * e, c, .016 + .002 * s) for s in (-1, 1)]; fleche(X2, Z2, a, .19 * e, .045 * e, melange(c, '#ffffff', .18), .024)
    pr([(x - .15, .92), (x + .15, .92), (x + .2, 1.06), (x + .12, 1.2), (x + .15, 1.26), (x - .15, 1.26), (x - .12, 1.2), (x - .2, 1.06)], bl, .014); pr([(x - .17, 1.04), (x + .17, 1.04), (x + .18, 1.1), (x - .18, 1.1)], tq, .018)
    tulipe(x, 1.24, math.pi / 2, .5, e=1.15); [tulipe(x + s * .05, 1.24, math.pi / 2 - s * .42, .46) for s in (-1, 1)]; [tulipe(x + s * .08, 1.24, math.pi / 2 - s * .95, .3, '#2f6fa8', .85) for s in (-1, 1)]
    for s in (-1, 1): [B.boule('peinture', x + s * .5, Y - .004, z, .05, c, (1, .25, 1), 1) for z, c in ((1.0, ro), (1.2, tq))]; [B.boule('peinture', x + s * u, Y - .004, z, .026, bl, (1, .3, 1), 1) for u, z in ((.6, 1.1), (.4, 1.1), (.58, 1.45), (.5, 1.75), (.36, 2.0))]
    B.box('peinture', x, y - .062, 2.5, 1.5, .03, .22, tq, .01); [B.box('metal', x, y - .08, z, 1.46, .012, .014, OR, 0) for z in (2.515, 2.69)]; [B.tube('metal', [(x + u - .05, y - .082, 2.58), (x + u, y - .082, 2.63 + .03 * (i % 2)), (x + u + .05, y - .082, 2.57)], .009, OR, 5, doux=1) for i, u in enumerate(np.linspace(-.58, .58, 9))]
    B.box('pierre', x, y - .45, .14, 1.75, .66, .5, m, .04); B.box('pierre', x, y - .45, .62, 1.85, .74, .08, f, .025); B.box('vitre', x, y - .45, .692, 1.45, .44, .012, '#5fa8b4', 0); [B.box('pierre', x + u, y - .785, .22, .48, .02, .32, f, .012) for u in (-.56, 0, .56)]
    B.pousse(Matrix.Translation((x, y - .15, 1.0)) @ FACE); B.tour('metal', 0, 0, 0, [(.075, 0), (.07, .015), (.03, .03)], '#d8a94a', 14); B.tire(); B.tube('metal', [(x, y - .15, 1.0), (x, y - .32, 1.02), (x, y - .38, .94)], .024, '#d8a94a', 8, doux=2); B.tube('peinture', [(x, y - .38, .94), (x, y - .39, .72)], .012, EAU, 6)
    D = [(1.02, 0), (.98, .1), (.8, .34), (.5, .54), (.2, .64), (.07, .68)]; B.tour('mat', x, y + .3, 3.1, [(1.1, 0), (1.12, .04), (1.02, .06)], f, 24); B.tour('mat', x, y + .3, 3.14, D, ['#6f7f8a', '#7d8b94', '#8f9da6', '#a3b0b8', '#aab6be', '#aab6be'], 24, rond=1, fonds=False); [B.tube('mat', [(x + r * 1.005 * math.cos(a), y + .3 + r * 1.005 * math.sin(a), 3.14 + z) for r, z in D], .022, '#66757f', 6, doux=1) for a in np.arange(12) * math.pi / 6]
    B.tour('metal', x, y + .3, 3.8, [(.07, 0), (.03, .05), (.07, .12), (.03, .2), (.05, .26), (.01, .34)], '#d8a94a', 12, rond=1); t = np.linspace(-.6, 3.74, 11); B.tube('metal', [(x + .08 * math.cos(q), y + .3, 4.2 - .08 * math.sin(q) + .0) for q in t], .013, '#d8a94a', 6); [B.obstacle(x + q, y - .1, .75) for q in (-1.0, 0, 1.0)]
def the(B, x, y, z, soucoupe=True):
    """verre à thé en tulipe"""
    if soucoupe: B.tour('peinture', x, y, z, [(.03, 0), (.055, .001), (.063, .012), (.054, .006), (0, .005)], '#fbf6ea', 14, fonds=False); B.tore('peinture', x, y, z + .009, .052, .004, '#c8372f', 14, 4); z += .008
    B.tour('peinture', x, y, z, [(.022, 0), (.028, .02), (.02, .05), (.026, .075), (.0, .075)], ['#8a2a14', '#b8401f', '#b8401f', '#c9502a', '#d8683a'], 10, fonds=False); B.tour('vitre', x, y, z + .075, [(.027, 0), (.032, .025)], '#dfe9e6', 10, fonds=False)
def comptoir_the(B, x, y):
    """le comptoir du jardin de thé : samovar de cuivre, verres prêts, nappe rayée"""
    cu, cf, r, cr = '#c9803f', '#e0a060', '#c23a2a', '#fbf3e0'; W = 1.7; B.box('bois', x, y, 0, W, .62, .84, '#6a4428', .01); [B.box('bois', x - W / 2 + .085 + k * .17, y - .315, .06, .16, .03, .76, nuance('#8a5c38', .12), .008) for k in range(10)]; [B.box('bois', x, y - .335, z, W + .02, .03, .06, '#5a3a22', .008) for z in (.05, .74)]
    n = 17; [(B.box('tissu', x - W / 2 - .03 + (k + .5) * (W + .06) / n, y - .01, .84, (W + .06) / n, .72, .025, (r, cr, r, '#1f7a86')[k % 4], 0), B.box('tissu', x - W / 2 - .03 + (k + .5) * (W + .06) / n, y - .375, .6, (W + .06) / n, .018, .26, (r, cr, r, '#1f7a86')[k % 4], 0), [B.box('tissu', x - W / 2 - .03 + (k + .25 + .5 * j) * (W + .06) / n, y - .375, .55, .018, .012, .05, cr, 0) for j in (0, 1)]) for k in range(n)]
    X, Y, Z = x - .45, y - .02, .865; B.tour('metal', X, Y, Z, [(.13, 0), (.13, .03), (.06, .06), (.05, .1), (.1, .14), (.155, .24), (.165, .34), (.14, .44), (.11, .47), (.12, .49), (.12, .51)], [cu, cu, cu, cf, cu, cf, cf, cf, cu, cf, cu], 24, rond=1); [B.tore('metal', X, Y, Z + h, q, .008, cf, 24, 5) for h, q in ((.2, .135), (.42, .148))]
    for s in (-1, 1): B.tube('metal', [(X + s * .15, Y, Z + .4), (X + s * .24, Y, Z + .4), (X + s * .25, Y, Z + .3), (X + s * .16, Y, Z + .26)], .014, '#5a3a22', 7, doux=2)
    B.tube('metal', [(X, Y - .15, Z + .19), (X, Y - .24, Z + .19), (X, Y - .27, Z + .15)], .016, cf, 7, doux=1); B.box('mat', X, Y - .22, Z + .205, .07, .016, .016, '#5a3a22', .004); B.pousse(Matrix.Translation((X, Y, Z + .52)) @ Matrix.Scale(1.05, 4)); theiere(B, 0, 0, 0, '#f3ead8'); B.tire()
    B.tour('metal', x + .3, y - .06, .866, [(.34, 0), (.36, .012), (.35, .02), (.32, .008), (0, .008)], ['#b9c0c4', '#e2e7ea', '#e2e7ea', '#c9cfd3', '#d6dbde'], 28, fonds=False); [the(B, x + .3 + .2 * math.cos(a), y - .06 + .2 * math.sin(a), .876) for a in np.arange(7) * .898]; the(B, x + .3, y - .06, .876)
    B.tour('peinture', x + .74, y + .1, .866, [(.05, 0), (.075, .05), (.07, .08)], '#1f7a86', 14); [B.box('mat', x + .74 + .03 * math.cos(k * 2.1), y + .1 + .03 * math.sin(k * 2.1), .93 + .012 * (k % 3), .026, .026, .024, '#ffffff', .004, R=Matrix.Rotation(k, 3, 'Z')) for k in range(6)]; [B.obstacle(x + q, y - .05, .6) for q in (-.45, .45)]
def simit(B, x, y, z, M=None):
    """anneau torsadé au sésame"""
    A = np.linspace(0, 2 * math.pi, 22, False); R, r = .095, .024; B.pousse(Matrix.Translation((x, y, z)) @ (M or Matrix.Identity(4))); c1, c2 = np.array(lin('#8a4a1c')), np.array(lin('#d08a3e')); V, C = [], []
    for i, a in enumerate(A):
        for b in np.linspace(0, 2 * math.pi, 7, False): q = r * (1 + .22 * math.cos(2 * (b - 4.5 * a))); V.append(((R + q * math.cos(b)) * math.cos(a), (R + q * math.cos(b)) * math.sin(a), q * math.sin(b))); C.append(c1 + (c2 - c1) * (.5 + .5 * math.cos(2 * (b - 4.5 * a))))
    B.add('mat', np.array(V), [[i * 7 + j, ((i + 1) % 22) * 7 + j, ((i + 1) % 22) * 7 + (j + 1) % 7, i * 7 + (j + 1) % 7] for i in range(22) for j in range(7)], np.array(C) * rnd.uniform(.9, 1.1), True); g = [(a, rnd.uniform(.5, 2.4)) for a in np.arange(14) * .449]; [B.box('mat', (R + r * 1.05 * math.cos(b)) * math.cos(a), (R + r * 1.05 * math.cos(b)) * math.sin(a), r * 1.05 * math.sin(b) - .003, .012, .006, .006, '#f6e6bc', 0, R=Matrix.Rotation(a * 3, 3, 'Z')) for a, b in g]; B.tire()
def charrette_simit(B, x, y):
    ab = 'AbrilFatface-Regular.ttf'; r, ja, cr = '#c8372f', '#f3c23c', '#fbf3e0'; B.box('bois', x, y, .55, 1.2, .62, .5, r, .02); [B.box('bois', x, y - .32, z, 1.24, .03, .05, ja, .008) for z in (.55, 1.0)]; B.box('peinture', x, y - .318, .66, .98, .02, .28, ja, .006); B.box('peinture', x, y - .326, .68, .94, .014, .24, cr, .004); B.texte('mat', 'SİMİT', ab, x, y - .34, .8, .16, '#8a1f1a', .8, .01, 1); B.box('bois', x, y, 1.05, 1.28, .7, .035, '#8a5a34', .01)
    [B.box('bois', x + s * .58, y + q, 1.08, .045, .045, .92, r, .008) for s in (-1, 1) for q in (-.29, .29)]; [B.box('bois', x, y + q, 1.42, 1.16, .03, .03, ja, .006) for q in (-.29, .29)]; [B.box('bois', x + s * .58, y, 1.42, .03, .58, .03, ja, .006) for s in (-1, 1)]
    for k in range(3):   # trois tiges, chacune sa pile d'anneaux, et deux rangs couchés devant
        X = x - .36 + k * .36; B.tube('bois', [(X, y + .1, 1.08), (X, y + .1, 1.72)], .012, '#6a4428', 6, bouts=True); [simit(B, X + rnd.uniform(-.012, .012), y + .1 + rnd.uniform(-.01, .01), 1.115 + j * .052, Matrix.Rotation(rnd.uniform(-.12, .12), 4, 'X') @ Matrix.Rotation(rnd.uniform(0, 3), 4, 'Z')) for j in range(8 - (k == 1) * 2)]
    [simit(B, x - .42 + k * .21, y - .19, 1.12, Matrix.Rotation(-.5, 4, 'X') @ Matrix.Rotation(k, 4, 'Z')) for k in range(5)]
    n = 9; w = 1.5 / n   # le petit toit rayé et ses festons
    for k in range(n): c = (r, cr)[k % 2]; X = x - .75 + (k + .5) * w; B.box('tissu', X, y, 2.03, w, 1.0, .03, c, 0, R=Matrix.Rotation(.1, 3, 'X')); B.prisme('tissu', [(X - w / 2 * math.cos(t), 1.965 - .08 * math.sin(t)) for t in np.linspace(0, math.pi, 7)] + [(X + w / 2, 1.99), (X - w / 2, 1.99)], y - .512, y - .497, c)
    for s in (-1, 1):
        B.pousse(Matrix.Translation((x + s * .42, y - .37, .345)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tore('bois', 0, 0, 0, .315, .026, '#4a2f20', 28, 6); B.tore('peinture', 0, 0, .006, .282, .012, ja, 28, 5); [B.tube('bois', [(.05 * math.cos(a), .05 * math.sin(a), 0), (.29 * math.cos(a), .29 * math.sin(a), 0)], [.017, .012], ja, 6) for a in np.arange(8) * math.pi / 4 + .2]; B.tour('metal', 0, 0, -.03, [(.06, 0), (.06, .06), (.03, .085)], r, 14); B.tire()
    B.tube('bois', [(x + .6, y - .2, .8), (x + .82, y - .2, .86), (x + .98, y - .2, .98)], .022, '#6a4428', 7, doux=1, bouts=True); B.tube('bois', [(x + .6, y + .2, .8), (x + .82, y + .2, .86), (x + .98, y + .2, .98)], .022, '#6a4428', 7, doux=1, bouts=True); B.tube('bois', [(x + .97, y - .24, .975), (x + .97, y + .24, .975)], .02, ja, 7, bouts=True); B.box('bois', x + .5, y, .02, .05, .05, .55, '#6a4428', .006); B.obstacle(x, y, .95)
def boite_ptt(B, x, y, z=0):
    ja, bl = '#e9b53a', '#1f4f8a'; B.pousse(Matrix.Translation((x, y, z))); B.box('metal', 0, .02, 0, .3, .24, .03, '#3a3d3f', .008); B.box('metal', 0, .02, .03, .09, .09, .5, '#3a3d3f', .012); B.box('peinture', 0, 0, .5, .5, .38, .7, ja, .05, 2); B.box('peinture', 0, 0, .5, .515, .395, .1, bl, .045, 2)
    a = np.linspace(0, math.pi, 11); B.pousse(Matrix.Translation((0, 0, 1.17)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')); B.prisme('peinture', [(.215 * math.cos(t), .11 * math.sin(t)) for t in a], -.27, .27, melange(ja, '#ffffff', .12)); B.tire(); B.box('mat', 0, -.2, 1.07, .32, .02, .045, '#1c1a1b', .004); B.box('peinture', 0, -.22, 1.115, .36, .07, .022, ja, .008)
    B.box('peinture', 0, -.194, .66, .4, .012, .34, bl, .008); B.box('peinture', 0, -.2, .685, .36, .012, .29, '#f6c84e', .006); B.texte('mat', 'PTT', 'AbrilFatface-Regular.ttf', 0, -.21, .85, .16, bl, .32, .008, 1); B.box('mat', 0, -.21, .72, .2, .006, .02, bl, 0); B.box('metal', .19, -.2, .62, .02, .02, .04, '#d8dcde', .004); B.tire(); B.obstacle(x, y, .4)
