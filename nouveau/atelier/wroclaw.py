"""Wrocław, le Rynek au printemps : hautes maisons de couleur aux pignons tous différents, l'hôtel de ville de brique et son horloge, les deux petites maisons Jaś i Małgosia, la gare orange, les fleurs de la place du Sel et les nains de bronze."""
from kit import *
PANIERS |= {'warzywa': ('chou', 'carotte', 'radis', 'salade', 'pomme', 'poireau', 'fraise', 'tomate')}
G = [(-24.5, -1.6), (-16, 5.6), (-6.6, 7.5)]; D = [(6.9, 7.5), (16, 5.6), (24.5, -1.6)]; CL = '#f6eede'; BR = '#b4593c'; PI = '#e6d5b4'; CU = '#6fae97'; OR = '#d8a94a'; BZ = '#7a5a34'
ab, lob, osb = 'AbrilFatface-Regular.ttf', 'Lobster-Regular.ttf', 'OldStandard-Bold.ttf'
arc_ = lambda r, h=1., n=13: [(r * math.cos(t), h * r * math.sin(t)) for t in np.linspace(math.pi, 0, n)]
def ogive(r, h, n=7):
    """arc brisé : du pied gauche au pied droit, la pointe à la hauteur h"""
    g = [(-r * math.cos(t), h * math.sin(t) ** .85) for t in np.linspace(0, math.pi / 2, n)]; return g + [(-x, z) for x, z in g[-2::-1]]
def bord(B, P, y0, ep, e, c, mat='pierre'):
    """une moulure qui suit un contour"""
    for (x0, z0), (x1, z1) in zip(P, P[1:]):
        L = math.hypot(x1 - x0, z1 - z0)
        if L > .02: B.box(mat, (x0 + x1) / 2, y0, (z0 + z1) / 2 - e / 2, L + .05, ep, e, c, .012, R=Matrix.Rotation(-math.atan2(z1 - z0, x1 - x0), 3, 'Y'))
def contour(w, h, forme):
    """le pignon au-dessus de la corniche, de droite à gauche"""
    m = w / 2
    if forme == 'gradins': n = 5; q = [p for k in range(n) for p in ((m * (1 - k / n), h * k / n), (m * (1 - k / n), h * (k + 1) / n))]
    elif forme == 'volutes': q = [(m, 0), (m, h * .1)] + [(m - w * .2 * math.sin(t), h * (.1 + .4 * (1 - math.cos(t)))) for t in np.linspace(.1, math.pi / 2, 7)] + [(w * .3, h * .56)] + [(w * (.3 - .12 * math.sin(t)), h * (.56 + .2 * (1 - math.cos(t)))) for t in np.linspace(.1, math.pi / 2, 6)] + [(w * .18 * math.cos(t), h * (.78 + .22 * math.sin(t))) for t in np.linspace(0, math.pi / 2, 7)[1:]]
    elif forme == 'baroque': q = [(m, 0), (m, h * .16), (w * .4, h * .2)] + [(w * (.4 - .12 * math.sin(t)), h * (.2 + .38 * (1 - math.cos(t)))) for t in np.linspace(0, math.pi / 2, 7)] + [(w * .28, h * .66), (w * .31, h * .7), (0, h)]
    else: q = [(m, 0), (m, h * .06), (0, h)]
    return q + [(-x, z) for x, z in q[::-1] if x > 1e-6]
def okno(B, x, z, w, h, cl, style=0, fleurs=None):
    """fenêtre blanche, avec un décor de stuc différent d'une maison à l'autre"""
    fen_guillotine(B, x, z, w, h, cl, '#fbf7ee', fleurs); t = z + h + .24
    if style == 1: B.prisme('pierre', [(x - w / 2 - .26, t), (x + w / 2 + .26, t), (x, t + .26)], -.12, .06, nuance(cl, .03))
    elif style == 2: B.prisme('pierre', [(x + a, t + b) for a, b in arc_(w / 2 + .2, .42)], -.1, .06, nuance(cl, .03)); B.boule('pierre', x, -.1, t + .1, .07, OR, (1, .5, 1), 1)
    elif style == 3: B.box('pierre', x, -.06, t, w + .5, .2, .08, nuance(cl, .03), .015)
