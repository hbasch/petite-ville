"""La pâte à modeler : des personnages faits de volumes simples, sans modèle d'origine ni service payant.
Un personnage est une liste de pièces (une forme, une couleur, l'os qui l'entraîne). `cuire` en tire une peau d'un seul tenant, son image,
le poids des os et sa fiche. Les distributions sont dans troupes/<ville>.py ; troupe.py lance la fabrication.
Repère : x à la gauche du personnage, y en haut (0 aux pieds), z devant lui. Une tête mesure environ 0,6 et un corps entier 1,9."""
import numpy as np, struct, json, io, os
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import map_coordinates, zoom

# ---------- formes : chacune rend une distance (négative dedans) pour des points (n, 3) ----------
def boule(c, r):
    c, r = np.float32(c), np.float32(np.broadcast_to(r, 3))
    def f(p): q = (p - c) / r; a = np.sqrt((q * q).sum(1)) + 1e-6; b = np.sqrt(((q / r) ** 2).sum(1)) + 1e-6; return a * (a - 1) / b
    return f
def boudin(a, b, ra, rb=None):
    a, b = np.float32(a), np.float32(b); rb = ra if rb is None else rb; d = b - a; L = float(d @ d)
    def f(p): t = np.clip((p - a) @ d / L, 0, 1); return np.sqrt((((p - a) - t[:, None] * d) ** 2).sum(1)) - (ra + (rb - ra) * t)
    return f
def meche(pts, rs, k=.012):
    """une mèche, une corde : des boudins bout à bout"""
    rs = np.broadcast_to(rs, len(pts)); return colle(*[boudin(pts[i], pts[i + 1], rs[i], rs[i + 1]) for i in range(len(pts) - 1)], k=k)
def pave(c, d, r=.01, rot=None):
    c, d = np.float32(c), np.float32(d) - r; M = np.eye(3) if rot is None else rot
    def f(p): q = np.abs((p - c) @ M) - d; return np.sqrt((np.maximum(q, 0) ** 2).sum(1)) + np.minimum(q.max(1), 0) - r
    return f
def anneau(c, R, r, plat=1, rot=None, ez=1):
    c = np.float32(c); M = np.eye(3) if rot is None else rot
    def f(p): q = (p - c) @ M; h = np.hypot(q[:, 0], q[:, 2] / ez) - R; return np.hypot(h, q[:, 1] / plat) - r
    return f
def tour(noeuds, plis=0, prof=0, carre=2.):
    """une forme tournée : (hauteur, demi-largeur, demi-profondeur, avancée) à chaque étage ; `plis` autour, de profondeur `prof`"""
    N = np.array(noeuds, float); y = N[:, 0]; F = [PchipInterpolator(y, N[:, i]) for i in (1, 2, 3)]; D = F[0].derivative()
    def f(p):
        h = np.clip(p[:, 1], y[0], y[-1]); a, b, c = (g(h) for g in F); x, z = np.abs(p[:, 0]) / a, np.abs(p[:, 2] - c) / b; m = np.minimum(a, b); q = ((x ** carre + z ** carre) ** (1 / carre) - 1) * m / np.sqrt(1 + np.minimum(D(h) ** 2, 9))
        if plis: q = q + prof * np.cos(np.arctan2(p[:, 0], p[:, 2] - c) * plis) * np.clip((y[-1] - p[:, 1]) / (y[-1] - y[0]) * 1.6, 0, 1)
        e = np.maximum(y[0] - p[:, 1], p[:, 1] - y[-1]); return np.where(e > 0, np.sqrt(np.maximum(q, 0) ** 2 + e ** 2), np.maximum(q, e))
    return f
def colle(*fs, k=.03):
    def f(p):
        d = fs[0](p)
        for g in fs[1:]: e = g(p); h = np.clip(.5 + .5 * (e - d) / k, 0, 1); d = e + (d - e) * h - k * h * (1 - h)
        return d
    return f
def ote(f, *gs, k=.012):
    def h(p):
        d = f(p)
        for g in gs: e = -g(p); t = np.clip(.5 - .5 * (e - d) / k, 0, 1); d = e + (d - e) * t + k * t * (1 - t)
        return d
    return h
garde = lambda f, *gs, k=.012: ote(f, *[(lambda p, g=g: -g(p)) for g in gs], k=k)
gonfle = lambda f, e: lambda p: f(p) - e
coupe = lambda g: lambda p: g(p[:, 0], p[:, 1], p[:, 2])   # une région écrite à la main : négative là où l'on est dedans
def miroir(f): return lambda p: np.minimum(f(p), f(p * np.float32([-1, 1, 1])))
def tourne(ax, ay=0, az=0):
    c, s = np.cos, np.sin; return np.array([[c(ay), 0, s(ay)], [0, 1, 0], [-s(ay), 0, c(ay)]]) @ np.array([[1, 0, 0], [0, c(ax), -s(ax)], [0, s(ax), c(ax)]]) @ np.array([[c(az), -s(az), 0], [s(az), c(az), 0], [0, 0, 1]])
