"""Suzhou, quartier de Ping'an : maisons blanches aux tuiles noires, murs à redents, boutiques de bois, le canal, le pont en demi-lune, les bateaux à capote noire ; au fond, la pagode et les collines dans la brume."""
from kit import *
from perouse import coppi as coppi_
G = [(-24.5, -1.6), (-16, 5.6), (-6.6, 7.5)]; D = [(6.9, 7.5), (16, 5.6), (24.5, -1.6)]
CHAUX = '#f1eee6'; TUILE = '#4a5058'; BOIS = '#6b3326'; NOIR = '#2b211e'; OR = '#e3b75a'; ROUGE = '#c9281e'; GRES = '#b9b8b0'; EAU = -.36; PIN = 'MaShanZheng-enseignes.ttf'; ROND = (0, 1.3); BORD = 6.7; QUAI = 4.3   # BORD : où la place s'arrête, QUAI : demi-largeur du canal
PANIERS |= {'shucai': ('chou', 'aubergine', 'piment', 'poireau', 'radis', 'carotte', 'salade', 'tomate'), 'shuiguo': ('orange', 'grenade', 'verte', 'pomme', 'mangue', 'orange', 'pomme', 'fraise')}
def coppi(*a): coppi_(*a, vieux=('#7f8890', '#2f353c'), fond='#30353b')
def lanterne(B, x, y, z, r=.2, c=ROUGE, signe=None, fil=.25):
    """lanterne ronde pendue : z est son milieu"""
    B.tube('mat', [(x, y, z + r * .85), (x, y, z + r * .85 + fil)], .008, NOIR, 4)
    B.tour('vitre_allumee', x, y, z, [(r * .45, -r * .8), (r * .86, -r * .5), (r, 0), (r * .86, r * .5), (r * .45, r * .8)], c, 14, fonds=False, rond=1)
    for s in (-1, 1): B.tour('peinture', x, y, z + s * r * .86 - .02, [(r * .46, 0), (r * .5, .02), (r * .46, .045)], OR, 12)
    B.tube('mat', [(x, y, z - r * .85), (x, y, z - r * 1.15)], .008, OR, 4); B.tour('mat', x, y, z - r * 2.1, [(.012, 0), (r * .14, r * .1), (r * .1, r * .85), (.012, r * .95)], '#e0a53a', 7)
    if signe: B.texte('mat', signe, PIN, x, y - .012, z, r * .95, '#ffe6a0', None, .008, 1, autour=r)
def treillis(B, x, z, w, h, y, c=BOIS, pas=.17, motif=0):
    """croisillons de bois devant une vitre : cadres emboîtés et barreaux, comme les fenêtres des jardins de Suzhou"""
    for s in (-1, 1): B.box('peinture', x + s * (w / 2 - .03), y, z, .06, .06, h, c, .006); B.box('peinture', x, y, z + (h - .06) * (s > 0), w, .06, .06, c, .006)
    if motif:
        a, b = w * .26, h * .26
        for s in (-1, 1): B.box('peinture', x + s * a, y, z + h / 2 - b, .035, .035, 2 * b, c, 0); B.box('peinture', x, y, z + h / 2 + s * b - .017, 2 * a, .035, .035, c, 0); B.box('peinture', x + s * (a + w / 2) / 2, y, z + h / 2 - .017, w / 2 - a, .034, .035, c, 0); B.box('peinture', x, y, z + h / 2 + s * (b + h / 2) / 2 - (h / 2 - b) / 2, .034, .035, h / 2 - b, c, 0)
    else:
        n = max(2, round(w / pas)); [B.box('peinture', x - w / 2 + w * k / n, y, z + .06, .028, .032, h - .12, c, 0) for k in range(1, n)]
        for q in (.24, .76): B.box('peinture', x, y - .002, z + h * q, w - .1, .034, .03, c, 0)
def rebord(B, w, z, av, haut=.42, y0=0.):
    """petit toit de tuiles noires au-dessus d'une boutique, aux coins relevés"""
    B.box('bois', 0, y0 - av / 2, z - .13, w, av, .05, '#7a4a34', .008); coppi(B, w, av + .12, haut, z, y0 - av, TUILE); B.box('mat', 0, y0 - .02, z + haut + .04, w, .16, .13, '#3c4148', .03)
    for s in (-1, 1): B.tube('mat', [(s * (w / 2 - .02), y0, z + haut + .12), (s * w / 2, y0 - av * .7, z + .2), (s * (w / 2 + .02), y0 - av - .08, z + .12), (s * (w / 2 + .1), y0 - av - .3, z + .34)], [.07, .065, .055, .02], '#3c4148', 7, doux=2)
def redents(B, x, prof, z0, haut, y0=-.42):
    """mur blanc à redents entre deux maisons, coiffé de tuiles (la tête de cheval)"""
    e = .34; n = 3; L = prof / (2 * n - 1)
    B.box('crepi', x, y0 + .3, z0 * 0, e, .6, haut - .1, CHAUX, .012)
    for k in range(n):
        ya = y0 + k * L; z = haut + k * .62; B.box('crepi', x, ya + (prof / 2 - k * L) / 2 + .2, haut - .6 + max(0, k - 1) * .62, e - .004 * k, prof / 2 - k * L + .4, .6 + min(1, k) * .62, CHAUX, .01)
        B.box('mat', x, ya + L * .5, z, e + .22, L + .3, .09, '#565c64', .015); B.prisme('mat', [(x - e / 2 - .15, z + .09), (x + e / 2 + .15, z + .09), (x, z + .26)], ya - .14, ya + L + .14, TUILE)
        B.tube('mat', [(x, ya + L * .7, z + .27), (x, ya + .1, z + .28), (x, ya - .2, z + .36), (x, ya - .34, z + .58)], [.05, .055, .05, .02], '#3c4148', 6, doux=2)