def kamienica(B, a, b, etages, c, bout, nb, forme=None, style=0, toit='#b0553a', fleurs=(), hp=3.3, medaillon=None, motif=None, fh=2.4, h0=3.35, chem=0):
    """une maison du Rynek ; motif : une frise peinte entre les étages"""
    M, w = place(*a, *b); B.pousse(M); w -= .05; cl = melange(c, CL, .82); W, H = .9, 1.55; haut = h0 + etages * fh + .3; xs = [-w / 2 + w * (k + .5) / nb for k in range(nb)]
    tr = [(x - W / 2, x + W / 2, h0 + .72 + e * fh, h0 + .72 + H + e * fh) for e in range(etages) for x in xs]; mur(B, w, h0, haut, tr, 'crepi', c); B.box('mat', 0, 3.6, 0, w, 6.4, haut, c, .03)
    if bout: devanture(B, w, h0, **bout)
    B.box('pierre', 0, -.05, h0, w + .06, .34, .16, nuance(cl, .03), .025)
    for i, (x0, x1, z0, z1) in enumerate(tr): okno(B, (x0 + x1) / 2, z0, W, H, cl, style if i // nb == 0 or style != 1 else 3, ('#e0567a', '#f6d860', '#ffffff') if i in fleurs else None)
    for s in (-1, 1):   # pilastres, avec une base et un chapiteau par étage
        B.box('pierre', s * (w / 2 - .13), -.04, h0 + .16, .26, .16, haut - h0 - .2, nuance(cl, .03), .02); [B.box('pierre', s * (w / 2 - .14), -.06, h0 + e * fh + .02, .34, .22, .14, nuance(cl, .03), .02) for e in range(1, etages + 1)]
    if motif:
        for e in range(1, etages):
            z = h0 + e * fh + .36; [B.box('pierre', x, -.01, z, .16, .05, .16, nuance(motif, .05), .01, R=Matrix.Rotation(math.pi / 4, 3, 'Y')) for x in np.arange(-w / 2 + .5, w / 2 - .4, .34)]
    B.box('pierre', 0, -.12, haut - .14, w + .12, .5, .1, nuance(cl, .03), .02); B.box('pierre', 0, -.16, haut - .04, w + .18, .6, .12, nuance(cl, .03), .03); m = int(w / .3); [B.box('pierre', -w / 2 + .15 + k * (w - .3) / m, -.16, haut - .27, .12, .3, .13, nuance(cl, .03), .015) for k in range(m + 1)]
    if forme:
        P = contour(w, hp, forme); B.pousse(Matrix.Translation((0, 0, haut + .08))); B.prisme('crepi', P, 0, .34, c); bord(B, P, .14, .5, .12, nuance(cl, .02)); z = hp * .15; grand = forme != 'pointu'
        for x in ((-.62, .62) if w > 5.2 and forme != 'gradins' else (0,)): vitrage(B, x, z, .74, 1.15, -.03, .5); [B.box('pierre', x + s * .43, -.06, z - .06, .12, .1, 1.3, cl, .012) for s in (-1, 1)]; [B.box('peinture', x, -.055, z + q, .76, .08, .07, '#fbf7ee', .01) for q in (-.03, .56, 1.12)]; B.box('peinture', x, -.055, z, .05, .07, 1.15, '#fbf7ee', .006); B.box('pierre', x, -.09, z + 1.2, 1.1, .16, .1, cl, .02); B.box('pierre', x, -.09, z - .16, 1.1, .2, .1, cl, .02)
        zz = hp * (.62 if grand else .58); B.pousse(Matrix.Translation((0, -.02, zz)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('pierre', 0, 0, 0, [(.3, 0), (.3, .07), (.22, .09), (.22, .05)], cl, 20); B.tour('vitre' if not medaillon else 'mat', 0, 0, .03, [(.22, 0), (.22, .02)], medaillon or '#2c3a44', 18); B.tire()
        if medaillon: B.boule('metal', 0, -.1, zz, .11, OR, (1, .5, 1))
        B.boule('metal', 0, .16, hp + .17, .13, OR); B.tour('metal', 0, .16, hp + .26, [(.03, 0), (.004, .4)], OR, 8)
        if forme != 'gradins': [B.tour('pierre', s * (w / 2 - .16), .16, .12, [(.12, 0), (.12, .1), (.05, .16), (.14, .34), (.12, .44), (.03, .56), (.001, .74)], cl, 12) for s in (-1, 1)]
        for s in (-1, 1): x0, x1 = sorted((s * w / 2, 0)); B.prisme('mat', [(s * w / 2, 0), (0, hp * .8), (0, hp * .8 + .1), (s * w / 2, .1)][::s], .34, 6, toit)
        B.tire()
    else:
        pan(B, w + .1, 2.7, 2.5, haut + .1, 'tuile', toit); B.box('mat', 0, 2.5, haut + 2.5, w + .1, .4, .14, melange(toit, '#000000', .2), .05)
        for x in ([-w / 4, w / 4] if w > 4.6 else [0]): lucarne(B, x, .45, haut + .6, col=cl, toit=toit)
    if chem: x = chem * (w / 2 - .55); z = haut + (1.3 if forme else 1.2); cheminee(B, x, 2.7, z, .7, 1.8, 2, '#c08a68', 'brique', '#7a4a38'); p = B.m[-1] @ Vector((x, 2.7, z + 2.4)); B.fumees.append([round(q, 2) for q in p])
    B.tire(); return M, w
def dworzec(B, a, b):
    """la gare : le petit château orange de Wrocław, ses créneaux, son horloge et sa grande porte"""
    M, w = place(*a, *b); B.pousse(M); w -= .05; o = '#e58a3c'; cl = '#f7e3bf'; h = 7.6; r = 1.15
    tr = [(-r, r, 0, 3.3)] + [(s * 2.02 - .36, s * 2.02 + .36, 1.1, 2.7) for s in (-1, 1)] + [(x - .36, x + .36, 4.75, 6.35) for x in (-2.02, -.95, 0, .95, 2.02)]; mur(B, w, 0, h, tr, 'crepi', o, .3); B.box('mat', 0, 3.7, 0, w - .1, 6.4, h, o, .02); B.box('mat', 0, 1.0, .02, 2.6, .04, 3.4, '#5a3a22', 0)
    B.prisme('crepi', [(-r, 3.3), (-r, 2.1)] + [(x, 2.1 + z) for x, z in ogive(r, 1.15)] + [(r, 2.1), (r, 3.3)], 0, .3, o); Q = [(-r - .1, 0), *[(x, 2.1 + z) for x, z in ogive(r + .1, 1.27)], (r + .1, 0)]; bord(B, Q, -.02, .2, .17, cl)
    B.box('vitre_allumee', 0, .5, 0, 2.3, .02, 3.3, '#ffc774', 0); [B.box('bois', s * .56, .42, 0, 1.06, .08, 2.2, '#8a5a34', .015) for s in (-1, 1)]; [B.box('vitre_allumee', s * .56, .37, .9, .72, .02, 1.1, '#ffc774', 0) for s in (-1, 1)]; [B.tube('metal', [(s * .12, .33, .95), (s * .12, .33, 1.35)], .022, OR, 6) for s in (-1, 1)]; B.box('bois', 0, .4, 2.18, 2.3, .1, .1, '#7a4c2a', .01)
    for x0, x1, z0, z1 in tr[1:]:
        x, l, g = (x0 + x1) / 2, x1 - x0, z1 - z0; vitrage(B, x, z0, l, g, .16, .35, False); B.box('peinture', x, .12, z0, .05, .07, g, CL, .006); B.box('peinture', x, .12, z0 + g * .6, l, .07, .05, CL, .006); B.prisme('crepi', [(x0, z1 + .01), (x0, z1 - .42)] + [(x + a, z1 - .42 + b) for a, b in ogive(l / 2, .4)] + [(x1, z1 - .42), (x1, z1 + .01)], .0, .2, o)
        bord(B, [(x0 - .07, z0), *[(x + a, z1 - .42 + b) for a, b in ogive(l / 2 + .07, .48)], (x1 + .07, z0)], -.02, .14, .12, cl); B.box('pierre', x, -.05, z0 - .13, l + .36, .24, .13, cl, .02)
    B.box('peinture', 0, -.1, 3.62, w - .5, .12, .62, '#2f4a6a', .02); [B.box('peinture', 0, -.1, z, w - .42, .16, .06, cl, .015) for z in (3.58, 4.22)]; B.texte('peinture', 'DWORZEC', ab, 0, -.18, 3.93, .4, '#fff3d9', w - 1.3, .03); B.box('pierre', 0, -.06, h - .3, w + .1, .3, .2, cl, .02)
    n = 11; [B.box('crepi', -w / 2 + (k + .5) * w / n, .15, h, w / n * .56, .36, .55, o, .02) for k in range(n)]; [B.box('pierre', -w / 2 + (k + .5) * w / n, .15, h + .55, w / n * .56 + .08, .44, .08, cl, .015) for k in range(n)]
    for s in (-1, 1):   # deux tourelles
        x = s * (w / 2 - .3); B.tour('crepi', x, .02, 0, [(.36, 0), (.36, h + .9)], o, 8, False); [B.tour('pierre', x, .02, z, [(.42, 0), (.42, .14)], cl, 8, False) for z in (0, 3.5, h - .3, h + .8)]; [B.box('crepi', x + .3 * math.cos(t), .02 + .3 * math.sin(t), h + .94, .16, .16, .32, o, .015) for t in np.arange(8) * math.pi / 4 + .39]
    B.box('crepi', 0, .3, h, 1.9, .6, 1.9, o, .03); B.prisme('crepi', [(-.95, h + 1.9), (.95, h + 1.9), (0, h + 2.75)], 0, .6, o); bord(B, [(1.02, h + 1.86), (0, h + 2.8), (-1.02, h + 1.86)], .28, .74, .1, cl); B.pousse(Matrix.Translation((0, -.01, h + 1.05)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('pierre', 0, 0, 0, [(.72, 0), (.72, .08), (.62, .1), (.62, .04)], cl, 28); B.tour('lueur', 0, 0, .02, [(.62, 0), (.62, .02)], '#fff0cf', 28); B.tire()
    for k in range(12): t = k * math.pi / 6; B.box('mat', .5 * math.sin(t), -.075, h + 1.05 + .5 * math.cos(t) - .05, .035 if k % 3 else .055, .02, .1, '#2a2826', .003, R=Matrix.Rotation(t, 3, 'Y'))
    for t, l, e in ((math.radians(208), .32, .06), (0, .46, .04)): B.box('mat', math.sin(t) * l / 2, -.095, h + 1.05 + math.cos(t) * l / 2 - l / 2, e, .02, l, '#2a2826', .004, R=Matrix.Rotation(t, 3, 'Y'))
    B.pousse(Matrix.Translation((-w / 2 + .02, 3.6, 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'Z'))   # le côté, vers le quai
    for q in (-2.0, 0, 2.0):
        for z, g in ((1.1, 1.9), (4.6, 1.7)): B.prisme('vitre', [(q - .42, z)] + [(q + u, z + g - .4 + v) for u, v in ogive(.42, .45)] + [(q + .42, z)], -.03, .03, '#2c3a44'); bord(B, [(q + .5, z), *[(q + u, z + g - .4 + v) for u, v in ogive(.5, .53)][::-1], (q - .5, z)], -.05, .14, .12, cl); B.box('pierre', q, -.08, z - .12, 1.2, .24, .12, cl, .02); B.box('peinture', q, -.04, z, .05, .05, g - .1, CL, .006)
    for z in (3.5, h - .3): B.box('pierre', 0, -.02, z, 6.4, .2, .18, cl, .02)
    [B.box('crepi', -2.9 + k * .83, .15, h, .46, .36, .55, o, .02) for k in range(8)]; B.tire()
    B.lampe(0, -.7, 3.1, 26, '#ffc27a', .3); B.repere('DWORZEC', 0, -.9); B.tire()
def pociag(B, x, y, rot, L=11.):
    """le train à quai : un nez arrondi bleu et crème, ses fenêtres, ses rails ; il avance vers -y"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); b, c, j = '#2f5f9a', '#f4ead2', '#f0b429'; w = 2.3
    [B.box('bois', 0, -1.6 + k * .55, .0, 2.3, .22, .06, nuance('#6d5238', .1), .01) for k in range(int((L + 1.6) / .55))]; [B.box('metal', s * .75, L / 2 - .8, .05, .07, L + 1.8, .09, '#8a8f94', .01) for s in (-1, 1)]
    B.box('peinture', 0, L / 2, .45, w, L, 1.05, b, .08, 2); B.box('peinture', 0, L / 2 + .15, 1.5, w - .02, L - .3, 1.35, c, .1, 2); B.box('zinc', 0, L / 2 + .2, 2.8, w - .3, L - .5, .22, '#9aa5ab', .1, 2); B.box('peinture', 0, L / 2, 1.42, w + .03, L - .02, .1, j, .02); B.box('mat', 0, L / 2, .2, w - .5, L - .6, .35, '#2a2a2e', .05)
    B.prisme('vitre', [(-.92, 1.72), (.92, 1.72), (.8, 2.6), (-.8, 2.6)], .1, .13, '#22303c'); B.box('peinture', 0, .1, 1.7, .07, .1, .95, c, .01); [B.boule('lueur', s * .78, -.02, 1.1, .13, '#fff0cf', (1, .4, 1)) for s in (-1, 1)]; B.boule('lueur', 0, .12, 2.75, .1, '#fff0cf', (1, .5, 1)); B.box('metal', 0, -.08, .42, 1.9, .16, .16, '#3a3d3f', .03); [B.tour('metal', s * .7, -.16, .44, [(.1, 0), (.1, .1)], '#5a5f63', 12) for s in (-1, 1)]; B.box('peinture', 0, -.02, .72, 1.0, .05, .28, j, .02); B.texte('peinture', 'WROCŁAW', ab, 0, -.05, .86, .15, '#22303c', .86, .008)
    for s in (-1, 1):
        for k in range(6):
            yy = 1.3 + k * 1.6
            if k % 3 == 1: B.box('peinture', s * (w / 2 + .005), yy, .55, .05, .95, 2.15, j, .03); B.box('vitre_allumee', s * (w / 2 + .02), yy, 1.6, .05, .6, .85, '#ffd99a', .01)
            else: B.box('peinture', s * (w / 2 - .005), yy, 1.66, .05, 1.24, .94, '#d8cdb4', .03); B.box('vitre_allumee' if k % 2 else 'vitre', s * (w / 2 + .012), yy, 1.73, .05, 1.08, .8, '#ffd99a' if k % 2 else '#22303c', .01)
        [B.pousse(Matrix.Translation((s * .78, 1.2 + k * 1.1 + (2.6 if k > 1 else 0) + (2.4 if k > 3 else 0), .3)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')) or B.tour('metal', 0, 0, -.06, [(.3, 0), (.3, .12)], '#3f4347', 16) or B.tire() for k in range(6)]
    [B.obstacle(q, v, .8) for q in (-.7, .7) for v in (.3, 1.8)]; B.tire()
def numero(B, M, w, n='7'):
    """le rez-de-chaussée d'une maison habitée : une belle porte, deux fenêtres fleuries et le numéro"""
    B.pousse(M); c = '#f0c9a8'; cl = CL; h = 3.35; tr = [(-.62, .62, 0, 2.75)] + [(s * 1.62 - .42, s * 1.62 + .42, 1.0, 2.45) for s in (-1, 1)]; mur(B, w, 0, h, tr, 'crepi', c); [B.box('pierre', 0, -.02, .0, w, .12, .5, '#cdbfa8', .02)]
    for s in (-1, 1): okno(B, s * 1.62, 1.0, .84, 1.45, cl, 3, ('#e0567a', '#ffffff', '#f6d860'))
    B.box('bois', 0, .2, .1, 1.2, .1, 2.0, '#3f6b52', .015); [B.box('bois', s * .29, .14, .25 + k * .62, .42, .04, .5, '#5a8a6c', .015) for s in (-1, 1) for k in range(3)]; B.box('mat', 0, .135, .1, .03, .02, 2.0, '#2a4a3a', 0); B.boule('metal', .1, .1, 1.1, .045, OR); B.prisme('vitre_allumee', [(x, 2.14 + z) for x, z in arc_(.58, .95)], .16, .2, '#ffc774')
    B.prisme('crepi', [(-.62, 2.75), (-.62, 2.12)] + [(x, 2.12 + z) for x, z in arc_(.6, .95)] + [(.62, 2.12), (.62, 2.75)], 0, .25, c); bord(B, [(.72, 0), *[(x, 2.12 + z) for x, z in arc_(.7, .97)][::-1], (-.72, 0)], -.03, .2, .16, cl); B.box('pierre', 0, -.3, 0, 1.7, .7, .12, '#d9cbb4', .02)
    B.box('peinture', 1.0, -.05, 1.75, .36, .04, .42, '#2f5fa0', .02); B.texte('peinture', n, ab, 1.0, -.08, 1.96, .3, '#ffffff', None, .012); B.lampe(0, -1.0, 2.9, 9, '#ffc27a', .3); B.repere('Kuźnicza 7', 0, -.9); B.tire()
def ratusz(B, x, y):
    """l'hôtel de ville gothique : brique et pierre claire, le grand pignon à pinacles et l'horloge astronomique, la tour et son bulbe de cuivre"""
    B.pousse(Matrix.Translation((x, y, 0))); P = lambda c=PI: nuance(c, .05); w, h = 9.0, 6.3; B.box('mat', 0, 3.6, 0, w - .1, 6.6, h, BR, .02)
    def briques(x0, x1, z0, z1, y0=0., trous=()):   # des rangs de brique, avec quelques losanges plus sombres
        z = z0; r = 0
        while z < z1 - .02:
            e = min(.2, z1 - z)
            for a, b in libres(x0, x1, z, z + e, trous):
                q = a - (.24 if r % 2 else 0)
                while q < b - .01: s, t = max(a, q), min(b, q + .48); t - s > .03 and B.box('pierre', (s + t) / 2, y0 + .1, z, t - s - .012, .2, e - .012, nuance(BR if (int(q / .48) + r) % 9 else '#8a3f30', .1), .008); q += .48
            z += e; r += 1
    fen = [(-3.3, 1.0), (3.3, 1.0), (-3.3, 3.7), (3.3, 3.7)]; briques(-w / 2, w / 2, 0, h, 0, [(-.95, .95, 0, 2.95)] + [(a - .75, a + .75, b, b + 1.75) for a, b in fen] + [(-1.75, 1.75, 3.45, 5.9)])
    for a, b in fen:
        B.box('vitre', a, .24, b, 1.5, .02, 1.75, '#2c3a44', 0); [B.box('vitre_allumee', a + q, .22, b + .05, .4, .02, 1.05, '#ffc774', 0) for q in (-.5, 0, .5) if rnd.random() < .5]
        for q in (-.5, 0, .5): B.prisme('pierre', [(a + q - .25, b + 1.76), (a + q - .25, b + 1.15)] + [(a + q + u, b + 1.15 + v) for u, v in ogive(.22, .42)] + [(a + q + .25, b + 1.15), (a + q + .25, b + 1.76)], .02, .18, P())
        [B.box('pierre', a + q, .1, b, .09, .18, 1.6, P(), .015) for q in (-.75, -.25, .25, .75)]; B.box('pierre', a, -.02, b - .15, 1.85, .3, .15, P(), .025); bord(B, [(a + .92, b + 1.4), (a + .8, b + 1.85), (a, b + 2.28), (a - .8, b + 1.85), (a - .92, b + 1.4)], .0, .22, .12, P())
    for z in (3.15, h - .1): B.box('pierre', 0, .02, z, w + .16, .34, .17, P(), .025)
    for k in range(18): B.box('pierre', -w / 2 + (k + .5) * w / 18, 0, h - .34, .16, .2, .24, P(), .02)
    # le portail
    B.box('mat', 0, .5, 0, 1.9, .04, 3, '#3a2618', 0); [B.box('bois', s * .44, .3, .12, .86, .1, 1.95, '#7a4a2a', .015) for s in (-1, 1)]; [B.boule('metal', s * .44 + u, .24, .35 + k * .42, .024, OR, n=1) for s in (-1, 1) for k in range(4) for u in (-.28, 0, .28)]; B.prisme('vitre_allumee', [(u, 2.1 + v) for u, v in ogive(.85, .75)], .3, .34, '#ffc774')
    for k in range(3): r = .9 + k * .13; bord(B, [(r, 0), *[(u, 2.05 + v) for u, v in ogive(r, .85 + k * .1)][::-1], (-r, 0)], .2 - k * .13, .2, .14, P((PI, '#cdb48c', PI)[k]))
    for k in range(3): B.box('pierre', 0, -.35 - k * .3, 0, 3.0 + k * .5, .62, .12 * (3 - k), P('#d9cbb4'), .02)
    # l'horloge astronomique, dans un cadre de pierre
    B.box('pierre', 0, .1, 3.45, 3.5, .16, 2.45, P(), .02); [B.box('pierre', s * 1.68, -.04, 3.42, .24, .3, 2.5, P('#d9c39a'), .03) for s in (-1, 1)]; [B.box('pierre', 0, -.04, z, 3.7, .34, .16, P('#d9c39a'), .03) for z in (3.36, 5.86)]
    B.pousse(Matrix.Translation((0, .0, 4.66)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('metal', 0, 0, 0, [(1.16, 0), (1.16, .1), (1.06, .12), (1.06, .05)], OR, 36); B.tour('mat', 0, 0, .04, [(1.06, 0), (1.06, .03)], '#24447a', 36); B.tour('metal', 0, 0, .07, [(.7, 0), (.7, .03), (.65, .03), (.65, .0)], OR, 32); B.tour('mat', 0, 0, .06, [(.65, 0), (.65, .025)], '#f3e3bd', 32); B.tire()
    for k in range(12): t = k * math.pi / 6; B.box('metal', .88 * math.sin(t), -.09, 4.66 + .88 * math.cos(t) - .1, .05 if k % 3 else .09, .02, .2, '#f4d27a', .004, R=Matrix.Rotation(t, 3, 'Y'))
    for k in range(8): t = k * math.pi / 4 + .2; B.boule('metal', .46 * math.sin(t), -.1, 4.66 + .46 * math.cos(t), .035, '#c8553a' if k % 2 else OR, (1, .5, 1), 1)
    for t, l, e, c in ((math.radians(212), .56, .08, '#2a2826'), (math.radians(2), .92, .055, '#2a2826')): B.box('mat', math.sin(t) * l / 2, -.13, 4.66 + math.cos(t) * l / 2 - l / 2, e, .02, l, c, .005, R=Matrix.Rotation(t, 3, 'Y'))
    B.boule('metal', 0, -.14, 4.66, .15, OR, (1, .35, 1)); [B.boule('metal', .15 * 1.35 * math.cos(t), -.13, 4.66 + .15 * 1.35 * math.sin(t), .035, OR, (1, .5, 1), 1) for t in np.arange(10) * math.pi / 5]; [B.boule('metal', a * 1.35, -.03, 4.66 + b * .98, .1, ('#f4d27a', '#c9ced2')[(a > 0) ^ (b > 0)], (1, .4, 1)) for a in (-1, 1) for b in (-1, 1)]
    # les trois pignons : le grand au milieu, hérissé de pinacles
    def aiguille(px, z, l, y0=.0, e=.13): B.box('pierre', px, y0, z, e * 1.5, e * 1.5, l, P(), .02); B.tour('pierre', px, y0, z + l, [(e * 1.15, 0), (e * 1.15, .05), (e * .7, .1), (.012, .6)], P(), 4, False); B.boule('metal', px, y0, z + l + .63, .05, OR, n=1)
    def grand(cx, gw, gh, n, z0=h + .07):
        k_ = 11; [briques(cx - gw / 2 * (1 - i / k_), cx + gw / 2 * (1 - i / k_), z0 + gh * i / k_, z0 + gh * (i + 1) / k_, .06) for i in range(k_)]; B.prisme('mat', [(cx - gw / 2, z0), (cx + gw / 2, z0), (cx, z0 + gh)], .2, .4, BR); bord(B, [(cx + gw / 2 + .06, z0), (cx, z0 + gh + .12), (cx - gw / 2 - .06, z0)], .16, .5, .15, P())
        for i in range(n + 1):
            u = i / n; px = cx - gw / 2 + gw * u; zt = z0 + gh * (1 - abs(2 * u - 1)); B.box('pierre', px, .02, z0, .13, .16, zt - z0 + .05, P(), .02); aiguille(px, zt, .25 + .3 * (1 - abs(2 * u - 1)))
            if i < n:
                l = gw / n; zb = min(zt, z0 + gh * (1 - abs(2 * (i + 1) / n - 1)))
                for z in np.arange(z0 + .25, zb - 1.05, 1.25): B.prisme('vitre', [(px + l / 2 - l * .3, z)] + [(px + l / 2 + a, z + .62 + b) for a, b in ogive(l * .3, .3)] + [(px + l / 2 + l * .3, z)], .0, .06, '#2c3a44'); bord(B, [(px + l / 2 + l * .32, z), *[(px + l / 2 + a, z + .62 + b) for a, b in ogive(l * .32, .34)][::-1], (px + l / 2 - l * .32, z)], -.02, .1, .07, P())
        for s in (-1, 1): B.prisme('mat', [(cx + s * gw / 2, z0), (cx, z0 + gh), (cx, z0 + gh + .1), (cx + s * gw / 2 + s * .1, z0 + .05)][::s], .4, 6.8, '#a34a34')
    grand(0, 4.3, 4.9, 8); grand(-3.3, 2.35, 2.5, 4); grand(3.3, 2.35, 2.5, 4)
    # deux échauguettes d'angle
    for s in (-1, 1): px = s * w / 2; B.tour('pierre', px, .05, 2.3, [(.02, 0), (.4, .7), (.4, h - 1.3), (.46, h - 1.2), (.46, h - 1.05)], P('#d9c39a'), 8, False); [B.box('vitre', px + .375 * math.sin(t), .05 - .375 * math.cos(t), 3.7, .14, .03, .8, '#2c3a44', 0, R=Matrix.Rotation(t, 3, 'Z')) for t in (-.393, .393)]; B.tour('mat', px, .05, h + 1.25, [(.52, 0), (.3, .5), (.12, 1.0), (.02, 1.7)], CU, 8, False); B.boule('metal', px, .05, h + 3.0, .07, OR)
    # la tour
    tx, ty, tw = 2.75, 4.6, 2.5; H = 12.4; B.pousse(Matrix.Translation((tx, ty - tw / 2, 0))); B.box('mat', 0, tw / 2 + .1, 0, tw - .1, tw - .1, H, BR, .02); briques(-tw / 2, tw / 2, 6.5, H); [B.box('pierre', s * (tw / 2 - .1), .02, 6.5, .3, .3, H - 6.5, P(), .03) for s in (-1, 1)]
    for s in (-1, 1): B.pousse(Matrix.Translation((s * tw / 2, tw / 2, 0)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Z')); briques(-tw / 2, tw / 2, 6.5, H); B.tire()
    for z in (9.6, H): B.box('pierre', 0, tw / 2, z, tw + .3, tw + .3, .2, P(), .03)
    B.box('vitre_allumee', 0, -.02, 10.1, .6, .04, 1.5, '#ffc774', 0); bord(B, [(.36, 10.1), *[(u, 11.3 + v) for u, v in ogive(.36, .5)][::-1], (-.36, 10.1)], -.04, .14, .12, P()); z = H + .2
    for k in range(8): t = k * math.pi / 4 + .39; B.box('pierre', .98 * math.cos(t), tw / 2 + .98 * math.sin(t), z, .22, .22, 1.7, P(), .03)
    B.tour('mat', 0, tw / 2, z, [(.86, 0), (.86, 1.7)], '#8a4a36', 8, False); B.tour('pierre', 0, tw / 2, z + 1.7, [(1.22, 0), (1.22, .16)], P(), 8, False)
    B.tour('mat', 0, tw / 2, z + 1.86, [(1.24, 0), (1.3, .3), (1.05, .85), (.5, 1.25), (.42, 1.4), (.42, 2.2), (.6, 2.28), (.62, 2.5), (.4, 2.85), (.12, 3.2), (.05, 4.4)], CU, 12, True, rond=1); [B.box('lueur', .43 * math.cos(t), tw / 2 + .43 * math.sin(t), z + 3.4, .14, .14, .5, '#ffd08a', 0) for t in np.arange(6) * math.pi / 3 + .52]; B.boule('metal', 0, tw / 2, z + 6.3, .14, OR); B.add('metal', [(0, tw / 2, z + 6.75), (.6, tw / 2, z + 6.62), (0, tw / 2, z + 6.45)], [[0, 1, 2], [2, 1, 0]], OR); B.tube('metal', [(0, tw / 2, z + 6.2), (0, tw / 2, z + 6.9)], .025, OR, 5); B.tire()
    [B.lampe(q, -1.6, 2.4, 26, '#ffc27a', .4) for q in (-2.2, 2.2)]; B.repere('Ratusz', 0, -1.6); [B.obstacle(q, .3, .8) for q in np.arange(-4, 4.1, 1)]; B.tire()
def jas_i_malgosia(B, x, y):
    """les deux petites maisons qui se tiennent par une arche, et la tour de l'église derrière elles"""
    B.pousse(Matrix.Translation((x, y, 0)))
    for px, w, h, c, hp, cl in ((-1.45, 1.75, 4.6, '#efc862', 1.7, '#fbf3df'), (1.5, 1.6, 3.9, '#d98a78', 1.5, '#fbf0e4')):
        tr = [(-.32, .32, 1.0, 2.1), (-.32, .32, 2.75, 3.75)] if h > 4 else [(-.32, .32, .9, 1.9), (-.32, .32, 2.4, 3.3)]; B.pousse(Matrix.Translation((px, 0, 0))); mur(B, w, 0, h, tr, 'crepi', c); B.box('mat', 0, 1.6, 0, w, 2.7, h, c, .02)
        for x0, x1, z0, z1 in tr: okno(B, 0, z0, .64, z1 - z0, cl, 3)
        Q = contour(w, hp, 'volutes' if h > 4 else 'pointu'); B.pousse(Matrix.Translation((0, 0, h))); B.prisme('crepi', Q, 0, .3, c); bord(B, Q, .12, .42, .1, cl); [B.prisme('mat', [(s * w / 2, 0), (0, hp * .85), (0, hp * .85 + .1), (s * w / 2, .1)][::s], .3, 3, '#a34a34') for s in (-1, 1)]; B.boule('metal', 0, .12, hp + .12, .08, OR); B.tire(); B.tire()
    B.prisme('crepi', [(-.6, 3.5), (-.6, 2.2)] + [(q + .06, 2.2 + z) for q, z in arc_(.66)] + [(.72, 2.2), (.72, 3.5)], .05, .5, '#ecd9b8'); B.box('pierre', .06, .25, 3.5, 1.5, .62, .14, CL, .02); [B.box('crepi', .06 + s * .7, .27, 0, .16, .45, 2.4, '#ecd9b8', .02) for s in (-1, 1)]; B.lampe(0, .1, 2.6, 14, '#ffc27a', .15); B.tire()
def kosciol(B, x, y):
    B.pousse(Matrix.Translation((x, y, 0))); w = 3.3; H = 15.5; B.box('crepi', 0, 0, 0, w, w, H, '#b3654a', .04)
    for s in (-1, 1): [B.box('crepi', s * (w / 2 - .1), -w / 2 + .02, 0, .5, .4, z, '#a4583f', .03) for z in (H - 1.5,)]
    for z in (6.5, 9.5, 12.5): [B.prisme('vitre', [(q - .28, z)] + [(q + a, z + 1.4 + b) for a, b in ogive(.28, .5)] + [(q + .28, z)], -w / 2 - .03, -w / 2 + .02, '#3a3f4a') for q in (-.6, .6)]; B.box('pierre', 0, 0, z - .5, w + .16, w + .16, .16, '#d9c39a', .02)
    B.box('pierre', 0, 0, H, w + .3, w + .3, .22, '#d9c39a', .03); B.tour('mat', 0, 0, H + .2, [(1.9, 0), (1.5, .5), (.55, 1.5), (.45, 1.7), (.45, 2.2), (.6, 2.3), (.25, 2.9), (.03, 4.2)], CU, 8, False); B.boule('metal', 0, 0, H + 4.5, .16, OR); B.tire()
def fredro(B, x, y):
    """la statue du Rynek : Aleksander Fredro, écrivain, assis avec sa plume ; un parterre de tulipes autour"""
    B.tour('pierre', x, y, 0, [(2.3, 0), (2.3, .16), (2.15, .18)], '#d9cdb8', 8, False); B.tour('terre', x, y, .1, [(2.0, 0), (2.0, .12)], '#5a4632', 24); B.tour('pierre', x, y, .1, [(1.15, 0), (1.15, .28), (1.0, .32)], '#cdbfa8', 8, False)
    B.tour('pierre', x, y, .42, [(.92, 0), (.92, .14), (.74, .22), (.7, 1.35), (.86, 1.45), (.86, 1.6)], '#b9a58a', 8, False); B.box('metal', x, y - .73, .95, .8, .1, .42, BZ, .01); B.texte('metal', 'FREDRO', osb, x, y - .79, 1.16, .16, '#e9c983', .66, .01)
    tul = (('#d9282f', '#ee5a48'), ('#f3c23c', '#f7d968'), ('#f7f0e6', '#ffffff'), ('#e76a9a', '#f3a0be')); g = 60
    for k in range(g):
        t = k * 2 * math.pi / g; r = 1.42 + .42 * ((k * 7) % 5) / 4; px, py = x + r * math.cos(t), y + r * math.sin(t); c = tul[int(k / g * 8) % 4]; hh = .42 + rnd.uniform(-.04, .05); tulipe(B, px, py, .2, hh, rnd.choice(c))
    b = BZ; z = 2.02; s_ = '#8a683e'; B.box('metal', x, y + .2, z, .78, .62, .5, b, .05); B.box('metal', x, y + .48, z + .4, .74, .12, .8, b, .05); [B.tube('metal', [(x + s * .36, y + .45, z + .72), (x + s * .4, y - .05, z + .74), (x + s * .36, y - .1, z)], .06, b, 8) for s in (-1, 1)]
    for s in (-1, 1): B.tube('metal', [(x + s * .16, y + .22, z + .6), (x + s * .19, y - .2, z + .62), (x + s * .18, y - .3, z + .32), (x + s * .18, y - .3, z + .02)], [.15, .14, .11, .1], s_, 10, doux=2); B.boule('metal', x + s * .18, y - .38, z + .06, .1, s_, (.9, 1.7, .7))
    B.tour('metal', x, y + .2, z + .5, [(.27, 0), (.3, .2), (.31, .45), (.24, .66), (.1, .74), (.09, .84)], s_, 14); B.boule('metal', x, y + .16, z + 1.5, .21, s_, (.92, 1, 1.12)); B.boule('metal', x, y + .22, z + 1.6, .215, b, (1.0, 1.0, .75)); [B.boule('metal', x + s * .18, y + .14, z + 1.46, .07, b, n=1) for s in (-1, 1)]; B.boule('metal', x, y - .06, z + 1.48, .035, s_, n=1); [B.boule('metal', x + s * .075, y - .035, z + 1.54, .022, '#4a3520', n=1) for s in (-1, 1)]; [B.tube('metal', [(x, y - .06, z + 1.42), (x + s * .1, y - .03, z + 1.39)], [.028, .012], b, 6) for s in (-1, 1)]; [B.tube('metal', [(x + s * .27, y + .18, z + 1.1), (x + s * .4, y + .02, z + .86), (x + s * .2, y - .18, z + .8)], [.1, .085, .06], s_, 8, doux=2) for s in (-1, 1)]
    B.box('metal', x - .06, y - .24, z + .74, .36, .28, .02, '#b08a52', .004, R=Matrix.Rotation(.25, 3, 'X')); B.tube('metal', [(x + .2, y - .22, z + .82), (x + .33, y - .3, z + 1.16)], [.008, .03], '#d8b06a', 5); [B.obstacle(x + r * math.cos(t), y + r * math.sin(t), .7) for r, n in ((1.6, 8), (.7, 4)) for t in np.arange(n) * 2 * math.pi / n]
def tulipe(B, x, y, z, h, c):
    B.tube('feuille', [(x, y, z), (x + .01, y, z + h)], .012, '#5f9a48', 5); a = rnd.uniform(0, 3.1); [B.tube('feuille', [(x, y, z), (x + s * .07 * math.cos(a), y + s * .07 * math.sin(a), z + h * .45), (x + s * .12 * math.cos(a), y + s * .12 * math.sin(a), z + h * .7)], [.02, .028, .006], '#6fa856', 5) for s in (-1, 1)]; B.tour('mat', x, y, z + h - .01, [(.02, 0), (.055, .035), (.056, .085), (.036, .125)], c, 6, cote=None)
def krasnal(B, x, y, rot, quoi):
    """un nain de bronze, 45 cm, avec son métier : valise, pain, fleur, ou endormi"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); b, p, u = '#8a6438', '#b98a52', '#5f4426'; B.tour('pierre', 0, 0, 0, [(.27, 0), (.27, .07), (.24, .09)], '#b9ad9c', 14); B.pousse(Matrix.Translation((0, 0, .09)))
    for s in (-1, 1): B.boule('metal', s * .075, -.05, .035, .05, u, (.95, 1.6, .75)); B.tube('metal', [(s * .07, 0, .04), (s * .065, 0, .14)], .045, b, 8)
    B.tour('metal', 0, 0, .1, [(.1, 0), (.135, .05), (.13, .13), (.08, .21)], b, 14); B.tour('metal', 0, 0, .145, [(.139, 0), (.139, .03)], u, 14, False); B.boule('metal', 0, -.01, .355, .085, p); B.boule('metal', 0, -.095, .35, .026, p, n=1); B.tour('metal', 0, -.05, .19, [(.005, 0), (.06, .06), (.082, .13), (.05, .17)], '#cfa870', 10); B.tour('metal', 0, .0, .385, [(.105, 0), (.1, .04), (.06, .14), (.02, .25), (.004, .29)], b, 12); [B.boule('metal', s * .035, -.078, .375, .011, u, n=1) for s in (-1, 1)]
    if quoi == 'valise': B.tube('metal', [(.11, 0, .27), (.19, -.03, .2), (.2, -.04, .17)], .032, b, 7); B.box('metal', .24, -.05, 0, .22, .1, .16, '#c8452f', .02); B.tube('metal', [(.19, -.05, .155), (.2, -.05, .19), (.28, -.05, .19), (.29, -.05, .155)], .01, u, 5); B.tube('metal', [(-.11, 0, .27), (-.17, -.06, .34), (-.16, -.08, .43)], .03, b, 7)
    elif quoi == 'pain': [B.tube('metal', [(s * .11, 0, .27), (s * .15, -.11, .22), (s * .09, -.17, .23)], .03, b, 7) for s in (-1, 1)]; B.boule('metal', 0, -.19, .25, .085, '#e0a85a', (1.5, .8, .75))
    elif quoi == 'fleur': B.tube('metal', [(.11, 0, .27), (.17, -.08, .26), (.14, -.13, .3)], .03, b, 7); B.tube('metal', [(-.11, 0, .27), (-.17, -.02, .17)], .03, b, 7); B.tube('metal', [(.14, -.14, .2), (.14, -.14, .5)], .01, '#5f8a4a', 5); B.tour('metal', .14, -.14, .49, [(.015, 0), (.045, .04), (.03, .1)], '#e2475a', 6)
    else: [B.tube('metal', [(s * .11, 0, .27), (s * .16, -.07, .2), (s * .05, -.13, .19)], .03, b, 7) for s in (-1, 1)]
    B.tire(); B.obstacle(0, 0, .3); B.tire()
def kwiaty(B, x, y, rot, c1, c2, w=2.4):
    """l'étal de fleurs de la place du Sel : des seaux de tulipes et de jonquilles sous une toile rayée"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); bo = '#8a623f'; [B.box('bois', s * (w / 2 - .05), q, 0, .07, .07, 2.25 if q > 0 else 1.98, bo, .01) for s in (-1, 1) for q in (-.5, .55)]; n = 9; q = (w + .2) / n
    for k in range(n): px = -w / 2 - .1 + (w + .2) * (k + .5) / n; c = c1 if k % 2 else c2; B.box('tissu', px, -.02, 2.1, q, 1.55, .035, c, 0, R=Matrix.Rotation(.2, 3, 'X')); B.prisme('tissu', [(px - q / 2, 1.96), (px - q / 2, 1.88)] + [(px - q / 2 * math.cos(t), 1.88 - .1 * math.sin(t)) for t in np.linspace(0, math.pi, 7)[1:-1]] + [(px + q / 2, 1.88), (px + q / 2, 1.96)], -.8, -.785, c)
    for r, (z, yy) in enumerate(((.62, .38), (.32, 0), (.02, -.4))):
        B.box('bois', 0, yy, 0, w - .12, .38, max(z, .02), nuance('#a87a4a', .06), .015)
        for k in range(6):
            px = -w / 2 + .3 + k * (w - .6) / 5; B.tour('zinc', px, yy, z, [(.1, 0), (.14, .24), (.15, .25), (.13, .24)], ('#aeb9bd', '#8fa8ae')[k % 2], 12); c = (('#d9282f', '#ee5a48'), ('#f3c23c', '#f9dc6a'), ('#ffffff', '#f7efe0'), ('#e76a9a', '#f3a0be'), ('#8a5ab8', '#b48ad8'), ('#f08a3c', '#f5ad62'))[(k + r * 2) % 6]
            [tulipe(B, px + .085 * math.cos(a) * j, yy + .085 * math.sin(a) * j, z + .12, .34 + .05 * (1 - j) + rnd.uniform(-.02, .02), rnd.choice(c)) for a, j in [(0, 0)] + [(t * math.pi / 3 + r, 1) for t in range(6)]]; B.feuilles(px, yy, z + .3, .13, ('#6fa856', '#4f8f40'), 26, .06)
    B.lampe(0, 0, 1.85, 14, '#ffc27a', .1); [B.obstacle(q, 0, .75) for q in (-.8, 0, .8)]; B.repere('kwiaty', 0, -1.35); B.tire()
def skrzynka(B, x, y): B.box('metal', x, y, 0, .08, .08, .8, '#3a3d3f', .01); B.box('peinture', x, y, .75, .46, .34, .62, '#d3222a', .05); B.box('mat', x, y - .175, 1.2, .32, .02, .04, '#1c1714', .004); B.box('peinture', x, y - .175, .82, .34, .02, .26, '#f4c23a', .01); B.texte('mat', 'POCZTA', ab, x, y - .19, .95, .07, '#a8161c', .28, .006); B.obstacle(x, y, .4)
def slup(B, x, y):
    """la colonne d'affiches"""
    B.tour('peinture', x, y, 0, [(.52, 0), (.52, .22), (.44, .26), (.44, 2.3), (.54, 2.36), (.54, 2.48), (.4, 2.62), (.12, 2.9), (.02, 3.1)], ['#2f5a4a'] * 2 + ['#efe6d2'] * 2 + ['#2f5a4a'] * 5, 24); B.boule('metal', x, y, 3.12, .07, OR)
    for t, z, l, h, c, m in ((-1.57, .5, .56, .82, '#d9482f', 'TEATR'), (-1.57, 1.42, .6, .74, '#f3c23c', 'KINO'), (-.72, .75, .42, .95, '#2f6f9a', ''), (-2.42, .6, .42, 1.1, '#5f9a72', '')):
        B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(t + math.pi / 2, 4, 'Z')); n = 5; [B.box('mat', 0, 0, 0, .001, .001, .001, c, 0)]; V = [(.452 * math.sin(a), -.452 * math.cos(a), q) for q in (z, z + h) for a in np.linspace(-l, l, n + 1)]; B.add('mat', V, [[i, i + 1, i + n + 2, i + n + 1] for i in range(n)], c); m and B.texte('mat', m, ab, 0, -.462, z + h * .7, .15, '#fff6e0', .5, .006); m and B.boule('mat', 0, -.45, z + h * .32, .13, '#fff6e0', (1, .12, 1)); B.tire()
    B.obstacle(x, y, .6)
def arriere(B):
    x = -32; cs = ('#e9c68a', '#d99a7a', '#b8cfae', '#efdcb4', '#a9c3d4', '#e3a98e', '#d9c0dc')
    while x < 32:
        w = rnd.uniform(3.2, 4.4); xm = x + w / 2; x += w
        if -11.6 < xm < 9: continue
        h = 9.3 + rnd.uniform(-.6, 1.2); c = nuance(rnd.choice(cs), .04); y = 14.8; B.box('crepi', xm, y + 1.5, 0, w - .06, 3, h, c, .03); f = rnd.choice(('volutes', 'gradins', 'pointu', 'baroque')); B.pousse(Matrix.Translation((xm, y, h))); hp = rnd.uniform(2.6, 3.4); Q = contour(w - .1, hp, f); B.prisme('crepi', Q, 0, .3, c); bord(B, Q, .12, .42, .12, CL); [B.prisme('mat', [(s * w / 2, 0), (0, hp * .8), (0, hp * .8 + .1), (s * w / 2, .1)][::s], .3, 3, '#a85a40') for s in (-1, 1)]; B.box('vitre', 0, -.03, .5, .7, .04, 1.1, '#39464f', 0); B.box('pierre', 0, -.05, -.1, w, .2, .14, CL, .02); B.tire()
        for k in range(2): q = xm - w / 2 + w * (k + .5) / 2; B.box('peinture', q, y - .02, h - 2.0, .86, .05, 1.5, CL, .01); B.box('vitre_allumee' if (l := rnd.random() < .3) else 'vitre', q, y - .05, h - 1.92, .66, .04, 1.34, '#ffc774' if l else '#39464f', 0)
def ruelle(B, x, y, w, h, c, f):
    """une petite maison au fond d'un passage, pour ne pas voir le vide"""
    B.box('crepi', x, y + 1.5, 0, w, 3, h, c, .03); B.pousse(Matrix.Translation((x, y, h))); Q = contour(w, 1.9, f); B.prisme('crepi', Q, 0, .3, c); bord(B, Q, .12, .42, .1, CL); [B.prisme('mat', [(s * w / 2, 0), (0, 1.5), (0, 1.6), (s * w / 2, .1)][::s], .3, 3, '#a85a40') for s in (-1, 1)]; B.tire()
    for z in np.arange(1.0, h - 1.2, 2.1): [(B.box('peinture', x + q, y - .02, z - .08, .8, .05, 1.4, CL, .01), B.box('vitre', x + q, y - .05, z, .62, .04, 1.24, '#39464f', 0)) for q in ((-w / 4, w / 4) if w > 2.4 else (0,))]
def construire(B):
    B.fumees = []
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    dworzec(B, *e(G, 0, 0, .53))
    kamienica(B, *e(G, 0, .53, 1), 3, '#f0cf7e', dict(col='#b3262c', nom='POCZTA', etal='poste', police=ab, or_='#ffe9b0', cote=1), 2, 'volutes', 2, chem=1)
    kamienica(B, *e(G, 1, 0, .46), 3, '#9ec4a4', dict(col='#b8476a', nom='Kwiaciarnia', etal='fleurs', police=lob, or_='#ffeef0', banne=('#5f9a72', '#fbf5e6')), 2, 'gradins', 3, fleurs=(0, 1), motif='#f6eede')
    kamienica(B, *e(G, 1, .46, 1), 2, '#e8895e', dict(col='#6d3f26', nom='Piekarnia', etal='pain', police=lob, or_='#f7dfa8', banne=('#c23a2a', '#fbf5e6')), 3, 'baroque', 1, medaillon='#24447a', hp=3.7, chem=-1)
    M, w = kamienica(B, *e(D, 0, 0, .5), 3, '#f0b9a0', None, 2, 'pointu', 2, hp=3.0, fleurs=(0, 1, 2), motif='#d98a78'); numero(B, M, w)
    kamienica(B, *e(D, 0, .5, 1), 2, '#8fb8d0', dict(col='#2f5f8a', nom='Pierogarnia', etal='cafe', police=lob, or_='#fff3d0', banne=('#e9b53a', '#fbf5e6'), cote=-1), 2, None, 1, toit='#b0553a', fleurs=(1,), chem=1)
    kamienica(B, *e(D, 1, 0, .48), 3, '#f3dfa6', dict(col='#3f7a5a', nom='Koci Kąt', etal='cadeaux', police=lob, or_='#fff3d0', cote=-1), 2, 'baroque', 3, medaillon='#c8452f', motif='#c8765a')
    kamienica(B, *e(D, 1, .48, 1), 3, '#c98fa8', dict(col='#5a3f6a', nom='Butik', etal='tailleur', police=ab, cote=-1), 2, 'gradins', 2, fleurs=(2, 3))
    trottoir(B, G, 1.6, '#d9cfbf', '#c2b5a0'); trottoir(B, D, 1.6, '#d9cfbf', '#c2b5a0'); fx, fy = .3, 2.3
    paves(B, -26, 26, -14, 13.4, ('#b9ab9a', '#c9baa6', '#a99a8a', '#c2ad98', '#b5a698'), .34, .19, dedans=lambda x, y: (y < 8.2 or abs(x) < 8) and math.hypot(x - fx, y - fy) > 3.55); rosace(B, fx, fy, 2.45, .36, 4, .42, lambda k, i: nuance('#e3d6c0' if (k + i // 2) % 2 else '#b98a74', .07))
    ratusz(B, 1.7, 11.4); jas_i_malgosia(B, -5.6, 11.4); kosciol(B, -8.6, 25); fredro(B, fx, fy); arriere(B); ruelle(B, 7.6, 17.5, 3.4, 5.4, '#e9c68a', 'pointu'); ruelle(B, -4.2, 18.5, 5.0, 4.6, '#d9b8a0', 'volutes')
    ro = ('#f3b6c8', '#f7cddb', '#ee9ab4', '#fbe3ea'); ve = ('#8fbf56', '#a9d06a', '#74a644'); arbre(B, -14.4, 1.5, 4.9, 1.8, ro, n=2000, tronc='#5d4436', coeur='#d98aa4'); arbre(B, 15.2, -.3, 4.8, 1.8, ro, n=2000, tronc='#5d4436', coeur='#d98aa4'); pociag(B, -25.7, -4.1, .708); banc(B, -11.4, .6, 0, '#7a4f30'); banc(B, 11.6, .2, 0, '#7a4f30')
    for x, y in ((-10.8, 4.1), (4.7, 6.7), (10.2, 2.4), (16.4, 3.0), (-16.4, 2.5), (-4.2, 6.7)): reverbere(B, x, y, 3.1, '#25352f')
    fn = ('#d9282f', '#fbf5e6'); fanions(B, (-10.8, 4.1, 3.6), (-4.2, 6.7, 3.6), fn, .3, 14); fanions(B, (4.7, 6.7, 3.6), (10.2, 2.4, 3.6), fn, .35, 16)
    for x, y in ((12.0, 4.0), (14.0, 3.2)): table_cafe(B, x, y, '#e9b53a', '#2f5f8a')
    kwiaty(B, -13.0, -3.0, .3, '#5f9a72', '#fbf5e6'); kwiaty(B, 8.8, -3.6, -.25, '#e76a9a', '#fbf5e6'); etal(B, 18.2, -4.8, -.5, '#c23a2a', '#fbf5e6', paniers='warzywa')
    ardoise_menu(B, 10.4, 4.6, .1, 'Pierogi'); skrzynka(B, -13.9, 4.6); slup(B, 6.6, .4); velo(B, 5.4, 5.6, 0, .25, '#c23a2a')
    krasnal(B, -17.4, .9, .5, 'valise'); krasnal(B, -4.4, 5.0, .1, 'pain'); krasnal(B, -10.0, 3.0, .2, 'fleur'); krasnal(B, 13.2, .5, -.3, 'dodo')
    for x, y, r in ((-2.9, 9.0, .3), (6.3, 9.0, .3), (-7.0, 6.0, .3), (-12.6, 5.0, .26), (7.4, 6.3, .28), (9.3, 6.0, .28), (19.6, .3, .28), (17.0, 3.9, .26)): pot(B, x, y, r, .48, rnd.choice((('#e0567a', '#ffffff'), ('#f3c23c', '#ffffff'), ('#b48ad0', '#f6d860'))), '#b8623c')
    for s in (-1, 1): B.box('pierre', s * 18, -8.6, 0, 12.8, .5, .7, '#d9cdb8', .04); B.box('pierre', s * 18, -8.6, .7, 12.9, .62, .1, '#ece2d0', .03)
    muret_fleuri(B, ('#d9282f', '#f3c23c', '#ffffff', '#e76a9a'))
INFOS = dict(cle='wroclaw', jour=dict(az=-142, el=38, force=4.8, sol='#ffe2b4', ciel=('#7db9e4', '#e6f0f2'), amb='#bcd4ea', brume='#e3ebea'), soir=dict(ciel=('#39427e', '#f0a07a'), brume='#8a7096'), marche=[[-19, 18.5], [-7.6, 5.9]])