bosse = lambda f, freq, amp: lambda p: f(p) + amp * np.sin(p[:, 0] * freq + 1.3) * np.sin(p[:, 1] * freq * 1.1) * np.sin(p[:, 2] * freq + .7)
stries = lambda f, n, amp, c=(0, 0): lambda p: f(p) + amp * np.cos(np.arctan2(p[:, 0] - c[0], p[:, 2] - c[1]) * n + 1.5 * np.sin(p[:, 1] * 9))

# ---------- couleurs : (points, u autour, v le long) -> rouge vert bleu ----------
hexa = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def pose(c, h, m): return c + (hexa(h) - c) * np.clip(m, 0, 1)[:, None]
def bruit(p, f): return (np.sin(p[:, 0] * f + 2 * np.sin(p[:, 1] * f * .7)) + np.sin(p[:, 1] * f * 1.1 + 2 * np.sin(p[:, 2] * f * .8 + 1)) + np.sin(p[:, 2] * f * .9 + 2 * np.sin(p[:, 0] * f * .6 + 2))) / 3
def uni(h): return lambda p, u, v: np.tile(hexa(h), (len(p), 1)) * (1 + .025 * bruit(p, 14))[:, None]
def cotes(h, pas=.022, creux=.13): return lambda p, u, v: uni(h)(p, u, v) * (1 - creux * sm(.2, .9, np.cos(u * 2 * np.pi / pas)))[:, None]
def maille(h, pas=.026): return lambda p, u, v: uni(h)(p, u, v) * (1 - .10 * sm(.1, 1, np.cos((u + .35 * np.abs(((v / pas) % 1) - .5) * pas) * 2 * np.pi / pas)) - .05 * sm(.3, 1, np.cos(v * 2 * np.pi / pas)))[:, None]
def rayures(a, b, pas=.09, part=.5, axe='v'):
    return lambda p, u, v: pose(uni(a)(p, u, v), b, sm(.0, .06, part / 2 - np.abs((((v if axe == 'v' else u) / pas) % 1) - .5)))
def tartan(fond, bandes, pas=.2, biais=0):
    """le vrai principe du tartan : les mêmes fils dans les deux sens, mélangés moitié-moitié ; bandes = [(place de 0 à 1, largeur, couleur)]"""
    def fil(s):
        s = (s / pas) % 1; c = np.tile(hexa(fond), (len(s), 1))
        for a, l, h in bandes: c = pose(c, h, sm(-.012, .012, l / 2 - np.abs((s - a + .5) % 1 - .5)))
        return c
    return lambda p, u, v: (fil(u + biais * v) * .5 + fil(v - biais * u) * .5) * (1 + .02 * bruit(p, 14))[:, None]
def tweed(h, trait, pas=.075):
    def f(p, u, v): c = uni(h)(p, u, v) * (1 + .07 * np.sin(p[:, 0] * 310) * np.sin(p[:, 1] * 290) * np.cos(p[:, 2] * 300))[:, None]; g = np.minimum(np.abs((u / pas) % 1 - .5), np.abs((v / pas) % 1 - .5)); return pose(c, trait, .55 * sm(.06, .03, g))
    return f
def jacquard(h, haut, pas, a, b, bas=None):
    """un pull des Shetland : une bande de losanges et de points entre les hauteurs `haut`"""
    y0, y1 = haut
    def f(p, u, v):
        c = maille(h)(p, u, v); w = (v - y0) / (y1 - y0); q = np.abs((u / pas) % 1 - .5) * 2; k = (w > 0) & (w < 1); g = lambda y, l: sm(l, l * .7, np.abs(w - y)); e = lambda y, l: sm(1.12, .95, np.abs(w - y) / l + q)
        for m, hh in ((g(.07, .05), a), (g(.93, .05), a), (e(.5, .30), a), (e(.5, .15), b), (sm(1.12, .95, np.abs(w - .22) / .1 + (1 - q) * 2), b), (sm(1.12, .95, np.abs(w - .78) / .1 + (1 - q) * 2), b)): c = pose(c, hh, m * k)
        return c
    return f
