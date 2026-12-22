"""python styles.py <dossier exr> <ville> <heure> <dossier sortie> [largeur] : tire les trois directions graphiques d'un même calcul.
 a = maquette (lumière calculée), b = affiche (aplats et trait), c = gouache (décor peint)."""
import sys, json, os
from lire import *; from scipy.ndimage import gaussian_filter as G, uniform_filter, shift, median_filter, zoom; from PIL import Image
src, ville, heure, out = sys.argv[1:5]; soir = heure == 'soir'; os.makedirs(out, exist_ok=True)
import importlib.util, re
TXT = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), ville + '.py')).read(); BR = re.findall(r"brume='(#\w+)'", TXT)[1 if soir else 0]; CIEL = re.findall(r"ciel=\('(#\w+)', '(#\w+)'\)", TXT)[1 if soir else 0]
hexl = lambda h: np.array([((int(h[i:i+2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5)], np.float32)
P = lire(f'{src}/{ville}-{heure}.exr'); g = lambda n: next(v for k, v in P.items() if k.endswith(n)); X = g('Combined')[..., :3].copy(); Z = g('Depth.Z'); A = np.clip(g('Diffuse Color')[..., :3], 0, 1).copy(); E = g('Emission')[..., :3].copy(); Nn = np.stack([g('Normal.' + q) for q in 'XYZ'], -1); h, w = Z.shape; S = w / 4096
ciel = Z > 1e4; Y = np.where(ciel, 200, Z - 90)
trou = ciel & (np.arange(h)[:, None] > .45 * h)
b = lambda x, s: np.stack([G(x[..., i], s) for i in range(x.shape[-1])], -1) if x.ndim == 3 else G(x, s)
if trou.any():   # joints ouverts entre deux motifs de pavage : on prolonge la couleur voisine
    ok = (~trou).astype(np.float32)
    for V_ in (X, A): f_ = b(V_ * ok[..., None], 5 * S) / np.maximum(G(ok, 5 * S), 1e-3)[..., None]; V_[trou] = f_[trou] * .6
    E[trou] = 0; ciel = ciel & ~trou; Z = np.where(trou, 80, Z); Y = np.where(trou, -10, Y); Nn[trou] = (0, 0, 1)
fin = lambda x, y, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - x) / (y - x), 0, 1))
def halo(x, seuil, s, k):   # lueur douce autour des lumières, calculée au quart de la taille
    q = x[::4, ::4]; q = np.maximum(q - seuil, 0); r = sum(b(q, z * S) for z in s) / len(s); r = np.stack([zoom(r[..., i], (h / r.shape[0], w / r.shape[1]), order=1) for i in range(3)], -1); return x + r * k
def ecrire(n, x, q=90): Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{out}/{ville}-{heure}-{n}.webp', quality=q, method=5)
# A : la brume donne la profondeur
f = (np.clip((Y - 9) / 34, 0, 1) * (.42 if not soir else .5))[..., None] * ~ciel[..., None]; lin = X * (1 - f) + hexl(BR) * f * (.95 if not soir else .5)
lin = halo(lin, 1.0, (4, 14), .5 if soir else .18); a = srgb(neutre(lin * (1.12 if not soir else 1.25))); ecrire('a', a)
lum = lambda x: x @ np.array([.2126, .7152, .0722], np.float32)
# C : gouache, on moyenne la couleur dans la direction la plus calme (Kuwahara à huit secteurs)
def pinceau(x, r, q=7):
    m = b(x, r * .55); v = lum(np.maximum(b(x * x, r * .55) - m * m, 0)); num = 0; den = 0
    for k in range(8):
        d = (int(round(r * np.sin(k * np.pi / 4))), int(round(r * np.cos(k * np.pi / 4)))); mm = np.roll(m, d, (0, 1)); vv = np.roll(v, d, (0, 1)); p = 1 / (1e-5 + vv) ** (q / 4); num = num + mm * p[..., None]; den = den + p
    return num / den[..., None]