def vitrine_lanternes(B, x0, x1, z0, z1, y):
    w = x1 - x0; [B.box('interieur', x0 + w * (k + .5) / 4, y - .035, z0, w / 4, .03, z1 - z0, nuance('#ffca80', .05), 0) for k in range(4)]; B.box('bois', (x0 + x1) / 2, y - .12, z0, w, .4, .04, '#7a5232', .005); n = max(2, int(w / .42))
    for k in range(n):
        x = x0 + w * (k + .5) / n; c = (ROUGE, '#f0b23a', '#e0587a', '#3f8f7a', '#d9612a')[k % 5]; lanterne(B, x, y - .17, z1 - .42 - .16 * (k % 2), .15, c, None, .12)
        if k % 2: B.tour('lueur', x, y - .16, z0 + .06, [(.1, 0), (.12, .12), (.1, .24)], ('#f7d9a0', '#f2a8b8')[k // 2 % 2], 6, fonds=False); B.tour('peinture', x, y - .16, z0 + .04, [(.11, 0), (.11, .025)], BOIS, 6); B.tour('peinture', x, y - .16, z0 + .3, [(.11, 0), (.03, .06)], BOIS, 6)
        else: lapin(B, x, y - .16, z0 + .04)
def lapin(B, x, y, z, e=1.):
    """la lanterne lapin des enfants, sur ses roulettes"""
    B.boule('lueur', x, y, z + .13 * e, .1 * e, '#fbeee0', (1.3, .8, .9)); B.boule('lueur', x - .12 * e, y, z + .2 * e, .065 * e, '#fbeee0'); [B.tube('lueur', [(x - .11 * e, y + s * .03 * e, z + .25 * e), (x - .08 * e, y + s * .05 * e, z + .37 * e)], .018 * e, '#f3a9b0', 6) for s in (-1, 1)]; B.boule('mat', x - .165 * e, y - .035 * e, z + .21 * e, .012 * e, '#b0201c', n=1)
    for u in (-.07, .08): B.pousse(Matrix.Translation((x + u * e, y - .085 * e, z + .035 * e)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('mat', 0, 0, 0, [(.035 * e, 0), (.035 * e, .02 * e)], BOIS, 10); B.tire()
def vapeur(B, x, y, z, n=3, r=.15, dessus=True):
    """des paniers de bambou empilés"""
    for k in range(n): B.tour('bois', x, y, z + k * .1, [(r, 0), (r, .085), (r * .93, .09)], nuance('#d2a868', .06), 20); B.tour('bois', x, y, z + k * .1 + .03, [(r + .004, 0), (r + .004, .02)], '#a87a40', 20)
    if dessus: [B.boule('mat', x + r * .5 * math.cos(t), y + r * .5 * math.sin(t), z + n * .1 + .015, r * .34, '#fbf6ea', (1, 1, .75)) for t in np.arange(5) * 2 * math.pi / 5]
def bol(B, x, y, z, c, r=.075, plein=None):
    B.tour('peinture', x, y, z, [(r * .45, 0), (r * .5, .012), (r, r * .8), (r * .94, r * .8), (r * .6, r * .3), (0, r * .25)], c, 14, fonds=False)
    if plein: B.tour('mat', x, y, z + r * .55, [(r * .82, 0), (0, .004)], plein, 14, fonds=False); [B.boule('mat', x + r * .4 * math.cos(t), y + r * .4 * math.sin(t), z + r * .62, r * .2, q, (1, 1, .6), 1) for t, q in ((.5, '#5f9440'), (2.4, '#f6e3b0'), (4.4, '#b5482f'))]
def vitrine_nouilles(B, x0, x1, z0, z1, y):
    """des bols de nouilles, des paniers à vapeur, des jarres de sauce"""
    w = x1 - x0; [B.box('interieur', x0 + w * (k + .5) / 4, y - .035, z0, w / 4, .03, z1 - z0, nuance('#ffca80', .05), 0) for k in range(4)]
    for q in range(3):
        z = z0 + q * (z1 - z0) / 3; B.box('bois', (x0 + x1) / 2, y - .12, z, w, .4, .04, '#7a5232', .005); z += .04; n = int(w / .34)
        for k in range(n):
            x = x0 + w * (k + .5) / n
            if q == 0: bol(B, x, y - .17, z, ('#fbf8f1', '#3f6f9a', '#c9281e')[k % 3], .12, '#e8b25a') if k % 3 < 2 else vapeur(B, x, y - .16, z, 2, .13)
            elif q == 1: vapeur(B, x, y - .16, z, 3, .12, False) if k % 2 else [bol(B, x, y - .16, z + j * .035, ('#fbf8f1', '#3f6f9a')[k // 2 % 2], .095) for j in range(3)]
            else: B.tour('peinture', x, y - .16, z, [(.07, 0), (.1, .08), (.09, .18), (.05, .21), (.06, .24)], ('#6a3a26', '#3f5a4a', '#8a5a2a')[k % 3], 14, rond=1); B.tour('tissu', x, y - .16, z + .235, [(.075, -.02), (.06, .015), (0, .03)], '#c9281e', 12, fonds=False)
def boutique(B, w, h, nom, etal, rep, cote=1, bois=BOIS, fond=NOIR, rideau=None):
    """devanture de bois : poteaux ronds, vitrine à croisillons, portes ouvertes, enseigne noire et or"""
    W = w - .2; clair = melange(bois, '#ffffff', .12); som = melange(bois, '#000000', .3); pw = 1.15; dx = cote * (W / 2 - pw / 2 - .22); v0, v1 = (-W / 2 + .2, dx - pw / 2 - .16) if cote > 0 else (dx + pw / 2 + .16, W / 2 - .2); hv = h - .78; vm, vl = (v0 + v1) / 2, v1 - v0
    B.box('pierre', 0, -.12, 0, w - .04, .72, .12, nuance(GRES, .04), .02)
    for px in (-W / 2 + .1, W / 2 - .1, dx - cote * (pw / 2 + .08)): B.tour('pierre', px, -.1, .12, [(.17, 0), (.19, .06), (.13, .15)], GRES, 14); B.tour('peinture', px, -.1, .26, [(.1, 0), (.095, h - .4)], bois, 14)
    B.box('peinture', vm, .06, .12, vl, .16, .62, bois, .01); n = max(2, round(vl / .75)); B.box('peinture', vm, .0, .74, vl + .04, .3, .06, clair, .012)
    for k in range(n): x = v0 + vl * (k + .5) / n; B.box('peinture', x, -.03, .24, vl / n - .16, .03, .4, clair, .01); B.box('peinture', x, -.048, .32, vl / n - .32, .02, .24, som, .006)
    {'lanternes': vitrine_lanternes, 'nouilles': vitrine_nouilles}.get(etal, lambda B, *a: etalage(B, etal, *a))(B, v0, v1, .82, hv, .5)
    for k in range(n + 1): B.box('peinture', v0 + vl * k / n, .02, .8, .06, .08, hv - .8, bois, .008)
    for k in range(n): treillis(B, v0 + vl * (k + .5) / n, hv - .5, vl / n - .05, .5, .02, bois, motif=1)
    # la porte : deux battants à croisillons ouverts, la lumière du dedans
    B.box('vitre_allumee', dx, .42, .12, pw, .02, hv - .12, '#8a5520', 0); B.box('mat', dx, .2, .06, pw, .5, .06, '#6a5a4a', .005)
    for s in (-1, 1): B.pousse(Matrix.Translation((dx + s * (pw / 2 - .02), .1, .13)) @ Matrix.Rotation(s * 1.05, 4, 'Z')); B.box('peinture', -s * .24, 0, 0, .46, .045, .8, bois, .008); treillis(B, -s * .24, .8, .46, hv - .98, 0, bois, .11); B.tire()
    if rideau:
        for k in range(3): B.box('tissu', dx + (k - 1) * pw / 3, -.02, hv - .62, pw / 3 - .02, .012, .58, rideau, 0)
    B.box('mat', 0, 1.0, 0, W, .03, h - .1, '#4a3524', 0); B.box('mat', 0, .52, hv, W, .95, .04, '#5a4532', 0); B.box('peinture', 0, .04, hv, W, .22, h - hv, bois, .01)
    L = min(W - .9, .62 * len(nom) + .5); B.pousse(Matrix.Translation((0, -.17, h - .42)) @ Matrix.Rotation(.12, 4, 'X')); B.box('peinture', 0, 0, -.32, L, .06, .64, fond, .02); [B.box('peinture', 0, -.034, z, L - .06, .02, .025, OR, 0) for z in (-.29, .265)]; [B.box('peinture', s * (L / 2 - .04), -.034, -.27, .025, .02, .54, OR, 0) for s in (-1, 1)]
    B.texte('peinture', nom, PIN, 0, -.03, -.005, .36, '#f3cc6a', L - .35, .03, 1); B.tire()
    B.lampe(vm, .3, hv - .15, 26, '#ffc27a', .15); B.lampe(vm, -.85, hv - .4, 40, '#ffb070', .3); [B.repere(q, dx, -1.0) for q in (rep, nom)]
def maison(B, a, b, etages, bout, balcon=False, bouts=(1, 1), linge=False, lampes=(1, 1), mousse=0):
    M, w = place(*a, *b); B.pousse(M); w -= .05; h0, fh = 3.2, 2.5; haut = h0 + etages * fh + .35; B.box('crepi', 0, 3.8, 0, w, 6.8, haut, '#a9a69c', .03); boutique(B, w - .5, h0, **bout)
    mur(B, w, h0, haut, [], 'crepi', CHAUX, .14) if not etages else None
    n = max(2, round(w / 2.0)); ww, wh = (1.15 if balcon else .95), (1.5 if balcon else 1.25); xs = [(k + .5) * (w - .6) / n - (w - .6) / 2 for k in range(n)]; zz = [h0 + .95 + e * fh for e in range(etages)]
    if etages: mur(B, w, h0, haut, [(x - ww / 2, x + ww / 2, z, z + wh) for z in zz for x in xs], 'crepi', nuance(CHAUX, .02), .16)
    for z in zz:
        for i, x in enumerate(xs):
            vitrage(B, x, z, ww, wh, .14, .4, False); [treillis(B, x + s * ww / 4, z, ww / 2 - .02, wh, .04, BOIS, motif=1) for s in (-1, 1)]; B.box('pierre', x, -.06, z - .09, ww + .24, .24, .09, GRES, .015); B.box('peinture', x, -.02, z + wh, ww + .2, .16, .1, BOIS, .01)
            if not balcon: B.pousse(Matrix.Translation((x, -.2, z + wh + .1))); rebord_mini(B, ww + .5); B.tire()
    rebord(B, w - .36, h0 + .1, .78, .4, .0)
    if balcon:
        z = h0 + .62; B.box('bois', 0, -.4, z, w - .5, .86, .07, '#7a4a34', .01); q = w - .56
        for k in range(int(q / .19) + 1): B.box('peinture', -q / 2 + k * q / int(q / .19), -.8, z + .07, .035, .035, .52, BOIS, 0)
        for zb in (.3, .58): B.box('peinture', 0, -.8, z + zb, q + .06, .06, .05, BOIS, .008)
        for k in range(4): B.tour('peinture', -q / 2 + q * k / 3, -.8, z + .07, [(.055, 0), (.05, haut - z - .25)], BOIS, 10)
    # le toit
    B.box('peinture', 0, -.08, haut - .2, w, .2, .16, BOIS, .01); m = int(w / .36); av = .95 if balcon else .7; [B.box('bois', -w / 2 + .25 + k * (w - .5) / m, -av / 2, haut - .04, .08, av, .1, '#7a4a34', .008) for k in range(m + 1)]; coppi(B, w - .1, 2.6, 1.05, haut + .1, -av, TUILE); z = haut + 1.16; y = 2.6 - av
    B.box('mat', 0, y, z - .04, w - .1, .2, .24, '#3c4148', .03); [B.tube('mat', [(s * w * .3, y, z + .2), (s * (w / 2 - .4), y, z + .26), (s * (w / 2 - .1), y, z + .42), (s * (w / 2 + .06), y, z + .66)], [.07, .07, .055, .02], '#3c4148', 7, doux=2) for s in (-1, 1)]
    B.pousse(Matrix.Translation((0, y, z + .02)) @ Matrix.Rotation(-.36, 4, 'X')); B.box('mat', 0, 1.6, -.04, w - .1, 3.2, .05, '#454b53', 0); B.tire()
    for s, o in zip((-1, 1), bouts):
        if o: redents(B, s * (w / 2 - .12), 6.2, 0, haut + .28, -.62)
    for s, o in zip((-1, 1), lampes):
        if o: lanterne(B, s * (w / 2 - .75), -.62, h0 - .38, .2); B.lampe(s * (w / 2 - .75), -.95, h0 - .4, 9, '#ff7a4a', .2)
    if linge:
        z = h0 + .8; B.tube('bois', [(xs[0] - .5, -.72, z + 1.15), (xs[-1] + .5, -.72, z + 1.15)], .018, '#c9a468', 6); [B.tube('bois', [(x, .0, z + 1.12), (x, -.74, z + 1.13)], .014, '#c9a468', 5) for x in (xs[0] - .3, xs[-1] + .3)]
        for k, c in enumerate(('#5f8fb8', '#fbf6ea', '#d9705a', '#f0cf7a', '#fbf6ea')): x = xs[0] - .2 + (xs[-1] - xs[0] + .4) * (k + .5) / 5; l, h = (.4, .3, .46, .34, .4)[k], (.6, .5, .62, .5, .56)[k]; B.add('tissu', [(x + (i / 4 - .5) * l, -.735 + .03 * math.sin(i * 2 + k) * j, z + 1.13 - h * j / 3) for j in range(4) for i in range(5)], [[j * 5 + i, (j + 1) * 5 + i, (j + 1) * 5 + i + 1, j * 5 + i + 1] for j in range(3) for i in range(4)], c)
    B.tire(); return M, w
def rebord_mini(B, w):
    B.box('mat', 0, .02, .0, w, .34, .05, '#565c64', .01, R=Matrix.Rotation(.3, 3, 'X')); n = max(4, round(w / .2)); [B.tube('mat', [(-w / 2 + (k + .5) * w / n, -.17, .02), (-w / 2 + (k + .5) * w / n, .19, .13)], w / n * .36, nuance(TUILE, .1), 6, bouts=True) for k in range(n)]
def pont(B, y, larg=2.3):
    """le pont en demi-lune : une arche de pierre claire, des marches, des balustres et des lions"""
    X, H, r = 6.6, 3.15, 3.15; dos = lambda x: H * (1 - (abs(x) / X) ** 1.75) + .02; c = '#cfcdc2'; t = np.linspace(math.pi, 0, 25); ya, yb = y - larg / 2, y + larg / 2
    # les deux joues : bandes verticales entre l'arche et le tablier
    N = 44; xs = np.linspace(-X, X, N + 1); bas = lambda x: math.sqrt(max(0, r * r - x * x)) + EAU + .02 if abs(x) < r else (EAU - .3 if abs(x) < QUAI + .1 else -.06)
    for x0, x1 in zip(xs, xs[1:]):
        for f0 in (0, 1):
            b0, b1, h0, h1 = bas(x0 + 1e-6), bas(x1 - 1e-6), dos(x0), dos(x1); g0, g1 = b0 + (h0 - b0) * f0 / 2, b1 + (h1 - b1) * f0 / 2; k0, k1 = b0 + (h0 - b0) * (f0 + 1) / 2, b1 + (h1 - b1) * (f0 + 1) / 2
            if k0 - g0 < .01 and k1 - g1 < .01: continue
            B.prisme('pierre', [(x0 + .004, g0 + .004), (x1 - .004, g1 + .004), (x1 - .004, k1 - .004), (x0 + .004, k0 - .004)], ya, yb, nuance(c, .1))
    for k in range(19):   # les claveaux
        a, b = math.pi * k / 19 + .01, math.pi * (k + 1) / 19 - .01; q = r + .34; B.prisme('pierre', [(r * .985 * math.cos(a), EAU + r * math.sin(a)), (q * math.cos(a), EAU + q * math.sin(a)), (q * math.cos(b), EAU + q * math.sin(b)), (r * .985 * math.cos(b), EAU + r * math.sin(b))][::-1], ya - .07, yb + .07, nuance('#e2dfd3', .06))
    B.box('peinture', 0, ya - .1, H - .42, 1.5, .05, .4, '#5a5f5c', .01); B.texte('peinture', '平安桥', PIN, 0, ya - .128, H - .225, .24, '#f0ead8', 1.3, .012, 1)
    n = 30   # les marches
    for k in range(n): x0, x1 = -X + 2 * X * k / n, -X + 2 * X * (k + 1) / n; h = max(dos(x0), dos(x1)); B.box('pierre', (x0 + x1) / 2, y, min(dos(x0), dos(x1)) - .06, x1 - x0 + .03, larg + .1, h - min(dos(x0), dos(x1)) + .13, nuance('#d6d3c7', .07), .015)
    for yy in (ya + .08, yb - .08):
        P = np.linspace(-X + .35, X - .35, 13)
        for i, x in enumerate(P):
            z = dos(x) + .05; B.box('pierre', x, yy, z, .17, .17, .74, nuance('#dedbd0', .05), .02); B.boule('pierre', x, yy, z + .82, .095, '#d2cfc3'); B.boule('pierre', x, yy - .05, z + .9, .06, '#d2cfc3', n=1) if i % 3 == 0 else None
        for x0, x1 in zip(P, P[1:]):
            z0, z1 = dos(x0) + .05, dos(x1) + .05; g = lambda x, z: (x, z + z0 + (z1 - z0) * (x - x0) / (x1 - x0))
            for a, b in ((.5, .62), (.1, .4)): B.prisme('pierre', [g(x0 + .08, a), g(x1 - .08, a), g(x1 - .08, b), g(x0 + .08, b)], yy - .05, yy + .05, nuance('#d9d6ca', .05))
    for x in (-2.6, 2.6): lanterne_poteau(B, x, ya + .08, dos(x) + .8)
def lanterne_poteau(B, x, y, z): B.tube('bois', [(x, y, z), (x, y, z + .75), (x + .06, y - .1, z + .95), (x + .1, y - .3, z + .95)], .025, NOIR, 6, doux=1); lanterne(B, x + .1, y - .3, z + .62, .15, fil=.2)
def bateau(B, x, y, rot, lampe=True):
    """le wupeng : une coque noire, trois capotes de bambou goudronné, une rame ; il flotte à la hauteur de l'eau"""
    B.pousse(Matrix.Translation((x, y, EAU)) @ Matrix.Rotation(rot, 4, 'Z')); n = 15; V, F = [], []; L = 2.6
    for i in range(n):
        u = -1 + 2 * i / (n - 1); l = .62 * (1 - abs(u) ** 3.2 * .72); h = .3 + .34 * abs(u) ** 3; b = -.12 + .3 * abs(u) ** 4; V += [(u * L, -l * .6, b), (u * L, -l, h), (u * L, -l + .07, h), (u * L, -l * .6 + .05, max(b + .07, .08)), (u * L, l * .6 - .05, max(b + .07, .08)), (u * L, l - .07, h), (u * L, l, h), (u * L, l * .6, b)]
    for i in range(n - 1): F += [[i * 8 + k, i * 8 + (k + 1) % 8, (i + 1) * 8 + (k + 1) % 8, (i + 1) * 8 + k][::-1] for k in range(8)]
    F += [list(range(8)), [(n - 1) * 8 + k for k in range(8)][::-1]]; B.add('bois', V, F, '#2f2a28'); B.box('bois', 0, 0, .1, 4.2, .74, .04, '#8a6844', .005)
    for k, (cx, l) in enumerate(((-.95, 1.0), (0, 1.1), (.98, 1.0))):
        R = .6 + .05 * (k == 1); t = np.linspace(0, math.pi, 13); P = [(cx + s * l / 2, R * math.cos(a), .3 + R * .95 * math.sin(a)) for s in (-1, 1) for a in t]; Q = [(p[0], p[1] * .94, .3 + (p[2] - .3) * .94) for p in P]
        B.add('bois', P, [[i, i + 1, i + 14, i + 13] for i in range(12)], nuance('#35302d', .06), True); B.add('bois', Q, [[i + 13, i + 14, i + 1, i] for i in range(12)], '#6a5238', True); [B.tube('bois', [(cx + s * l * .5, R * 1.012 * math.cos(a), .3 + R * .965 * math.sin(a)) for a in t], .022, '#a5834e', 5) for s in (-1, 0, 1)]
    B.tube('bois', [(2.2, -.2, .5), (3.3, -1.1, .02)], .025, '#a5834e', 6); B.box('bois', -1.95, 0, .3, .5, .7, .04, '#8a6844', .01)
    if lampe: lanterne_poteau(B, -2.2, 0, .55); B.lampe(-2.1, -.3, 1.1, 8, '#ff8a4a', .2)
    B.tire()
def eau(B):
    """le canal : vert de jade, avec le reflet peint du pont, des murs blancs et des lanternes"""
    X, Y = np.arange(-QUAI - .05, QUAI + .1, .16), np.concatenate([np.arange(BORD - .1, 17, .2), np.arange(17, 38.5, .5)]); gx, gy = np.meshgrid(X, Y); r = np.random.default_rng(5); on = (np.sin(gx * 1.3 + gy * 4.1) + np.sin(gx * .7 - gy * 5.3) + r.normal(size=gx.shape) * .5) / 3
    bas, clair, blanc, sombre = (np.array(lin(q)) for q in ('#4fa396', '#9fd0c4', '#eef4ea', '#2f7068')); u = np.clip((gy - BORD) / 14, 0, 1)[..., None]; c = bas * (1 - u) + clair * u
    m = np.clip((np.abs(gx) - 2.7 - .25 * on) / .8, 0, 1)[..., None] * (gy > 13.5)[..., None]; c = c * (1 - m * .5) + blanc * m * .5
    d = 12.0 - gy; q = np.hypot(gx, d * .95); arc = ((q > 3.1) & (q < 5.2) & (d > 0))[..., None] * .55; c = c * (1 - arc) + np.array(lin('#b9b8a8')) * arc; som = (np.abs(gy - 13) < 1.3)[..., None] * .5; c = c * (1 - som) + sombre * som
    c = c * (1 + .16 * on[..., None]); n, k = gx.shape; B.add('vitre', np.stack([gx, gy, np.full(gx.shape, EAU)], -1).reshape(-1, 3), np.array([[j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i] for j in range(n - 1) for i in range(k - 1)]), np.clip(c, 0, 1).reshape(-1, 3))
def quais(B):
    """les bords du canal : murs de pierre, marches qui descendent à l'eau, garde-corps bas"""
    for k in range(12): x = -QUAI + (k + .5) * .72; B.box('pierre', x, BORD - .2, EAU - .3, .71, .36, -EAU + .27, nuance(GRES, .1), .015); B.box('pierre', x, BORD - .24, -.03, .71, .5, .1, nuance('#c9c7bc', .07), .02)
    for s in (-1, 1):
        for k in range(26): y = BORD + .3 + k * 1.1; B.box('pierre', s * (QUAI + .2), y, EAU - .3, .4, 1.09, -EAU + .27, nuance(GRES, .12), .015); B.box('pierre', s * (QUAI + .22), y, -.03, .5, 1.09, .1, nuance('#c9c7bc', .07), .02)
        # le parapet, de chaque côté des marches
        for x in np.linspace(2.3, 4.5, 3): B.box('pierre', s * x, BORD - .24, .06, .2, .2, .56, '#d2cfc3', .02); B.boule('pierre', s * x, BORD - .24, .7, .11, '#dedbd0')
        [B.box('pierre', s * 3.4, BORD - .24, z, 2.1, .12, h, nuance('#d2cfc3', .05), .015) for z, h in ((.12, .2), (.42, .13))]
    for k in range(3): B.box('pierre', 0, BORD + .12 + k * .3, EAU - .1, 3.6, .32, .32 - k * .1, nuance('#c9c7bc', .07), .02)
def rive(B):
    """les maisons du bord de l'eau, vues en enfilade"""
    for s in (-1, 1):
        y = 14.6
        for k in range(5):
            l = (3.6, 4.2, 3.4, 4.4, 3.8)[(k + (s > 0) * 2) % 5]; e = (2, 1, 2, 1, 2)[(k + (s > 0)) % 5]; H = 2.7 * e + .8; x = s * (QUAI + 1.0 + .35 * (k % 2)); ym = y + l / 2; B.pousse(Matrix.Translation((x, ym, 0)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'Z')); w = l - .05
            B.box('crepi', 0, 2.2, 0, w, 4.3, H, nuance(CHAUX, .03), .02); B.box('mat', 0, 2.2, 0, w + .01, 4.31, .5, '#8f9088', .01)
            for q in range(e):
                for i in (-1, 1): z = .95 + 2.6 * q; B.box('vitre_allumee' if rnd.random() < .5 else 'vitre', i * w * .24, .04, z, .8, .02, 1.1, '#ffc774' if q else '#2c3a44', 0); treillis(B, i * w * .24, z, .84, 1.12, .0, BOIS, .2)
            coppi(B, w + .1, 2.5, 1.0, H, -.45, TUILE); B.box('mat', 0, 2.1, H + .98, w, .2, .22, '#3c4148', .03); B.pousse(Matrix.Translation((0, 2.1, H + 1.04)) @ Matrix.Rotation(-.4, 4, 'X')); B.box('mat', 0, 1.2, -.04, w, 2.5, .05, '#454b53', 0); B.tire()
            for i in (-1, 1): redents(B, i * (w / 2 - .02), 4.4, 0, H + .3, -.5) if (i < 0) == (s > 0) else None
            [lanterne(B, i * w * .4, -.36, H - .6, .19) for i in (-1, 1)]; B.lampe(0, -.7, H - .7, 14, '#ff8a4a', .25); B.tire(); y += l + .05
def saule(B, x, y, h=4.8, r=2.0, rot=0., n=46):
    """le saule : un tronc penché, des rameaux qui tombent"""
    tr = '#6a5a48'; top = Vector((x + .5 * math.cos(rot), y + .5 * math.sin(rot), h * .72)); B.tube('bois', [(x, y, -.03), (x, y, .3), (x + .1 * math.cos(rot), y, h * .35), top[:]], [.3, .2, .16, .12], tr, 10, doux=2)
    for k in range(n):
        a = k * 2.4; q = r * math.sqrt((k + .5) / n); c = top + Vector((q * math.cos(a), q * math.sin(a) * .8, (h - top.z) * (1 - (q / r) ** 2) * .9 + .1)); L = h * rnd.uniform(.38, .62) * (.55 + .45 * q / r); p = c + Vector((.35 * math.cos(a), .3 * math.sin(a), -L)); m = c + Vector((.3 * math.cos(a), .26 * math.sin(a), -L * .3))
        if k % 4 == 0: B.tube('bois', [top - Vector((0, 0, .3)), top.lerp(c, .6) + Vector((0, 0, .15)), c[:]], [.07, .04, .015], tr, 6, doux=1)
        B.tube('feuille', [c[:], m[:], p[:]], [.012, .01, .005], '#8a9a4a', 4, doux=2)
        for j in range(5): t = (j + .4) / 5; o = (c.lerp(m, t / .3) if t < .3 else m.lerp(p, (t - .3) / .7)); B.feuilles(*o, .2 - .06 * t, ('#8fae4a', '#a9c65e', '#74963c', '#bcd070'), 46, .085, e=(.8, .8, 1.9), plein=.2)
    B.obstacle(x, y, .4)
def pagode(B, x, y, z, e=1.):
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Scale(e, 4)); B.tour('pierre', 0, 0, -.6, [(2.1, 0), (2.1, .8), (1.9, .85)], GRES, 8, False)
    for k in range(7):
        r = 1.45 - .12 * k; h = 1.5 - .06 * k; zz = .25 + sum(1.5 - .06 * j for j in range(k)); B.tour('crepi', 0, 0, zz, [(r, 0), (r, h)], '#e9d3b0', 8, False); [B.box('vitre', (r * .925 + .012) * math.cos(a), (r * .925 + .012) * math.sin(a), zz + .3, .36, .02, .62, '#5a2f26', 0, R=Matrix.Rotation(a + math.pi / 2, 3, 'Z')) for a in (np.arange(8) + .5) * math.pi / 4]
        q = r + .62; zt = zz + h - .3; B.add('mat', [(q * math.cos(a), q * math.sin(a), zt + (.16 if i % 2 == 0 else 0)) for i, a in enumerate(np.arange(16) * math.pi / 8)] + [(r * .9 * math.cos(a), r * .9 * math.sin(a), zt + .42) for a in np.arange(16) * math.pi / 8], [[i, (i + 1) % 16, 16 + (i + 1) % 16, 16 + i] for i in range(16)], '#4d5763'); B.add('mat', [(q * math.cos(a), q * math.sin(a), zt + (.16 if i % 2 == 0 else 0) - .01) for i, a in enumerate(np.arange(16) * math.pi / 8)] + [(r * math.cos(a), r * math.sin(a), zt - .06) for a in np.arange(16) * math.pi / 8], [[16 + i, 16 + (i + 1) % 16, (i + 1) % 16, i] for i in range(16)], '#8a4030')
        B.tour('peinture', 0, 0, zz + .02, [(r + .22, 0), (r + .22, .22)], '#8a4030', 8, False)
    z7 = .25 + sum(1.5 - .06 * j for j in range(7)) - .1; B.tour('mat', 0, 0, z7, [(1.05, 0), (.4, .5), (.12, .8)], '#4d5763', 8, False); B.tour('metal', 0, 0, z7 + .75, [(.12, 0), (.24, .15), (.1, .3), (.18, .45), (.08, .6), (.12, .75), (.02, 1.5)], '#c9a24a', 10); B.tire()
def lointain(B):
    """collines dans la brume, arbres, toits, la pagode"""
    def dos(y0, y1, base, amp, ph, c1, c2):
        n, m = 60, 8; V, C = [], []; r = np.random.default_rng(int(ph * 10)); z = lambda x, u: (base + amp * math.sin(x * .13 + ph) + amp * .5 * math.sin(x * .31 + ph * 2)) * min(1, u * 1.3) ** .8 - .1
        for j in range(m):
            for i in range(n): x = -39 + 78 * i / (n - 1); u = j / (m - 1); V.append((x, y0 + (y1 - y0) * u, z(x, u))); C.append(np.array(lin(c1)) * (1 - u) + np.array(lin(c2)) * u * r.uniform(.96, 1.04))
        B.add('terre', V, np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]), np.array(C), True); return z
    z1 = dos(28, 33, 3.4, 1.0, 2.1, '#7fa070', '#8fae86'); z2 = dos(33, 39.3, 7.2, 2.4, 4.0, '#9ab8a8', '#b4ccc4')
    for k in range(80):
        x = rnd.uniform(-38, 38); u = rnd.uniform(.25, .95); r = rnd.uniform(.6, 1.1)
        if abs(x) > 3: B.feuilles(x, 28 + 5 * u, z1(x, u) + r * .5, r, rnd.choice((('#6f955a', '#8bae6a', '#5a7f4c'), ('#e9a8b8', '#f6cfd6', '#d98a9c'), ('#7da06a', '#98b880', '#648a58'))), 190, .15)
    pagode(B, 2.1, 31.6, 3.0, .86)
    x = -32
    while x < 32:   # les rangées de derrière
        w = rnd.uniform(3.2, 4.6); xm = x + w / 2; x += w
        if abs(xm) < 11.6: continue
        h = 4.4 + rnd.uniform(-.4, .8) + 2.6 * min(1, (abs(xm) - 11) / 8); B.box('crepi', xm, 14.6, 0, w - .06, 3, h, nuance(CHAUX, .03), .03); B.pousse(Matrix.Translation((xm, 13.1, 0))); coppi(B, w, 1.8, .75, h, -.3, TUILE); redents(B, w / 2, 3.4, 0, h + .3, -.4); B.tire(); B.box('mat', xm, 15.4, h + .62, w, 1.9, .06, '#454b53', 0)
        for k in range(2): q = x - w + w * (k + .5) / 2; B.box('vitre_allumee' if rnd.random() < .35 else 'vitre', q, 13.05, h - 1.75, .7, .04, 1.05, '#ffc774', 0); treillis(B, q, h - 1.77, .76, 1.1, 13.0, BOIS, motif=1)
def dalles(B, x0, x1, y0, y1, libre):
    """grandes dalles de granit, en rangs de largeurs inégales ; libre(y) : les intervalles de x où l'on pose ce rang, les dalles y sont recoupées"""
    y = y0
    while y < y1:
        p = rnd.choice((.42, .5, .58)); x = x0 - rnd.uniform(0, .8); L = libre(y + p / 2)
        while x < x1:
            l = rnd.uniform(.85, 1.6)
            for a, b in L:
                a, b = max(a, x), min(b, x + l)
                if b - a > .06: B.box('pave', (a + b) / 2, y + p / 2, -.12 + rnd.uniform(-.008, .008), b - a - .025, p - .025, .13, nuance(rnd.choice(('#a7acb0', '#b6b9b8', '#989ea4', '#c2c2bc')), .1), .025)
            x += l
        y += p
def galets(B, x, y):
    """le rond de galets au milieu de la place : une fleur de prunier dans un cercle, comme dans les jardins de Suzhou"""
    n = 15
    for k in range(n):
        q = .09 + k * .17; m = max(1, round(2 * math.pi * q / .19))
        for i in range(m):
            t = (i + (k % 2) * .5) * 2 * math.pi / m; p = .95 + .62 * abs(math.cos(2.5 * t)); c = '#e6b84a' if q < .3 else '#d9574a' if q < p and q < 1.6 else '#8d9aa2' if q < 1.85 else '#f0ece0' if q < 2.1 else '#5d7f86' if q < 2.35 else '#8d9aa2'
            B.boule('pave', x + q * math.cos(t), y + q * math.sin(t), -.012, .082, nuance(c, .12), (1.05, .85, .3), 1)
    B.tour('pave', x, y, -.13, [(2.6, 0), (2.6, .11)], '#6f777b', 40); a = 28
    for i in range(a): t0, t1 = i * 2 * math.pi / a + .006, (i + 1) * 2 * math.pi / a - .006; B.dalle('pierre', [(x + 2.55 * math.cos(t0), y + 2.55 * math.sin(t0)), (x + 2.86 * math.cos(t0), y + 2.86 * math.sin(t0)), (x + 2.86 * math.cos(t1), y + 2.86 * math.sin(t1)), (x + 2.55 * math.cos(t1), y + 2.55 * math.sin(t1))], -.12, .02, nuance('#c9cac4', .07), .015)
def jarre(B, x, y, r=.42):
    """grande jarre vernissée, où poussent des lotus"""
    B.tour('peinture', x, y, 0, [(r * .62, 0), (r * .95, r * .5), (r, r * .95), (r * .86, r * 1.35), (r * .95, r * 1.45), (r * .84, r * 1.45), (r * .8, r * 1.2), (0, r * 1.2)], '#3f5a6a', 24, rond=1, fonds=False); B.tour('peinture', x, y, r * .8, [(r * 1.005, 0), (r * 1.01, .05)], '#c9a24a', 24, fonds=False)
    for k in range(6): a = k * 2.2; q = r * (.3 + .12 * (k % 3)); X, Y, Z = x + q * math.cos(a), y + q * math.sin(a), r * 1.45 + .12 + .09 * (k % 3); B.tube('feuille', [(X * .7 + x * .3, Y * .7 + y * .3, r * 1.15), (X, Y, Z)], .01, '#5a7f3a', 4); B.tour('feuille', X, Y, Z, [(.0, -.02), (.12, .0), (.17, .03)], ('#5f9440', '#76a850')[k % 2], 12, fonds=False); B.tour('feuille', X, Y, Z - .004, [(.17, .03), (.12, .0), (0, -.02)], '#4a7a34', 12, fonds=False)
    for a, h in ((.8, .34), (3.6, .26)): X, Y = x + .1 * math.cos(a), y + .1 * math.sin(a); B.tube('feuille', [(X, Y, r * 1.2), (X, Y, r * 1.45 + h)], .01, '#5a7f3a', 4); B.rose(X, Y, r * 1.45 + h + .05, .1, '#f0a0b8')
    B.obstacle(x, y, r + .1)
def bambou(B, x, y, n=9, h=3.6):
    for k in range(n):
        X, Y = x + rnd.uniform(-.6, .6), y + rnd.uniform(-.25, .25); H = h * rnd.uniform(.75, 1.1); a = rnd.uniform(-.25, .25); c = nuance('#7f9f4a', .1); P = [(X + a * t * t, Y, H * t) for t in np.linspace(0, 1, 8)]; B.tube('bois', P, .035, c, 6, .012); [B.tour('bois', p[0], p[1], p[2], [(.043 - .02 * i / 8, 0), (.043 - .02 * i / 8, .025)], '#5f7f36', 6) for i, p in enumerate(P[1:-1])]
        [B.feuilles(X + a * t * t + rnd.uniform(-.2, .2), Y + rnd.uniform(-.15, .15), H * t, .34, ('#6f9a42', '#8ab356', '#577f34'), 60, .11, e=(1.1, .8, .6), plein=.2) for t in (.5, .65, .8, .95)]
def buffet_vapeur(B, x, y, rot):
    """le comptoir à baozi devant les nouilles"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); B.box('bois', 0, 0, 0, 1.6, .7, .8, '#7a3f2c', .02); [B.box('bois', -.6 + .4 * k, -.36, .1, .34, .03, .6, '#8f5038', .01) for k in range(4)]; B.box('bois', 0, 0, .8, 1.7, .8, .05, '#a5784a', .012)
    vapeur(B, -.5, .05, .85, 5, .2, False); B.tour('bois', -.5, .05, 1.35, [(.2, 0), (.19, .05), (.04, .09), (.04, .12)], '#c39a58', 20); vapeur(B, 0, .08, .85, 2, .2); vapeur(B, .48, .05, .85, 1, .2); [B.tour('peinture', .3 + .13 * k, -.25, .85, [(.03, 0), (.055, .05), (.058, .055), (.05, .05), (0, .01)], '#fbf8f1', 12, fonds=False) for k in range(3)]
    p = B.m[-1] @ Vector((-.5, .05, 1.5)); B.fumees.append([round(q, 2) for q in p]); [B.obstacle(q, 0, .55) for q in (-.55, 0, .55)]; B.tire()
def mat_lanterne(B, x, y, h=3.0, signe=None):
    B.box('pierre', x, y, 0, .34, .34, .22, GRES, .03); B.tube('bois', [(x, y, .2), (x, y, h)], .05, '#5a2a20', 8); B.box('bois', x, y, h - .12, .06, .06, .12, NOIR, .01); B.tube('bois', [(x - .5, y, h - .06), (x, y, h), (x + .5, y, h - .06)], .028, '#5a2a20', 6, doux=1)
    for s in (-1, 1): lanterne(B, x + s * .45, y, h - .46, .19, ROUGE, signe, .2)
    B.lampe(x, y - .1, h - .9, 120, '#ff9a58', .25); B.obstacle(x, y, .3)
def boite_poste(B, x, y): B.box('metal', x, y, 0, .1, .1, .7, '#2a4a3a', .01); B.box('peinture', x, y, .66, .5, .36, .74, '#1f7a4a', .04); B.box('peinture', x, y, 1.38, .56, .42, .07, '#196a3f', .02); B.box('mat', x, y - .185, 1.18, .34, .02, .045, '#1c1714', .004); B.box('peinture', x, y - .186, 1.12, .4, .012, .02, '#f3cc3a', 0); B.texte('mat', '邮政', PIN, x, y - .186, .92, .17, '#f3cc3a', .4, .01, 1); B.obstacle(x, y, .4)
def tabouret(B, x, y, h=.42): B.tour('bois', x, y, h - .05, [(.17, 0), (.18, .02), (.17, .05)], '#a5713f', 14); [B.tube('bois', [(x + .11 * math.cos(a), y + .11 * math.sin(a), h - .04), (x + .16 * math.cos(a), y + .16 * math.sin(a), 0)], .017, '#7a4a2c', 5) for a in (.8, 2.4, 3.9, 5.5)]
def table_the(B, x, y):
    """la table basse de bambou : une théière, quatre tasses, des graines"""
    B.box('bois', x, y, .6, .95, .95, .05, '#a5713f', .015); [B.box('bois', x + u * .4, y + v * .4, 0, .06, .06, .6, '#7a4a2c', .01) for u in (-1, 1) for v in (-1, 1)]; [B.box('bois', x, y + v * .4, .48, .78, .04, .07, '#7a4a2c', .008) for v in (-1, 1)]
    B.tour('peinture', x, y, .65, [(.05, 0), (.095, .05), (.09, .1), (.05, .13), (.05, .14), (.015, .16), (.02, .18), (.002, .19)], '#8a4a30', 16); B.tube('peinture', [(x + .08, y, .7), (x + .15, y, .74), (x + .17, y, .79)], [.02, .015, .011], '#8a4a30', 6); B.tube('peinture', [(x - .08, y, .77), (x - .15, y, .76), (x - .145, y, .7), (x - .09, y, .69)], .011, '#8a4a30', 6, doux=1)
    [(B.tour('peinture', x + .28 * math.cos(a), y + .28 * math.sin(a), .65, [(.022, 0), (.04, .045), (.036, .045), (.02, .03), (0, .03)], '#eef2ea', 12, fonds=False)) for a in (.6, 2.2, 3.8, 5.3)]; [tabouret(B, x + .85 * math.cos(a), y + .85 * math.sin(a)) for a in (-.2, 1.4, 3.3)]; B.obstacle(x, y, .8)
def construire(B):
    B.fumees = []
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    maison(B, *e(G, 0, 0, .5), 1, dict(nom='书店', etal='livres', rep='livres'), linge=True)
    maison(B, *e(G, 0, .5, 1), 1, dict(nom='小卖部', etal='epicerie', rep='epicerie', bois='#7a4a2a'), bouts=(0, 1))
    maison(B, *e(G, 1, 0, .46), 2, dict(nom='药店', etal='pharmacie', rep='pharmacie', bois='#4a3a30'), bouts=(0, 1))
    maison(B, *e(G, 1, .46, 1), 1, dict(nom='平安茶馆', etal='the', rep='the', rideau='#3f6f8a'), balcon=True, bouts=(0, 1))
    maison(B, *e(D, 0, 0, .54), 1, dict(nom='王家面馆', etal='nouilles', rep='nouilles', cote=-1, bois='#8a3a26', rideau='#c9281e'), balcon=True, bouts=(1, 0))
    maison(B, *e(D, 0, .54, 1), 2, dict(nom='灯笼店', etal='lanternes', rep='lanternes', cote=-1), bouts=(1, 0))
    maison(B, *e(D, 1, 0, .48), 1, dict(nom='邮局', etal='poste', rep='poste', cote=-1, bois='#2f5f4a', fond='#1f4a38'), bouts=(1, 0))
    maison(B, *e(D, 1, .48, 1), 1, dict(nom='丝绸店', etal='tailleur', rep='soie', cote=-1), bouts=(1, 1), linge=True)
    trottoir(B, G, 1.6, '#b4b2a6', '#9da09a', .1); trottoir(B, D, 1.6, '#b4b2a6', '#9da09a', .1)
    def rang(y):
        X = 26 if y < 8.2 else 8.6; c = QUAI + .4 if y > BORD - .5 else 0; r = 2.68 ** 2 - (y - ROND[1]) ** 2; c = max(c, math.sqrt(r) if r > 0 else 0); return [(-X, -c), (c, X)] if c else [(-X, X)]
    B.box('mat', 0, (BORD - 16.1) / 2, -.42, 64, BORD + 15.7, .2, '#4d5254', 0); [B.box('mat', s * (32 + QUAI + .3) / 2, 21.6, -.42, 32 - QUAI - .3, 30.4, .2, '#4d5254', 0) for s in (-1, 1)]   # pas en « terre » : ranger.py la remettrait à plat, par-dessus le canal
    galets(B, *ROND); dalles(B, -26, 26, -14, 13.6, rang); [dalles(B, s * 5.4 - .8, s * 5.4 + .4, 13.6, 30, lambda y: [(-9, -QUAI - .4), (QUAI + .4, 9)]) for s in (-1, 1)]
    quais(B); eau(B); pont(B, 12.6); rive(B); lointain(B); bateau(B, 1.9, 9.1, .16); bateau(B, -2.4, 19.2, 1.45, False)
    saule(B, -5.5, 8.7, 5.2, 2.0, 0.); saule(B, 5.7, 16, 4.6, 1.6, 2.6, 30); ro = ('#f0a0b4', '#f7c4cf', '#e07f98', '#fbdde2'); arbre(B, -15.2, .6, 4.5, 1.7, ro, '#4f4038', n=1700, port='nuage', grille=False); arbre(B, 15.3, -.3, 4.7, 1.8, ('#f4b8a0', '#f7d0b8', '#e8937c'), '#4f4038', n=1700, port='nuage', grille=False)
    for x, y in ((-15.2, .6), (15.3, -.3)): B.tour('pierre', x, y, 0, [(.95, 0), (.95, .16), (.8, .17), (.8, .1)], GRES, 8, False)
    for x, y in ((-10.8, 3.9), (-4.9, 5.7), (4.9, 5.7), (10.4, 3.2), (16.4, 3.0), (-16.6, 2.2)): mat_lanterne(B, x, y)
    guirlande(B, (-10.8, 3.9, 3.05), (-4.9, 5.7, 3.05), 4); guirlande(B, (4.9, 5.7, 3.05), (10.4, 3.2, 3.05), 4); guirlande(B, (-4.9, 5.7, 3.05), (4.9, 5.7, 3.05), 6, .55)
    table_the(B, -9.2, 4.2); table_the(B, 8.2, 3.9); buffet_vapeur(B, 11.6, 4.6, -.2); etal(B, -18.4, -4.6, .5, '#3f7a6a', '#fbf5e6', paniers='shucai'); etal(B, 18.4, -4.8, -.5, '#c9281e', '#fbf0d8', paniers='shuiguo'); banc(B, -12.4, .7, 0, '#6b3a26', '#2b211e'); banc(B, 12.6, .3, 0, '#6b3a26', '#2b211e')
    boite_poste(B, 17.6, 2.3); velo(B, -19.2, .8, 0, .7, '#2f6f9a'); jarre(B, -13.4, 4.7); jarre(B, 19.6, .9, .38); jarre(B, 6.4, 6.2, .36)
    for x, y, r in ((-6.6, 6.1, .28), (-17.4, 2.9, .28), (15.9, 4.1, .28), (-20.8, -.3, .26)): pot(B, x, y, r, .46, rnd.choice((('#f3c23c', '#ffffff'), ('#e0587a', '#ffd0da'), ('#f08a3a', '#f3c23c'))), '#3f6a7a')
    for s in (-1, 1):   # le mur de jardin, au premier plan
        B.box('crepi', s * 18, -8.7, 0, 12.8, .4, .85, CHAUX, .02); B.box('mat', s * 18, -8.7, .85, 12.9, .62, .06, '#565c64', .01)
        for k in range(43): B.tube('mat', [(s * (11.75 + k * .3), -9.02, .92), (s * (11.75 + k * .3), -8.7, 1.04), (s * (11.75 + k * .3), -8.38, .92)], .085, nuance(TUILE, .1), 6, bouts=True)
        bambou(B, s * 14.5, -9.6, 12, 1.9); bambou(B, s * 21, -9.6, 14, 2.3)
        for k in range(16): B.feuilles(s * (12 + k * .78), -9.5, .6 + rnd.uniform(0, .3), rnd.uniform(.4, .6), ('#6f9a4a', '#5a823c', '#86ad5a'), 200, .1, fleurs=(rnd.choice(('#f0a0b4', '#ffffff', '#e0587a')),), nf=90)
def guirlande(B, p, q, n, creux=.35):
    P = lambda t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t - creux * 4 * t * (1 - t)); B.tube('mat', [P(t) for t in np.linspace(0, 1, 17)], .012, NOIR, 4)
    for k in range(n): x, y, z = P((k + .5) / n); lanterne(B, x, y, z - .28, .15, (ROUGE, '#e8a02c', '#d9486a')[k % 3], None, .16)
INFOS = dict(cle='suzhou', jour=dict(az=-140, el=40, force=4.6, sol='#fff0d2', ciel=('#8fc3dc', '#f6e6d2'), amb='#c4d6e2', brume='#e2ebe6'), soir=dict(ciel=('#2f3a72', '#e88a6a'), brume='#7f6f92'), marche=[[-19, 18.5], [-7.6, 5.6]])