def poil(h, clair=.13, n=34, c=(0, 0)):
    """des cheveux peignés depuis le sommet : des mèches plus claires et plus foncées"""
    def f(p, u, v): a = np.arctan2(p[:, 0] - c[0], p[:, 2] - c[1]); return np.clip(hexa(h)[None] * (1 + clair * np.sin(a * n + 1.5 * np.sin(p[:, 1] * 9)) * .6 + clair * .5 * np.sin(a * n * 2.3 + p[:, 1] * 6))[:, None], 0, 1)
    return f
def avec(c, *ajouts):
    """une couleur, puis des taches : (région négative dedans, couleur)"""
    def f(p, u, v):
        o = c(p, u, v)
        for g, h in ajouts: m = sm(.003, -.003, g(p)); o = pose(o, h, m) if isinstance(h, str) else o + (h(p, u, v) - o) * m[:, None]
        return o
    return f

# ---------- le personnage ----------
A = .7   # l'angle des bras au repos dans le modèle, comme les anciens
class Perso:
    def __init__(s, peau, jambes=0, buste=0, epaules=.20, bras=.42, carrure=1., ventre=0, hanches=1., cou=.085, leger=False):
        s.pieces, s.fils, s.yeux, s.peau = [], [], [], peau; s.cr = .44 + jambes; s.ep = 1.04 + jambes + buste; s.men = 1.172 + jambes + buste; s.sx, s.lb, s.ca, s.ve, s.ha = epaules, bras, carrure, ventre, hanches; s.r_cou, s.leger = cou, leger   # `leger` : un passant, pour ménager les téléphones
        d = np.array([np.sin(A), -np.cos(A), 0]); s.S = np.array([s.sx + .012, s.ep - .035, 0]); s.C = s.S + d * bras * .53; s.P = s.S + d * bras; s.d = d
    def met(s, f, c, os='corps', rep=None): s.pieces.append((f, c, os, rep)); return s
    def ceinture(s, haut, bas, y=.09):
        """le haut rentré dans le pantalon : la couleur change à la taille"""
        return avec(haut, (coupe(lambda X, Y, Z: Y - s.cr - y), bas))
    def tronc(s, bas=None, e=0, evase=0):
        """le buste, du bas du vêtement jusqu'au cou ; `e` : épaisseur en plus"""
        c, v, ep, b = s.ca, s.ve, s.ep, s.cr - .02 if bas is None else bas; m = s.cr + .02; N = [(b, .205 * s.ha * c + v * .45 + evase, .165 * s.ha + v * .5 + evase * .8, v * .28)] if b < m else []
        return gonfle(tour(N + [(m + .06, .205 * s.ha * c + v * .55 + evase * .5, .168 * s.ha + v * .62 + evase * .4, v * .42), ((m + ep) / 2 - .02, .20 * c + v * .62, .165 + v * .75, v * .45), (ep - .10, .205 * c + v * .2, .158 + v * .3, v * .15), (ep - .02, s.sx + .008, .142, -.003), (ep + .045, s.sx * .80, .118, -.008), (ep + .09, .118, .096, -.01), (ep + .145, .088, .085, -.008)]), e)
    def jambe(s, c, chaussure, semelle='#3a3230', r=(.098, .082), haut=None, ourlet=None, pied=(.094, .068, .152), tige=None):
        x = .108 * s.ha * s.ca + s.ve * .12; s.jx = x; t = miroir(boudin((x, haut or s.cr + .06, 0), (x, .13, -.005), *r)); s.met(garde(t, coupe(lambda X, Y, Z: .10 - Y)), c, 'jambe')
        if ourlet: s.met(miroir(anneau((x, .135, -.005), r[1] - .004, .02, 1.5)), ourlet, 'jambe')
        if tige: s.met(miroir(garde(boudin((x, tige[0], 0), (x, .08, .0), r[1] + tige[1]), coupe(lambda X, Y, Z: Y - tige[0]))), chaussure, 'jambe')
        a, b, l = pied; sol = coupe(lambda X, Y, Z: .03 - Y); f = miroir(colle(boule((x + .004, .062, .045), (a, b + .012, l)), boule((x, .085, -.02), (a * .9, .075, .08)), k=.05)); s.met(garde(f, sol), chaussure, 'jambe'); s.met(garde(gonfle(f, .007), coupe(lambda X, Y, Z: Y - .036), coupe(lambda X, Y, Z: -Y), k=.004), uni(semelle), 'jambe'); return s
    def manche(s, c, jusqua=1., r=(.088, .070), poignet=None, revers=None, mains=True, peau=None, gant=None):
        for g, n in ((1, 'brasG'), (-1, 'brasD')):
            m = np.array([g, 1, 1]); S, B = s.S * m, s.S * m + s.d * m * s.lb * jusqua; d = s.d * m; rep = (lambda p, S=S, d=d: (np.arctan2(p[:, 2], (p - S) @ np.array([d[1], -d[0], 0])) * .075, (p - S) @ d))
            s.met(garde(boudin(S - d * .015, B, *r), (lambda p, B=B, d=d: (p - B) @ d)), c, n, rep); R = tourne(0, 0, g * (A)); fin = r[1]
            if poignet: s.met(anneau(B - d * .012, fin - .012, .021, 1.5, R), poignet, n, rep)
            if revers: s.met(anneau(B - d * .02, fin - .004, .026, 1.5, R), revers, n, rep)
            if mains:
                W = s.P * m; pe = peau or uni(s.peau); q = gant or pe; av = np.array([0, 0, 1.]); h = lambda a, b=0, z=0: W + d * a + np.array([g * np.cos(A), np.sin(A), 0]) * b + av * z   # main le long du bras, la paume vers le corps, le pouce devant
                s.met(boudin(S + d * s.lb * .4, W + d * .01, .057, .049), pe, n, rep)
                s.met(colle(boule(h(.072), (.054, .068, .072)), *[boudin(h(.085, 0, z), h(.085 + l, -.010, z * 1.12), .0295, .026) for z, l in ((-.043, .062), (-.002, .078), (.039, .070))], boudin(h(.035, 0, .038), h(.090, -.020, .096), .0265, .0225), k=.018), q, n, rep)
        return s
    def tete(s, larg=.305, haut=.30, prof=.28, machoire=(.24, .19, .23), bas=.115, nez=(.05, .045, .05), nez_y=-.035, nez_c=None, oreille=(.042, .066, .034), joues=.5, peint=(), bouche=(.062, .9), bouche_y=-.128, rouge='#c9756a', yeux=(.122, .012), oeil=(.0245, .032), levre=None):
        y = s.hy = s.men + .285; s.lh, s.hh, s.ph = larg, haut, prof; s.crane = colle(boule((0, y, 0), (larg, haut, prof)), boule((0, y - bas, .015), machoire), k=.09); s.devant = lambda x, yy: s.touche(s.crane, x, yy)
        nz = s.devant(0, y + nez_y); T = hexa(s.peau); s.met(colle(boudin((0, s.ep + .02, -.01), (0, y - .14, -.01), s.r_cou), k=.01), uni(s.peau), 'cou'); hb = y + bouche_y
        def visage(p, u, v):
            o = uni(s.peau)(p, u, v); X, Y, Z = p.T; av = sm(.05, .12, Z)
            for g in (-1, 1): o = pose(o, rouge, joues * av * np.exp(-(((X - g * .175) / .062) ** 2 + ((Y - y + .075) / .045) ** 2)))
            o = pose(o, rouge, joues * .55 * av * np.exp(-((X / .05) ** 2 + ((Y - y - nez_y) / .05) ** 2)) * (Z > nz))
            for q in peint: o = q(o, X, Y - y, Z)
            if bouche:
                l, c = bouche; t = Y - (hb + c * (X * X - l * l * .35) * 2.2); m = sm(.0105, .006, np.abs(t) + .005 * (np.abs(X) / l) ** 2) * sm(l + .004, l - .006, np.abs(X)) * (Z > .05)
                if levre: o = pose(o, levre, sm(1.05, .85, np.hypot(X / (l * .62), t / .021)) * (Z > .05))
                o = pose(o, '#%02x%02x%02x' % tuple(int(255 * k) for k in T * [.42, .30, .30]), m)
            return o
        f = colle(s.crane, boule((0, y + nez_y, nz + nez[2] * .35), nez), k=.022); s.met(f, visage, 'tete')
        if oreille: s.met(miroir(ote(boule((larg * 1.03, y - .03, -.012), oreille), boule((larg * 1.03 + oreille[0] * .7, y - .03, .016), np.array(oreille) * [.5, .6, .7]))), avec(uni(s.peau), (coupe(lambda X, Y, Z: np.hypot((np.abs(X) - larg - .048) / .5, Y - y + .03) - .04), lambda p, u, v: pose(uni(s.peau)(p, u, v), rouge, np.full(len(p), .35)))), 'tete')
        if yeux:
            ex, ey = yeux
            for g in (-1, 1): z = s.devant(g * ex, y + ey); e = .012; nx = (s.devant(g * ex - e, y + ey) - s.devant(g * ex + e, y + ey)) / (2 * e); ny = (s.devant(g * ex, y + ey - e) - s.devant(g * ex, y + ey + e)) / (2 * e); n = np.array([nx, ny, 1]); n /= np.linalg.norm(n); s.yeux.append([round(float(q), 4) for q in (g * ex, y + ey, z, *n, *oeil)])
        return s
    def touche(s, f, x, y, z0=.6):
        """le premier point de la surface, vu de face"""
        z = np.linspace(z0, -.2, 1601, dtype=np.float32); d = f(np.stack([np.full_like(z, x), np.full_like(z, y), z], 1)); k = np.argmax(d < 0); return float(z[k]) if d[k] < 0 else 0.
    def fil(s, pts, r, c, os='tete', n=7, pas=26, ferme=False):
        """un trait en relief (sourcil, monture de lunettes, lacet), à part de la peau"""
        P = np.array(pts, float); t = np.linspace(0, 1, len(P)); T = np.linspace(0, 1, pas); P = np.stack([PchipInterpolator(t, P[:, i])(T) for i in range(3)], 1) if len(P) > 2 and not ferme else P if ferme else np.stack([np.interp(T, t, P[:, i]) for i in range(3)], 1)
        r = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, np.size(r)), np.atleast_1d(r)); s.fils.append((P, r, c, os, n, ferme)); return s
    def sourcils(s, c, y=.085, x=(.075, .175), r=.013, arc=.018, penche=-.012, avance=.004):
        for g in (-1, 1): q = np.linspace(0, 1, 6); X = x[0] + (x[1] - x[0]) * q; Y = s.hy + y + arc * np.sin(q * np.pi) + penche * (q - .5); s.fil([(g * a, b, s.devant(g * a, b) + avance) for a, b in zip(X, Y)], [r * .75, r, r, r * .5], c)
        return s
    def lunettes(s, c, x=.122, y=.008, r=(.075, .068), e=.0075, pointe=0, avance=.03):
        z = max(s.devant(x + r[0] * .3, s.hy + y), s.devant(x, s.hy + y)) + avance - .012; t = np.linspace(0, 2 * np.pi, 24, endpoint=False)
        for g in (-1, 1):
            X, Y = x + r[0] * np.cos(t), y + r[1] * np.sin(t) + pointe * np.clip(np.cos(t - .7), 0, 1) ** 4; s.fil([(g * a, s.hy + b, z - .55 * max(0, a - x) ** 1.0 * .5) for a, b in zip(X, Y)], e, c, ferme=True)
            s.fil([(g * (x + r[0]), s.hy + y + .012, z - .02), (g * s.lh * .90, s.hy + y + .014, z * .60), (g * (s.lh + .010), s.hy + y + .008, .02)], e * .85, c, pas=8)
        s.fil([(-(x - r[0]), s.hy + y + .01, z), (0, s.hy + y + .026, z + .012), (x - r[0], s.hy + y + .01, z)], e, c, pas=8); return s
    def cheveux(s, c, e=.03, front=.115, tempe=.0, nuque=-.2, n=26, amp=.004, recul=.012, os='tete', sous=None):
        """une calotte de cheveux : `front` hauteur de la lisière au-dessus des yeux, `tempe` la descend devant l'oreille, `nuque` son bas derrière"""
        y = s.hy; f = stries(gonfle(boule((0, y, -.004), (s.lh, s.hh, s.ph)), e), n, amp); face = coupe(lambda X, Y, Z: np.maximum(Y - y - front + .35 * np.abs(X) ** 1.5 * (1 if tempe >= 0 else -1), recul - Z)); bas = coupe(lambda X, Y, Z: np.maximum(y + nuque - Y + .35 * np.maximum(0, .05 - Z) * 0, -9 if sous is None else Y - y - sous))   # `sous` : coupée net sous un chapeau
        s.met(ote(garde(f, bas, k=.035), face, k=.024), c, os); return s