c = a.copy(); L = lum(c)[..., None]; c = L + (c - L) * 1.18; c = c + (np.array([.05, .015, -.05]) * fin(.45, .9, L) + np.array([-.03, -.005, .055]) * (1 - fin(.1, .5, L))) * (.8 if not soir else .5)
fond = fin(9, 16, Y)[..., None]; p1 = pinceau(c, max(1.5, 3 * S)); p2 = pinceau(p1, max(2.5, 9 * S)); c = p1 * (1 - fond) + p2 * fond
r = np.random.default_rng(1); gr = lambda sx, sy: (lambda n: n / n.std())(G(r.standard_normal((h, w)).astype(np.float32), (sy * S, sx * S))); tx = gr(14, 2.2) * .5 + gr(2.2, 12) * .3 + gr(1.6, 1.6) * .5; c = c * (1 + tx[..., None] * .022)
if not soir and True:   # nuages peints
    n = sum(G(r.standard_normal((h // 8, w // 8)), (s * S * .55, s * S * 1.8)) * s * S for s in (6, 13, 28)); n = zoom((n - n.mean()) / n.std(), (h / n.shape[0], w / n.shape[1]), order=1)[:h, :w]; k = (fin(.35, 1.5, n) * .75)[..., None] * G(ciel.astype(np.float32), 1.5)[..., None]; c = c * (1 - k) + np.array([1, .975, .93]) * k
ecrire('c', c)
# B : aplats, ombre franche colorée, trait
Af = A.copy()
for i in range(3): Af[..., i] = median_filter(A[..., i], size=3)
Af = pinceau(Af, max(1.5, 2.6 * S), 8); sol = (Nn[..., 2] > .8) & (Y < 6); sol = G((sol & (np.abs(-4.6 + 23 * (1 - (np.arange(h)[:, None] + .5) / h) - 34 + 34 * 90 / (90 + Y)) < .15)).astype(np.float32), 2 * S)[..., None] * .7; Af = Af * (1 - sol) + b(Af, 34 * S) * sol; ir = lum(X - E) / np.maximum(lum(A), .03); ir = G(ir, 1.2 * S) * (1 - sol[..., 0] / .7) + G(ir, 7 * S) * sol[..., 0] / .7; ref = np.percentile(ir[~ciel & (Y < 9)], 88 if not soir else 97); t = ir / ref
# le soir, seules les flaques des lampes sont en pleine lumière, tout le reste est bleu nuit
e1, e2 = (fin(.30, .36, t), fin(.08, .12, t)) if not soir else (fin(.55, .85, t), fin(.05, .11, t))
sv = lambda x, k: np.clip(lum(x)[..., None] + (x - lum(x)[..., None]) * k, 0, 1); base = sv(srgb(Af), 1.42) ** .86
omb = np.array([.60, .56, .80]) if not soir else np.array([.44, .40, .74]); nuit = np.array([.38, .32, .62]) if not soir else np.array([.28, .26, .56]); plein = np.array([1.06, 1.0, .9]) if not soir else np.array([1.0, .74, .62])
af = base * (omb * (1 - e1[..., None]) + plein * e1[..., None]) * (1 - (1 - e2[..., None]) * (1 - nuit / omb)); em = srgb(neutre(E)); ke = fin(.05, .3, lum(E))[..., None]; af = af * (1 - ke) + np.clip(sv(em, 1.3) + (.12 if soir else 0), 0, 1) * ke
ht = srgb(hexl(CIEL[0])); lo = srgb(hexl(CIEL[1])); v = np.linspace(1, 0, h)[:, None, None]; gg = np.floor(fin(.62, 1, v) * 6) / 5; cl = np.clip(lo * (1 - gg) + ht * gg, 0, 1) * np.ones((h, w, 1)); yy, xx = np.mgrid[0:h, 0:w]; so = np.hypot(xx - .3 * w, yy - .13 * h) < .052 * w; cl = np.where(so[..., None], np.array([1, .95, .82]) if not soir else np.array([1, .72, .5]), cl)
fb = (np.round(np.clip((Y - 10) / 30, 0, 1) * 4) / 4 * .5)[..., None]; af = af * (1 - fb) + sv(srgb(hexl(BR)), 1.3) * fb; af = np.where(ciel[..., None], cl, af)
d = lambda x: np.maximum(np.abs(x - np.roll(x, max(1, int(1.4 * S)), 0)), np.abs(x - np.roll(x, max(1, int(1.4 * S)), 1))); tr = np.maximum(fin(.25, .6, d(np.minimum(Y, 60))) * (1 - sol[..., 0] / .7 * .9) , .75 * fin(.55, 1.1, d(Nn).sum(-1)) * (lum(A) > .0) * (Y < 9) * (1 - sol[..., 0] / .7 * .92)); tr[:4] = 0; tr[:, :4] = 0; tr = G(np.clip(tr, 0, 1), .8 * S) * (1 - .55 * fin(9, 30, Y)); af = af * (1 - tr[..., None] * .82) + np.array([.12, .10, .26]) * tr[..., None] * .82
ecrire('b', af, 92)
if heure == 'jour':
    o = np.where((Y > 6.6) | ciel, 255, np.clip((Y + 12) / 18.6 * 250, 0, 250)); H = 34 - (0)  # tout ce qui est au sol ne cache personne
    v = -4.6 + 23 * (1 - (np.arange(h) + .5) / h); zz = 34 + (v[:, None] - 34) * (90 + Y) / 90; o[zz < .16] = 255; Image.fromarray(o.astype(np.uint8)).save(f'{out}/{ville}-profondeur.png', optimize=False)
l = np.load(f'{src}/{ville}-{heure}-lumiere.npy')[::-1]; l = np.maximum(b(l, .8), 0); k = float(np.percentile(l, 99.5)); Image.fromarray((np.clip(l / k, 0, 1) ** .5 * 255).astype(np.uint8)).save(f'{out}/{ville}-{heure}-lumiere.png'); open(f'{out}/{ville}-{heure}-lumiere.txt', 'w').write(str(round(k, 4)))