# ---------- la cuisson ----------
def evalue(P, pieces): return np.stack([f(P).astype(np.float32) for f, *_ in pieces])
def champ(s, h=.0095):
    pieces = s.pieces; bras = np.array([q[2][:4] == 'bras' for q in pieces]); epaule = lambda P: sm(.16, .05, np.linalg.norm(np.abs(P) * [1, 1, 0] - s.S, axis=1) - np.abs(P[:, 2]) * 0)   # le bras se fond dans l'épaule, le reste se touche à peine
    lo, hi = np.array([-.75, -.03, -.55]), np.array([.75, 2.35, .62]); g = 3; n = np.ceil((hi - lo) / (h * g)).astype(int); ax = [lo[i] + np.arange(n[i]) * h * g for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype(np.float32); D = evalue(G, pieces).min(0).reshape(n)
    F = zoom(D, [((k - 1) * g + 1) / k for k in n], order=1, grid_mode=False); k = np.argwhere(np.abs(F) < .055); P = (lo + k * h).astype(np.float32); v = np.empty(len(P), np.float32)
    for i in range(0, len(P), 400000):
        E = evalue(P[i:i + 400000], pieces); a = E.argmin(0); m = E.min(0); E[a, np.arange(len(a))] = 9; b = E.min(0); K = .007 + .040 * epaule(P[i:i + 400000]) * ((bras[a] != bras[E.argmin(0)])); t = np.clip(.5 + .5 * (b - m) / K, 0, 1); v[i:i + 400000] = b + (m - b) * t - K * t * (1 - t)   # les pièces se fondent à peine l'une dans l'autre
    F[tuple(k.T)] = v; return F, lo, h
def tuyau(P, r, n, ferme):
    m = len(P); T = np.roll(P, -1, 0) - np.roll(P, 1, 0) if ferme else np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; U = np.cross(T, [0, 0, 1.]); U[np.linalg.norm(U, axis=1) < .1] = [1, 0, 0]; U /= np.linalg.norm(U, axis=1)[:, None]; W = np.cross(T, U); a = np.arange(n) * 2 * np.pi / n
    V = (P[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * U[:, None] + np.sin(a)[None, :, None] * W[:, None])).reshape(-1, 3); F = [(i * n + j, i * n + (j + 1) % n, ((i + 1) % m) * n + (j + 1) % n, ((i + 1) % m) * n + j) for i in range(m if ferme else m - 1) for j in range(n)]
    if not ferme: V = np.concatenate([V, P[:1] - T[:1] * r[0] * .6, P[-1:] + T[-1:] * r[-1] * .6]); e = m * n; F += [(e, (j + 1) % n, j) for j in range(n)] + [(e + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n) for j in range(n)]
    return V, F
def glb(chemin, V, N, UV, T, bras, tete, image):
    """un .glb serré : positions sur 16 bits, normales sur 8 ; deux fois plus léger que l'export de Blender"""
    lo, hi = V.min(0), V.max(0); mi, ec = (lo + hi) / 2, float((hi - lo).max() / 2); q = np.round((V - mi) / ec * 32767).astype(np.int16); n4 = lambda a, t: np.concatenate([a, np.zeros((len(a), 4 - a.shape[1]), t)], 1).astype(t)
    B = [(n4(q, np.int16).tobytes(), 8, 5122, 'VEC3', 'POSITION'), (n4(np.round(N * 127).astype(np.int8), np.int8).tobytes(), 4, 5120, 'VEC3', 'NORMAL'), (np.round(np.clip(np.stack([UV[:, 0], 1 - UV[:, 1]], 1), 0, 1) * 65535).astype(np.uint16).tobytes(), 4, 5123, 'VEC2', 'TEXCOORD_0'), (n4(np.round(np.clip(bras, 0, 1) * 255).astype(np.uint8), np.uint8).tobytes(), 4, 5121, 'VEC2', '_BRAS'), (n4(np.round(np.clip(tete, 0, 1) * 255).astype(np.uint8)[:, None], np.uint8).tobytes(), 4, 5121, 'SCALAR', '_TETE')]
    J = dict(asset=dict(version='2.0', generator='Chatterville, atelier/pate.py'), extensionsUsed=['KHR_mesh_quantization', 'EXT_texture_webp'], extensionsRequired=['KHR_mesh_quantization', 'EXT_texture_webp'], scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, translation=[float(x) for x in mi], scale=[ec] * 3)], bufferViews=[], accessors=[], materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0))], textures=[dict(extensions=dict(EXT_texture_webp=dict(source=0)))], images=[dict(bufferView=6, mimeType='image/webp')], samplers=[]); at, b = {}, b''
    for d, pas, ct, ty, nom in B: J['bufferViews'].append(dict(buffer=0, byteOffset=len(b), byteLength=len(d), byteStride=pas, target=34962)); a = dict(bufferView=len(J['accessors']), componentType=ct, count=len(V), type=ty, normalized=True); at[nom] = len(J['accessors']); J['accessors'].append(a); b += d
    J['accessors'][0].update(min=[int(x) for x in q.min(0)], max=[int(x) for x in q.max(0)]); d = T.astype(np.uint16).tobytes(); J['bufferViews'].append(dict(buffer=0, byteOffset=len(b), byteLength=len(d), target=34963)); J['accessors'].append(dict(bufferView=5, componentType=5123, count=T.size, type='SCALAR')); b += d + b'\0' * (-len(d) % 4)
    J['bufferViews'].append(dict(buffer=0, byteOffset=len(b), byteLength=len(image))); b += image + b'\0' * (-len(image) % 4); J['buffers'] = [dict(byteLength=len(b))]; J['meshes'] = [dict(primitives=[dict(attributes=at, indices=5, material=0)])]; del J['samplers']; j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(chemin, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(b)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(b), b'BIN\0') + b)

def cuire(s, chemin):
    import bpy; from PIL import Image; from skimage.measure import marching_cubes; triangles, cote = (6500, 768) if s.leger else (9500, 1024)
    F, lo, h = champ(s); V, T, _, _ = marching_cubes(F, 0); V = V * h + lo; bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], T[:, ::-1].tolist()); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); reste = set(bm.verts); jette = []   # les miettes
    while reste:
        pile = [reste.pop()]; bloc = [pile[0]]
        while pile:
            for e in pile.pop().link_edges:
                for v in e.verts:
                    if v in reste: reste.remove(v); pile.append(v); bloc.append(v)
        if len(bloc) < 150: jette += bloc
    bmesh.ops.delete(bm, geom=jette, context='VERTS'); bm.to_mesh(me); bm.free()
    tubes = [tuyau(P, r, n, f) for P, r, _, _, n, f in s.fils]; nt = sum(sum(len(f) - 2 for f in t[1]) for t in tubes); m = o.modifiers.new('l', 'SMOOTH'); m.factor, m.iterations = .5, 2; bpy.ops.object.modifier_apply(modifier='l'); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, (triangles - nt) / len(me.polygons)); bpy.ops.object.modifier_apply(modifier='d')
    V = np.array([v.co for v in me.vertices]); T = [tuple(f.vertices) for f in me.polygons]; fil = [-1] * len(T); of = [-1] * len(V)
    for i, (v, f) in enumerate(tubes): T += [tuple(a + len(V) for a in q) for q in f]; fil += [i] * len(f); V = np.concatenate([V, v]); of += [i] * len(v)
    me = bpy.data.meshes.new('t'); me.from_pydata(V.tolist(), [], T); a = me.attributes.new('fil', 'INT', 'FACE'); a.data.foreach_set('value', fil); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.2, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth()
    nl = len(me.loops); g = lambda d, k, n, t=np.float32: (lambda x: (d.foreach_get(k, x), x)[1])(np.empty(n, t)); uv = g(me.uv_layers[0].data, 'uv', nl * 2).reshape(-1, 2); vi = g(me.loops, 'vertex_index', nl, np.int32); fil = np.array([d.value for d in me.attributes['fil'].data]); L = np.arange(nl).reshape(-1, 3); of = np.array(of); T = vi.reshape(-1, 3)
    # normales lues dans le champ pour la peau, plus douces que celles des triangles
    lit = lambda p: map_coordinates(F, ((p - lo) / h).T, order=1, mode='nearest'); nn = g(me.vertices, 'normal', len(V) * 3).reshape(-1, 3); e = .012; gr = np.stack([lit(V + np.eye(3)[i] * e) - lit(V - np.eye(3)[i] * e) for i in range(3)], 1); gr /= np.linalg.norm(gr, axis=1)[:, None] + 1e-9; N = np.where(((of < 0) & ((gr * nn).sum(1) > .3))[:, None], gr * .75 + nn * .25, nn); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    # l'image : chaque point de la carte retrouve sa place en 3D, puis sa pièce
    Q = np.zeros((cote, cote, 3), np.float32); M = np.zeros((cote, cote, 3), np.float32); I = np.full((cote, cote), -2); px = uv * cote
    for t in range(len(L)):
        a, b, c = px[L[t]]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9: continue
        x0, y0 = np.maximum(0, np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1); x1, y1 = np.minimum(cote, np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1); gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); w1 = ((gx - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (gy - a[1])) / d; w2 = ((b[0] - a[0]) * (gy - a[1]) - (gx - a[0]) * (b[1] - a[1])) / d; r = .75 / max(1, abs(d) ** .5); k = (w1 > -r) & (w2 > -r) & (w1 + w2 < 1 + r) & ((I[y0:y1, x0:x1] == -2) | ((w1 >= 0) & (w2 >= 0) & (w1 + w2 <= 1)))
        W = np.stack([1 - w1 - w2, w1, w2], -1)[k]; Q[y0:y1, x0:x1][k] = W @ V[T[t]]; M[y0:y1, x0:x1][k] = W @ N[T[t]]; I[y0:y1, x0:x1][k] = fil[t]
    ok = I > -2; P, n_, i_ = Q[ok], M[ok], I[ok]; C = np.zeros((len(P), 3), np.float32); u, v = np.arctan2(P[:, 0], P[:, 2]) * .27, P[:, 1]
    for a in range(0, len(P), 300000):
        z = slice(a, a + 300000); q = evalue(P[z], s.pieces).argmin(0)
        for j, (f, c, _, rep) in enumerate(s.pieces):
            k = q == j
            if k.any(): p = P[z][k]; U, W = rep(p) if rep else (u[z][k], v[z][k]); C[np.arange(len(P))[z][k]] = c(p, U, W)
    for j, x in enumerate(s.fils):
        k = i_ == j
        if k.any(): C[k] = hexa(x[2])
    ao = np.ones(len(P))
    for d, f in ((.03, .30), (.08, .30)): ao -= f * np.clip(1 - lit(P + n_ * d) / (d * .82), 0, 1)
    C = np.clip(C, 0, 1) * (1 - (1 - ao)[:, None] * np.array([.62, .92, .95])); im = np.zeros((cote, cote, 3), np.float32); im[ok] = C; from scipy.ndimage import distance_transform_edt; ix = distance_transform_edt(~ok, return_distances=False, return_indices=True); im = im[ix[0], ix[1]][::-1]; b = io.BytesIO(); Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(b, 'WEBP', quality=86, method=6)
    # le poids des os
    noms = [q[2] for q in s.pieces]; E = evalue(V, s.pieces); grp = lambda *n: E[[i for i, x in enumerate(noms) if x in n]].min(0) if any(x in n for x in noms) else np.full(len(V), 9.); dc, dt = grp('corps', 'jambe', 'cou'), grp('tete', 'long'); br = np.zeros((len(V), 2)); cote_ = np.where(V[:, 0] > 0, 1, -1)[:, None]; W = V * np.concatenate([cote_, np.ones((len(V), 2))], 1); t = (W - s.S) @ s.d; db = grp('brasG', 'brasD'); x = sm(-.015, .03, dc - db) * sm(-.075, .05, t); w = sm(s.lb * .2, s.lb * .4, t); x = x * (1 - w) + sm(-.012, .003, dc - db) * w; te = np.linalg.norm(s.C - s.S); br[:, 0] = x; br[:, 1] = x * sm(te - .06, te + .06, t)
    br *= 1 - sm(-.012, .012, np.minimum(dc, db) - dt)[:, None]
    y = V[:, 1]; tt = sm(-.012, .012, np.minimum(dc, db) - dt) * np.where(grp('long') < grp('tete') - .001, .35 + .65 * sm(s.ep - .02, s.men + .1, y), 1); tt = np.maximum(tt, sm(s.men - .05, s.men + .05, y) * (grp('cou') < .01) * (np.hypot(V[:, 0], V[:, 2]) < .2))
    for i, q in enumerate(s.fils): k = of == i; br[k] = 0; tt[k] = q[3] == 'tete'
    tt = tt * (1 - br[:, 0])
    # un sommet par couple (point, place sur l'image)
    cle = np.concatenate([vi[:, None], np.round(uv * 65535).astype(np.int64)], 1); _, un, inv = np.unique(cle, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); v = vi[un]; assert len(un) < 65536
    glb(chemin, V[v], N[v], uv[un], inv.reshape(-1, 3), br[v], tt[v], b.getvalue()); H = float(np.ptp(V[:, 1])); y0 = float(V[:, 1].min())
    # le bras au repos : le plus près du corps sans entrer dedans
    corps = V[(br[:, 0] < .25) & (tt < .5)]; L_ = s.lb; phi = .16
    while phi < A:
        c = s.S[:2] + np.array([np.sin(phi), -np.cos(phi)]) * L_ * .53; q = phi - .1; pts = [c + np.array([np.sin(q), -np.cos(q)]) * L_ * .75 * k for k in (.1, .4, .7, 1)]
        if all(a[0] - .062 > np.abs(corps[np.abs(corps[:, 1] - a[1]) < .03, 0]).max(initial=0) for a in pts): break
        phi += .02
    a = lambda z: [round(float(z[0]), 4), round(float(z[1] - y0), 4), round(float(z[2]), 4)]
    print(os.path.basename(chemin), len(T), 'triangles', len(un), 'sommets', os.path.getsize(chemin) // 1024, 'Ko', flush=True)
    return dict(h=round(H * .83, 2), bras=dict(x=.15, y=.55, ay=.47), taille=round((s.cr + .1 - y0) / H, 3), menton=round((s.men + .03 - y0) / H, 3), yeux=s.yeux, os=dict(epaule=a(s.S), coude=a(s.C), angle=A, repos=round(min(phi, A), 3)))
