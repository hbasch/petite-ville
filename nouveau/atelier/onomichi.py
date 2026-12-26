"""Onomichi, au pied de la colline : maisons de bois aux tuiles bleu-gris, rideaux de boutique, le passage à niveau et son train jaune, l'escalier de pierre, le torii, le temple tout en haut ; devant, le quai et les bateaux de pêche."""
from kit import *
from perouse import coppi as coppi_
from suzhou import bol, vitrine_nouilles, tabouret
G = [(-24.5, -1.6), (-16, 5.6), (-6.6, 7.5)]; D = [(6.9, 7.5), (16, 5.6), (24.5, -1.6)]
PIN = 'YujiBoku-enseignes.ttf'; ROND = 'MPlusRounded-enseignes.ttf'
CREME = '#f3e9d2'; TUILE = '#5d6f80'; FAITE = '#46535f'; BOIS = '#7a4c30'; BRUN = '#4a3226'; NOIR = '#2b2422'; ROUGE = '#d23a2a'; VERMILLON = '#e0502c'; GRES = '#b7b1a2'; INDIGO = '#2f4f86'; EAU = -.55; MER = -8.3; VOIE = 9.35; PIED = 11.5
PANIERS |= {'yaoya': ('chou', 'poireau', 'aubergine', 'carotte', 'citron', 'radis', 'tomate', 'citron'), 'kudamono': ('orange', 'pomme', 'citron', 'fraise', 'orange', 'citron', 'mangue', 'orange')}
def coppi(*a): coppi_(*a, vieux=('#8b9aa8', '#4a5865'), fond='#3d4853')
def tuiles(B, w, prof, haut, z, y0):
    """pan de tuiles, sa faîtière et ses deux tuiles de bout"""
    coppi(B, w, prof, haut, z, y0, TUILE); y = y0 + prof; B.box('mat', 0, y, z + haut - .02, w, .22, .2, FAITE, .04); B.tube('mat', [(-w / 2, y, z + haut + .2), (w / 2, y, z + haut + .2)], .075, '#7f8f9c', 8, bouts=True)
    for s in (-1, 1): B.boule('mat', s * (w / 2 + .02), y, z + haut + .16, .17, FAITE, (.55, .8, 1.2)); B.tube('mat', [(s * w / 2, y0 + .03, z + .07), (s * w / 2, y0 + prof * .5, z + haut * .5 + .07), (s * w / 2, y, z + haut + .08)], .07, '#7f8f9c', 6, bouts=True)
def noren(B, x, y, z, w, h, c, n=3, mot=None, encre='#fbf4e2'):
    """le rideau court pendu devant la porte quand la boutique est ouverte"""
    B.tube('bois', [(x - w / 2 - .06, y, z), (x + w / 2 + .06, y, z)], .018, '#c9a468', 6, bouts=True); l = w / n
    for k in range(n):
        x0 = x - w / 2 + k * l; V = [(x0 + .012 + (l - .024) * i / 4, y - .012 + .018 * math.sin(i * 1.7 + k * 2) * j / 3, z + .02 - h * j / 3) for j in range(4) for i in range(5)]; B.add('tissu', V, [[j * 5 + i, (j + 1) * 5 + i, (j + 1) * 5 + i + 1, j * 5 + i + 1] for j in range(3) for i in range(4)], c)
    if mot:
        for k, q in enumerate(mot): B.texte('mat', q, PIN, x - w / 2 + (k + .5) * w / len(mot), y - .05, z - h * .47, min(.34, h * .62), encre, w / len(mot) * .8, .008, 1)
def chochin(B, x, y, z, r=.2, h=.52, c=ROUGE, mot=None, encre='#2a1512', fil=.16):
    """la lanterne de papier plissé ; z est son milieu"""
    B.tube('mat', [(x, y, z + h / 2 + .04), (x, y, z + h / 2 + .04 + fil)], .009, NOIR, 4); n = 9; P = [(r * (.72 + .28 * math.sin(math.pi * (k + .5) / n)) * (1.02 if k % 2 else .95), -h / 2 + h * k / (n - 1)) for k in range(n)]; B.tour('vitre_allumee', x, y, z, P, c, 14, fonds=False)
    for s in (-1, 1): B.tour('mat', x, y, z + s * h / 2 - .025, [(r * .62, 0), (r * .66, .025), (r * .62, .05)], NOIR, 12)
    if mot:
        for k, q in enumerate(mot): B.texte('mat', q, PIN, x, y - .012, z + h * .5 - h * (k + .5) / len(mot), min(r * 1.1, h / len(mot) * .8), encre, None, .012, 1, autour=r * 1.02)
def lattes(B, x, z, w, h, y, c=BRUN, pas=.11):
    """fenêtre à fins barreaux verticaux"""
    for s in (-1, 1): B.box('peinture', x + s * (w / 2 - .025), y, z, .05, .06, h, c, .005)
    for zz in (z, z + h * .5 - .02, z + h - .05): B.box('peinture', x, y, zz, w, .055, .05, c, .005)
    n = max(2, round(w / pas)); [B.box('peinture', x - w / 2 + w * k / n, y - .004, z + .04, .026, .034, h - .08, c, 0) for k in range(1, n)]
def coulissante(B, x, z, w, h, y, c=BRUN, allume=.4):
    """fenêtre à deux panneaux coulissants, papier ou verre"""
    papier = rnd.random() < allume; B.box('vitre_allumee' if papier else 'vitre', x, y + .05, z, w, .02, h, '#ffe0a0' if papier else '#2d4048', 0)
    for s in (-1, 1):
        X = x + s * w / 4
        for q in (-1, 1): B.box('peinture', X + q * (w / 4 - .025), y - .02 * (s > 0), z, .05, .045, h, c, .005)
        for zz in (z, z + h - .055, z + h * .36): B.box('peinture', X, y - .02 * (s > 0), zz, w / 2, .042, .05, c, .004)
    B.box('bois', x, y - .1, z - .08, w + .2, .24, .07, c, .01)
def planches(B, w, z0, z1, trous, c, y=.0, pas=.19):
    """bardage de planches posées à plat, l'une sur l'autre"""
    z = z0
    while z < z1 - .02:
        h = min(pas, z1 - z)
        for a, b in libres(-w / 2, w / 2, z, z + h, trous): B.box('bois', (a + b) / 2, y + .05, z, b - a, .1, h - .012, nuance(c, .1), .006, R=None)
        z += h
def vitrine_chats(B, x0, x1, z0, z1, y):
    """les galets peints en chats : rangés par taille"""
    w = x1 - x0; [B.box('interieur', x0 + w * (k + .5) / 4, y - .035, z0, w / 4, .03, z1 - z0, nuance('#ffd49a', .05), 0) for k in range(4)]
    for q in range(3):
        z = z0 + q * (z1 - z0) / 3; B.box('bois', (x0 + x1) / 2, y - .12, z, w, .4, .04, '#a5784a', .005); n = int(w / .36)
        for k in range(n):
            x = x0 + w * (k + .5) / n; galet_chat(B, x, y - .17, z + .04, .115, k + q * 2) if (k + q) % 4 != 3 else maneki(B, x, y - .16, z + .04, .8, ('#fbf6ea', '#2f2a2e', '#f0b23a')[k % 3])
def galet_chat(B, x, y, z, r=.16, k=0):
    """une pierre ronde où l'on a peint un chat endormi"""
    c, t = (('#f6efe0', '#e8923a'), ('#e8a04a', '#c9702a'), ('#4a4550', '#2f2b36'), ('#f6efe0', '#5a5560'), ('#c9b8a0', '#8a6a4a'))[k % 5]; B.boule('peinture', x, y, z + r * .62, r, c, (1.15, 1, .72))
    for s in (-1, 1): B.tour('peinture', x + s * r * .55, y - r * .12, z + r * 1.12, [(r * .24, 0), (0, r * .34)], t, 4, False, False); B.box('mat', x + s * r * .36, y - r * .95, z + r * .72, r * .26, .012, r * .05, '#2a2026', 0)
    B.boule('peinture', x + r * .3, y - r * .1, z + r * 1.12, r * .42, t, (1, 1, .55), 1); B.boule('mat', x, y - r * 1.0, z + r * .58, r * .07, '#d9707a', n=1)
def maneki(B, x, y, z, e=1., c='#fbf6ea'):
    """le chat porte-bonheur, patte levée"""
    B.tour('peinture', x, y, z, [(.06 * e, 0), (.085 * e, .03 * e), (.08 * e, .11 * e), (.05 * e, .16 * e)], c, 14, rond=1); B.boule('peinture', x, y - .005, z + .2 * e, .075 * e, c, (1.1, .95, .9)); B.tour('peinture', x, y, z + .135 * e, [(.058 * e, 0), (.06 * e, .018 * e)], ROUGE, 12); B.boule('metal', x, y - .06 * e, z + .135 * e, .016 * e, '#f0c23a', n=1)
    for s in (-1, 1): B.tour('peinture', x + s * .048 * e, y, z + .25 * e, [(.024 * e, 0), (0, .04 * e)], c, 4, False, False); B.boule('mat', x + s * .028 * e, y - .07 * e, z + .212 * e, .009 * e, '#241c22', n=1)
    B.tube('peinture', [(x + .07 * e, y - .02, z + .1 * e), (x + .1 * e, y - .035, z + .18 * e), (x + .085 * e, y - .045, z + .27 * e)], .024 * e, c, 8, doux=1, bouts=True); B.box('metal', x - .025 * e, y - .083 * e, z + .03 * e, .045 * e, .01, .075 * e, '#e9b83a', .004)
def enseigne(B, nom, x, y, z, w, h, fond='#8a5a38', encre='#fbf1d8', police=PIN):
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Rotation(.1, 4, 'X')); B.box('bois', 0, 0, -h / 2, w, .07, h, fond, .018); [B.box('bois', 0, -.03, q, w + .06, .05, .045, '#3a261c', .008) for q in (-h / 2 - .02, h / 2 - .025)]
    B.texte('peinture', nom, police, 0, -.034, 0, h * .66, encre, w - .3, .028, 1); B.tire()
def verticale(B, nom, x, y, z, w, h, fond, encre, police=ROND):
    """panneau vertical qui dépasse de la façade, éclairé la nuit : on le lit de face"""
    B.box('metal', x, y + .16, z + h * .3, .05, .3, .05, '#3a3d42', .006); B.box('metal', x, y + .16, z + h * .8, .05, .3, .05, '#3a3d42', .006); B.box('peinture', x, y, z, w, .16, h, fond, .025); n = len(nom)
    for k, q in enumerate(nom): B.texte('peinture', q, police, x, y - .083, z + h - h * (k + .5) / n, min(w * .7, h / n * .78), encre, w * .78, .01, 1)
def boutique(B, w, h, nom, etal, rep, cote=1, bois=BOIS, fond='#8a5a38', encre='#fbf1d8', rideau=INDIGO, mot=None, police=PIN):
    """devanture : soubassement de planches, vitrine, porte coulissante ouverte derrière son rideau, enseigne de bois"""
    W = w - .1; pw = 1.25; dx = cote * (W / 2 - pw / 2 - .24); v0, v1 = (-W / 2 + .22, dx - pw / 2 - .16) if cote > 0 else (dx + pw / 2 + .16, W / 2 - .22); hv = h - .82; vm, vl = (v0 + v1) / 2, v1 - v0; som = melange(bois, '#000000', .3)
    B.box('pierre', 0, -.12, 0, w - .04, .7, .1, nuance(GRES, .04), .02)
    for px in (-W / 2 + .1, W / 2 - .1, dx - cote * (pw / 2 + .08)): B.box('bois', px, -.04, .1, .16, .2, h - .1, bois, .012)
    B.box('bois', vm, .08, .1, vl, .14, .62, som, .01); n = max(3, round(vl / .3)); [B.box('bois', v0 + vl * (k + .5) / n, -.0, .12, vl / n - .02, .05, .58, nuance(bois, .1), .006) for k in range(n)]; B.box('bois', vm, -.02, .72, vl + .04, .32, .06, melange(bois, '#ffffff', .15), .012)
    {'chats': vitrine_chats, 'nouilles': vitrine_nouilles}.get(etal, lambda B, *a: etalage(B, etal, *a))(B, v0, v1, .8, hv, .5)
    n = max(2, round(vl / 1.0)); [B.box('peinture', v0 + vl * k / n, .03, .78, .055, .07, hv - .78, bois, .006) for k in range(n + 1)]; B.box('peinture', vm, .03, hv - .42, vl, .06, .05, bois, .005)
    m = max(4, round(vl / .15)); [B.box('peinture', v0 + vl * (k + .5) / m, .028, hv - .38, .024, .03, .38, bois, 0) for k in range(m)]
    # la porte : le panneau est poussé de côté, la lumière du dedans
    B.box('vitre_allumee', dx, .55, .1, pw, .02, hv - .1, '#9a6428', 0); B.box('mat', dx, .25, .06, pw, .6, .05, '#7d7466', .005); X = dx - pw * .3; B.box('peinture', X, .1, .1, .05, .05, hv - .14, bois, .004)
    for q in (-1, 1): B.box('peinture', dx + q * (pw / 2 - .03), .08, .1, .06, .08, hv - .1, bois, .006)
    noren(B, dx, -.13, hv - .02, pw - .06, .62, rideau, 3, mot)
    B.box('mat', 0, 1.0, 0, W, .03, h - .1, '#4a3a2c', 0); B.box('mat', 0, .52, hv, W, .95, .04, '#5a4836', 0); B.box('bois', 0, .04, hv, W, .2, h - hv, bois, .01)
    L = min(W - .6, .56 * len(nom) + .5); enseigne(B, nom, 0, -.14, h - .4, L, .58, fond, encre, police)
    B.lampe(vm, .3, hv - .15, 24, '#ffcb8a', .15); B.lampe(dx, -.85, hv - .4, 36, '#ffb878', .3); [B.repere(q, dx, -1.0) for q in (rep, nom)]
def auvent_tuiles(B, w, z, av=.95, haut=.46):
    B.box('bois', 0, -av / 2 + .06, z - .1, w, av, .05, '#8a6244', .008); [B.box('bois', -w / 2 + .15 + k * (w - .3) / 9, -av / 2 + .04, z - .17, .06, av - .05, .08, BRUN, .006) for k in range(10)]; tuiles(B, w, av + .1, haut, z, -av)
def maison(B, a, b, etages, bout, genre='bois', col=None, balcon=False, linge=False, vert=None, lampions=0):
    M, w = place(*a, *b); B.pousse(M); w -= .12; h0, fh = 3.15, 2.45; haut = h0 + etages * fh + .3; col = col or (CREME if genre == 'crepi' else '#8a5a3c'); B.box('crepi', 0, 3.7, 0, w, 6.6, haut, melange(col, '#6b6258', .3), .03); boutique(B, w - .3, h0, **bout); auvent_tuiles(B, w - .05, h0 + .02) if genre != 'beton' else None
    n = max(2, round(w / 2.1)); ww, wh = (1.45, 1.15) if not balcon else (1.5, 1.65); xs = [(k + .5) * (w - .5) / n - (w - .5) / 2 for k in range(n)]; zz = [h0 + (.95 if not balcon else .62) + e * fh for e in range(etages)]; T = [(x - ww / 2, x + ww / 2, z, z + wh) for z in zz for x in xs]
    if etages:
        if genre == 'bois': mur(B, w, h0, haut, T, 'crepi', melange(col, '#000000', .35), .12); B.pousse(Matrix.Translation((0, -.1, 0))); planches(B, w, h0 + .3, haut - .15, T, col); B.tire()
        else: mur(B, w, h0, haut, T, 'crepi', nuance(col, .02), .16)
        for z in zz:
            for i, x in enumerate(xs):
                coulissante(B, x, z, ww, wh, .02)
                if (i + int(z)) % 2 and not balcon: lattes(B, x, z, ww, wh * .55, -.13)
        if genre == 'crepi':   # les poutres apparentes
            for x in (-w / 2 + .08, w / 2 - .08, *[(p + q) / 2 for p, q in zip(xs, xs[1:])]): B.box('bois', x, -.01, h0 + .3, .13, .1, haut - h0 - .35, BRUN, .008)
            for z in (zz[0] - .16, haut - .32): B.box('bois', 0, -.015, z, w, .1, .13, BRUN, .008)
    if balcon:
        z = h0 + .56; B.box('bois', 0, -.42, z, w - .3, .8, .07, '#8a6244', .01); q = w - .36
        for k in range(int(q / .16) + 1): B.box('peinture', -q / 2 + k * q / int(q / .16), -.79, z + .07, .032, .032, .6, BRUN, 0)
        for zb in (.32, .66): B.box('peinture', 0, -.79, z + zb, q + .06, .06, .05, BRUN, .008)
        for k in range(3): B.box('bois', -q / 2 + q * k / 2, -.79, z + .07, .09, .09, haut - z - .2, BRUN, .008)
    if genre == 'beton':   # l'immeuble des années soixante : bandeau carrelé, toit plat, citerne
        B.box('peinture', 0, -.34, h0 + .02, w, .9, .1, '#dfe6e2', .02); B.box('crepi', 0, .3, haut - .05, w + .06, 1.0, .5, col, .02); B.box('mat', 0, 3.2, haut - .02, w, 5.6, .06, '#8d9490', .01); B.tour('metal', w * .2, 2.4, haut, [(.7, 0), (.7, 1.1), (.1, 1.35)], '#c9d6d8', 20); [B.box('metal', w * .2 + u * .5, 2.4 + v * .5, haut - .02, .06, .06, .06, '#6b7075', 0) for u in (-1, 1) for v in (-1, 1)]
        m = int(w / .24); [B.box('peinture', -w / 2 + w * (k + .5) / m, -.02, h0 + .16 + r * .16, w / m - .02, .03, .14, nuance('#7fb0a4', .12), .004) for k in range(m) for r in range(3)]
    else:
        B.box('bois', 0, -.06, haut - .22, w, .18, .16, BRUN, .01); av = 1.05 if balcon else .8; m = int(w / .4); [B.box('bois', -w / 2 + .2 + k * (w - .4) / m, -av / 2, haut - .06, .08, av, .1, '#8a6244', .008) for k in range(m + 1)]; tuiles(B, w + .3, 2.7, 1.2, haut + .08, -av); B.pousse(Matrix.Translation((0, 2.7 - av, haut + 1.24)) @ Matrix.Rotation(-.4, 4, 'X')); B.box('mat', 0, 1.6, -.04, w + .2, 3.2, .05, '#52606c', 0); B.tire()
    if vert: verticale(B, vert[0], -bout.get('cote', 1) * (w / 2 - .42), -.42, h0 + .55, .5, min(.46 * len(vert[0]) + .2, haut - h0 - .7), *vert[1:])
    dx = bout.get('cote', 1) * (w / 2 - .95)
    for k in range(lampions): chochin(B, -bout.get('cote', 1) * (w / 2 - .5 - k * .62), -.98, h0 - .5, .19, .5, ROUGE)
    if linge:
        z = h0 + 1.95; B.tube('metal', [(xs[0] - .6, -.62, z), (xs[-1] + .6, -.62, z)], .018, '#c9d0d4', 6); [B.tube('metal', [(x, .0, z + .05), (x, -.64, z)], .014, '#9aa3a8', 5) for x in (xs[0] - .4, xs[-1] + .4)]
        for k, c in enumerate(('#fbf6ea', '#7fa8c9', '#f3c9b0', '#fbf6ea', '#d9705a', '#8fb89a')): x = xs[0] - .35 + (xs[-1] - xs[0] + .7) * (k + .5) / 6; l, h = (.42, .3, .36, .5, .3, .34)[k], (.62, .5, .56, .8, .46, .5)[k]; B.add('tissu', [(x + (i / 4 - .5) * l, -.635 + .03 * math.sin(i * 2 + k) * j, z - .01 - h * j / 3) for j in range(4) for i in range(5)], [[j * 5 + i, (j + 1) * 5 + i, (j + 1) * 5 + i + 1, j * 5 + i + 1] for j in range(3) for i in range(4)], c)
    B.tire(); return M, w
def petite(B, x, y, z, rot=0, w=3.2, e=1, col=CREME, p=3.0):
    """une maison de la colline"""
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')); H = 2.1 * e + .35; B.box('pierre', 0, 0, -1.6, w + .1, p + .1, 1.65, nuance('#a9a294', .06), .02); B.box('crepi', 0, 0, 0, w, p, H, nuance(col, .04), .02); B.box('bois', 0, -p / 2 - .02, 0, w - .02, .05, .7, nuance(BOIS, .1), .01)
    for q in range(e):
        for i in (-1, 1): lit = rnd.random() < .55; X, zz = i * w * .24, .85 + 2.05 * q; B.box('vitre_allumee' if lit else 'vitre', X, -p / 2 - .02, zz, .95, .03, .85, '#ffd68c' if lit else '#2d4048', 0); B.box('peinture', X, -p / 2 - .045, zz, .05, .03, .85, BRUN, 0); [B.box('peinture', X, -p / 2 - .045, zz + k, 1.05, .035, .05, BRUN, 0) for k in (-.05, .85)]
    B.pousse(Matrix.Translation((0, -p / 2, 0))); coppi(B, w + .4, p / 2 + .4, .85, H, -.4, TUILE); B.tire(); B.box('mat', 0, 0, H + .82, w + .4, .22, .16, FAITE, .03); B.pousse(Matrix.Translation((0, .0, H + .86)) @ Matrix.Rotation(-.42, 4, 'X')); B.box('mat', 0, .95, -.04, w + .4, 1.95, .05, '#52606c', 0); B.tire()
    for s in (-1, 1): B.pousse(Matrix.Translation((s * (w / 2 - .03), 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')); B.prisme('crepi', [(-p / 2, H - .02), (p / 2, H - .02), (0, H + .84)], -.03, .03, col); B.tire()
    B.tire()
# ---------------------------------------------------------------- la voie, le train, le passage à niveau
def voie(B):
    y = VOIE; B.box('mat', 0, y, -.3, 44, 2.9, .3, '#8a8076', .02)
    for k in range(900): x = rnd.uniform(-9, 9); B.box('pave', x, y + rnd.uniform(-1.35, 1.35), -.02, rnd.uniform(.08, .15), rnd.uniform(.08, .15), rnd.uniform(.05, .08), nuance(rnd.choice(('#a59c90', '#8f877c', '#b9b1a4')), .12), 0, R=Matrix.Rotation(rnd.uniform(0, 3), 3, 'Z')) if abs(x) > 2.35 else None
    for k in range(31): x = -9 + k * .6; B.box('bois', x, y, .02, .2, 2.0, .07, nuance('#6a5444', .1), .01) if abs(x) > 2.4 else None
    for s in (-1, 1): B.box('metal', 0, y + s * .55, .06, 44, .05, .12, '#8f8a86', .008); B.box('metal', 0, y + s * .55, .17, 44, .075, .025, '#c4c8ca', .004)
    for q in (-1.13, -.27, .27, 1.13):   # le plancher du passage
        for k in range(8): B.box('bois', -2.0 + k * .575, y + q, .03, .56, .5 if abs(q) < 1 else .84, .13, nuance('#7d6a58', .09), .012)
def barriere(B, x, y, s):
    """le mât jaune et noir, sa croix, ses deux feux rouges, et la barre levée"""
    [B.box('peinture', x, y, .0 + k * .24, .13, .13, .24, ('#f4c21f', '#2a2628')[k % 2], .004) for k in range(13)]; z = 2.72
    for a in (-.62, .62): B.pousse(Matrix.Translation((x, y - .1, z)) @ Matrix.Rotation(a, 4, 'Y')); [B.box('peinture', (k - 2) * .23, -.012 * (a > 0), -.07, .23, .025, .14, ('#f4c21f', '#2a2628')[k % 2], .002) for k in range(5)]; B.tire()
    B.box('peinture', x, y - .06, 1.98, .82, .08, .16, '#2a2628', .02)
    for q in (-1, 1): B.pousse(Matrix.Translation((x + q * .28, y - .08, 2.06)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('peinture', 0, 0, -.01, [(.17, 0), (.17, .04)], '#2a2628', 18); B.tour('vitre_allumee', 0, 0, .03, [(.095, 0), (.07, .03), (0, .04)], '#ff3b28', 14, fonds=False); B.tire()
    B.box('metal', x + s * .42, y, 0, .3, .34, .95, '#d9dcd8', .03); B.pousse(Matrix.Translation((x + s * .42, y - .2, .9)) @ Matrix.Rotation(-s * .32, 4, 'Y')); [B.box('peinture', 0, 0, .1 + k * .3, .07, .05, .3, ('#f4c21f', '#2a2628')[k % 2], .003) for k in range(10)]; B.tire(); B.obstacle(x + s * .2, y, .45)
def train(B, x1, L=11.):
    """le petit train jaune de la côte, arrêté juste avant l'escalier"""
    y, z0, H, l = VOIE, .78, 2.35, 2.35; x0 = x1 - L; xm = (x0 + x1) / 2; J, J2 = '#f0b429', '#d99a1c'; B.box('peinture', xm, y, z0, L, l, H, J, .14, 2); B.box('peinture', xm, y, z0 + H - .06, L - .1, l - .35, .22, '#c9cdc8', .08, 2); B.box('metal', xm, y, .42, L - .5, l - .5, .36, '#3f4348', .03); [B.box('metal', x1 - 3 - k * 2.6, y, z0 + H + .14, 1.5, 1.2, .26, '#aeb5b6', .05) for k in range(3)]
    for cx in (x1 - 2.0, x1 - 8.6):
        for q in (-.8, .8): B.pousse(Matrix.Translation((cx + q, y - .72, .5)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('metal', 0, 0, -.05, [(.33, 0), (.35, .02), (.31, .09), (.12, .11)], '#7a7f84', 20); B.tire()
        B.box('metal', cx, y - .92, .42, 2.1, .1, .22, '#2f3338', .02)
    f = y - l / 2 - .006; B.box('peinture', xm, f, z0 + .16, L - .3, .015, .1, J2, 0)
    for k in range(4):   # portes, puis fenêtres
        c = x1 - 1.55 - k * 2.9
        for s in (-1, 1): B.box('peinture', c + s * .3, f - .004, z0 + .1, .57, .03, 1.95, J2, .01); B.box('vitre', c + s * .3, f - .022, z0 + 1.0, .38, .02, .85, '#26343c', 0)
        for q in (1.05, 1.92): B.box('vitre_allumee', c - q, f - .002, z0 + 1.02, .76, .02, .82, '#fff0c8', 0) if c - q > x0 else None; [B.box('peinture', c - q, f - .014, z0 + zz, .84, .03, .05, J2, 0) for zz in (.97, 1.84)]
    F = x1 + .004   # l'avant
    B.box('vitre', F, y, z0 + 1.05, .03, 1.95, .92, '#22303a', 0); B.box('peinture', F + .012, y, z0 + 1.05, .03, .07, .92, J, 0); B.box('peinture', F, y, z0 + .1, .03, l - .3, .1, '#fbf6ea', 0); B.box('vitre_allumee', F + .015, y, z0 + 2.02, .03, .9, .2, '#fff3cf', 0); [B.boule('lueur', F, y + s * .8, z0 + .62, .13, '#fff0c0', (.5, 1, 1)) for s in (-1, 1)]; B.box('metal', x1 + .1, y, .5, .3, .3, .2, '#3a3d42', .02); B.box('metal', F - .02, y, .3, .08, 1.9, .3, '#5a5f64', .02)
    B.lampe(x1 + .8, y - .3, 1.4, 26, '#ffeab8', .2); B.lampe(x1 - 3.5, y - 1.7, 1.8, 24, '#ffe0a0', .3)
# ---------------------------------------------------------------- la colline
sol_colline = lambda x, y: 1.5 + .49 * (y - PIED) + .5 * math.sin(x * .31 + 1.2) * min(1, (y - PIED) / 6) + .35 * math.sin(x * .13 - 2 + y * .2) * min(1, (y - PIED) / 6) - .0016 * max(0, abs(x) - 14) ** 2
def colline(B):
    X = np.concatenate([np.linspace(-39.5, -3, 38), [-2.35, -2.15, 2.15, 2.35], np.linspace(3, 39.5, 38)]); Y = np.concatenate([np.linspace(PIED, 27, 22), np.linspace(28, 39.4, 10)]); V, C = [], []; r = np.random.default_rng(4)
    for y in Y:
        for x in X:
            z = sol_colline(x, y); m = abs(x) < 2.2
            if y > 26: z = min(z, 8.7 + max(0, y - 34) * (.5 + .16 * math.sin(x * .2 + 1)) - .0016 * max(0, abs(x) - 14) ** 2)
            if m: z = min(z - .1, .571 * (y - PIED) - .35)
            V.append((x, y, z)); c = np.array(lin('#7fa05a')) * (1 - (y - PIED) / 60) + np.array(lin('#a9c48a')) * (y - PIED) / 60; C.append((np.array(lin('#a49c8c')) if abs(x) < 2.4 else c) * r.uniform(.88, 1.1))
    n = len(X); B.add('terre', V, np.array([[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(len(Y) - 1) for i in range(n - 1)]), np.array(C), True)
def murailles(B):
    """le mur de pierres sèches au pied de la colline, et les murs qui bordent l'escalier"""
    for s in (-1, 1):
        x = 2.1
        while x < 15:
            l = rnd.uniform(.5, .85); z = -.1; [B.box('pierre', s * (x + l / 2), PIED - .05 + rnd.uniform(-.03, .03), z + k * .42, l - .015, .5, .41, nuance(rnd.choice(('#b3ab9b', '#a39b8c', '#c1baaa')), .1), .03) for k in range(4)]; B.box('pierre', s * (x + l / 2), PIED - .06, 1.56, l, .62, .1, nuance('#c9c2b2', .06), .02); x += l
        for k in range(24):
            y = PIED + .3 + k * .6; a, b = .571 * (y - PIED), sol_colline(s * 2.4, y); n = max(1, round((b - a + .25) / .42)); [B.box('pierre', s * 2.22, y, a - .15 + j * (b - a + .3) / n, .3, .585, (b - a + .3) / n - .012, nuance(rnd.choice(('#b3ab9b', '#a39b8c')), .1), .025) for j in range(n)]
def torii(B, x, y, z, e=1.):
    """le portail rouge au pied des marches"""
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Scale(e, 4))
    for s in (-1, 1): B.tour('pierre', s * 1.75, 0, -.05, [(.3, 0), (.3, .22), (.24, .28)], '#8a857a', 18); B.tube('peinture', [(s * 1.82, 0, .15), (s * 1.62, 0, 3.75)], .165, VERMILLON, 16, .145); B.tour('mat', s * 1.815, 0, .2, [(.172, 0), (.172, .3)], '#33292a', 16); B.obstacle(s * 1.8, 0, .35)
    B.box('peinture', 0, 0, 2.95, 4.15, .2, .26, VERMILLON, .02); B.box('peinture', 0, -.02, 3.2, .52, .1, .55, '#33292a', .015); [B.texte('peinture', q, PIN, 0, -.075, zz, .21, '#f0c95a', None, .015, 1) for q, zz in (('稲', 3.6), ('荷', 3.35))]
    n = 13; up = lambda u: .16 * abs(u) ** 2.4; P = np.linspace(-1, 1, n)
    for a, b in zip(P, P[1:]): B.prisme('peinture', [(a * 2.5, 3.72 + up(a)), (b * 2.5, 3.72 + up(b)), (b * 2.55, 3.94 + up(b)), (a * 2.55, 3.94 + up(a))], -.15, .15, VERMILLON); B.prisme('mat', [(a * 2.6, 3.945 + up(a)), (b * 2.6, 3.945 + up(b)), (b * 2.66, 4.08 + up(b)), (a * 2.66, 4.08 + up(a))], -.21, .21, '#33292a')
    B.tire()
def toit_temple(B, r, z, h, rx=1., c=TUILE, coin=.28):
    """toit carré à quatre pans, coins relevés"""
    n = 40; an = np.arange(n) * 2 * math.pi / n + math.pi / 4; q = lambda a: 1 / max(abs(math.cos(a)), abs(math.sin(a))); V, F = [], []
    prof = ((1., 0.), (.72, .16), (.45, .42), (.22, .8), (.1, 1.))
    for u, v in prof: V += [(r * u * q(a) * math.cos(a) * rx if rx == 1. else r * u * q(a) * math.cos(a) + (rx - 1) * r * max(-1, min(1, q(a) * math.cos(a))), r * u * q(a) * math.sin(a), z + h * v + (coin * max(0, (q(a) - 1.12) / .29) ** 1.5 if u == 1 else 0)) for a in an]
    for j in range(len(prof) - 1): F += [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for i in range(n)]
    B.add('mat', V, F, c); W = [(x, y, zz - .07) for x, y, zz in V[:n]] + [(x * .55, y * .55, z - .02) for x, y, _ in V[:n]]; B.add('peinture', W, [[n + i, n + (i + 1) % n, (i + 1) % n, i] for i in range(n)], '#a8432a'); B.add('mat', [*V[:n], *W[:n]], [[n + i, n + (i + 1) % n, (i + 1) % n, i] for i in range(n)], melange(c, '#ffffff', .2))
    for k in range(4): a = math.pi / 4 + k * math.pi / 2; B.tube('mat', [(r * u * q(a) * math.cos(a) + ((rx - 1) * r * (1 if math.cos(a) > 0 else -1) if rx != 1. else 0), r * u * q(a) * math.sin(a), z + h * v + (coin if u == 1 else 0) + .03) for u, v in prof], .05, FAITE, 6)
def pagode(B, x, y, z, e=1.):
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Scale(e, 4)); B.box('pierre', 0, 0, -1, 3.6, 3.6, 1.2, GRES, .03); zz = .2
    for k in range(3):
        r = 1.15 - .16 * k; h = 1.5 - .12 * k; B.box('crepi', 0, 0, zz, 2 * r, 2 * r, h, '#f6ecd8', .01)
        for s in (-1, 1): [B.box('peinture', s * r * .97, v * r * .97, zz, .14, .14, h, VERMILLON, .01) for v in (-1, 1)]
        B.box('peinture', 0, -r - .01, zz + .1, .8 * r, .04, h * .72, '#a8432a', .01); [B.box('vitre_allumee', s * r * .68, -r - .01, zz + h * .3, .28 * r, .03, h * .4, '#ffcf7a', 0) for s in (-1, 1)]; B.box('peinture', 0, 0, zz + h - .16, 2 * r + .1, 2 * r + .1, .14, VERMILLON, .01)
        if k: B.box('peinture', 0, 0, zz + .02, 2 * r + .5, 2 * r + .5, .1, '#a8432a', .01); [B.box('peinture', 0, s * (r + .22), zz + .34, 2 * r + .5, .04, .05, VERMILLON, 0) for s in (-1, 1)]
        toit_temple(B, r + .95 - .06 * k, zz + h - .06, .72 if k < 2 else 1.1); zz += h + (.42 if k < 2 else .9)
    B.tour('metal', 0, 0, zz - .1, [(.1, 0), (.18, .1), (.06, .2), (.06, .3), (.2, .34), (.06, .4), (.18, .5), (.06, .56), (.15, .66), (.05, .72), (.03, 1.6), (.005, 1.75)], '#c9a24a', 12); B.tire()
def temple(B, x, y, z):
    B.pousse(Matrix.Translation((x, y, z))); B.box('pierre', 0, 0, -1, 6.6, 4.2, 1.35, GRES, .03); B.box('crepi', 0, 0, .3, 4.9, 3.0, 2.0, '#f6ecd8', .01)
    for k in range(6): B.tour('peinture', -2.75 + k * 1.1, -1.95, .33, [(.12, 0), (.11, 1.95)], '#a8432a', 12)
    for k in range(5): B.box('vitre_allumee' if k % 2 else 'peinture', -2.2 + k * 1.1, -1.52, .45, .85, .04, 1.45, '#ffcf7a' if k % 2 else '#7a3a26', 0)
    B.box('peinture', 0, -1.95, 2.1, 5.9, .16, .2, VERMILLON, .01); toit_temple(B, 2.6, 2.3, 1.9, 1.38, TUILE, .34); B.box('mat', 0, 0, 4.12, 2.9, .34, .34, FAITE, .05); [B.boule('metal', s * 1.45, 0, 4.42, .16, '#c9a24a', (.7, .8, 1.3)) for s in (-1, 1)]
    chochin(B, 0, -2.05, 1.62, .3, .8, ROUGE); B.lampe(0, -2.4, 1.4, 60, '#ffb070', .3); B.tire()
def cerisier(B, x, y, z, r=1.2):
    B.tube('bois', [(x, y, z - .3), (x + .08, y, z + r * .7), (x, y, z + r * 1.3)], [.14, .1, .05], '#5a463c', 7); P = ('#f6b8c8', '#fbd8e0', '#ee98b0', '#fdeaee')
    for k in range(6): a = k * 2.4; q = r * .55 * math.sqrt((k + .3) / 6); B.feuilles(x + q * 1.3 * math.cos(a), y + q * math.sin(a), z + r * 1.5 + .3 * r * math.sin(k * 1.9), r * .55, P, 150, .13)
def hauteurs(B):
    """les maisons accrochées à la pente, les cerisiers et les pins entre elles, le temple et la pagode tout en haut"""
    M = [(-4.6, 14.2, 3.4, 1), (-8.6, 14.8, 3.6, 2), (4.9, 14.0, 3.3, 2), (8.9, 14.9, 3.7, 1), (-5.4, 18.8, 3.2, 1), (5.7, 19.2, 3.4, 1), (-10.6, 19.6, 3.6, 1), (10.4, 19.4, 3.4, 2), (-14.6, 17.4, 3.8, 2), (14.8, 17.0, 3.6, 1), (-18.8, 18.6, 3.6, 1), (19.2, 18.4, 3.8, 2), (-7.6, 23.6, 3.2, 1), (7.9, 24.0, 3.2, 1), (-14.0, 23.4, 3.4, 1), (13.4, 23.8, 3.4, 1), (-23.6, 17.0, 3.8, 1), (24.2, 16.8, 3.6, 1), (-20.6, 23.8, 3.4, 1), (20.2, 24.0, 3.4, 1), (-28.6, 18.6, 3.6, 1), (28.8, 18.8, 3.6, 1), (-11.4, 28.2, 3.0, 1), (17.6, 28.6, 3.0, 1)]
    for k, (x, y, w, e) in enumerate(M): petite(B, x, y, sol_colline(x, y) + .1, (.12, -.16, .05, -.08)[k % 4], w, e, (CREME, '#e6d2b0', '#dfe4dc', '#c99a72')[k % 4])
    pris = [(x, y) for x, y, *_ in M] + [(0, 30.6), (6.6, 31.4)]; k = 0
    for _ in range(900):
        x, y = rnd.uniform(-36, 36), rnd.uniform(PIED + 1.4, 38.5)
        if abs(x) < 3.1 and y < 28 or any(abs(x - a) < 2.9 and abs(y - b) < 2.5 for a, b in pris) or abs(x) < 5 and y > 27 and y < 34: continue
        k += 1
        if k > 120: break
        z = sol_colline(x, y) if y < 26 else min(sol_colline(x, y), 8.7 + max(0, y - 34) * (.5 + .16 * math.sin(x * .2 + 1)) - .0016 * max(0, abs(x) - 14) ** 2); r = rnd.uniform(.7, 1.15)
        if k % 2: cerisier(B, x, y, z, r * 1.15)
        else: B.feuilles(x, y, z + r * .6, r, rnd.choice((('#5f8a4a', '#79a45a', '#4a7040'), ('#7da05a', '#98b96e', '#648a4a'), ('#4f7a56', '#669468', '#3f6448'))), 190, .15)
    temple(B, 0, 30.6, 8.75); pagode(B, 6.9, 31.6, 8.7, .92)
# ---------------------------------------------------------------- la rue et le quai
def poteau(B, x, y, h=6.6, transfo=False):
    """le poteau électrique, ses traverses et ses isolateurs"""
    B.tube('pierre', [(x, y, -.05), (x, y, h)], .13, '#9a968e', 12, .09); [B.box('peinture', x, y - .135, .5 + k * .16, .2, .012, .16, ('#f4c21f', '#2a2628')[k % 2], 0) for k in range(5)]
    for z in (h - .35, h - 1.0): B.box('metal', x, y, z, 1.5, .08, .08, '#6b7075', .01); [B.tour('peinture', x + q, y, z + .08, [(.035, 0), (.05, .04), (.03, .07), (.045, .11), (.01, .15)], '#f4f1ea', 8) for q in (-.65, -.3, .3, .65)]
    if transfo: B.tour('metal', x + .34, y - .02, h - 2.0, [(.2, 0), (.22, .04), (.22, .62), (.12, .7)], '#aab2b4', 16)
    B.obstacle(x, y, .3)
def cables(B, p, q, creux=.45):
    for d, z in ((-.65, -.2), (-.3, -.2), (.3, -.2), (.65, -.2), (-.3, -.85), (.65, -.85)): B.tube('mat', [(p[0] + (q[0] - p[0]) * t + d, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + z - creux * 4 * t * (1 - t) * (1 + .1 * d)) for t in np.linspace(0, 1, 15)], .011, '#2b2a2e', 3)
def distributeur(B, x, y, rot, c=ROUGE):
    """le distributeur de boissons, allumé jour et nuit"""
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); B.box('peinture', 0, 0, .06, 1.0, .72, 1.84, c, .035); B.box('metal', 0, 0, 0, .94, .66, .07, '#3a3d42', .01); B.box('lueur', 0, -.345, .98, .86, .02, .8, '#fdf6e4', 0)
    for r in range(3):
        B.box('peinture', 0, -.36, .98 + r * .27, .88, .05, .03, '#e9e6de', .004)
        for k in range(7): B.tour('peinture', -.36 + k * .12, -.372, 1.015 + r * .27, [(.036, 0), (.038, .13), (.02, .16), (.02, .185)], (('#2f8f5a', '#d23a2a', '#f4c21f', '#3b78c9', '#fbf6ea', '#8a4a2a', '#e8842a')[(k * 2 + r) % 7]), 9)
    B.box('mat', 0, -.362, .2, .6, .02, .2, '#2a2628', .01); B.box('metal', .33, -.365, .62, .16, .02, .26, '#d9dcd8', .008); B.box('peinture', -.12, -.362, .56, .5, .012, .3, '#fbf6ea', .004); B.texte('peinture', 'つめたい', ROND, -.12, -.37, .71, .12, '#3b78c9', .44, .006, 1); B.lampe(0, -.75, 1.35, 18, '#fff2d6', .2); [B.obstacle(q, 0, .5) for q in (-.25, .25)]; B.tire()
def boite_postale(B, x, y): B.tour('peinture', x, y, 0, [(.24, 0), (.25, .04), (.2, .1), (.2, .16), (.225, .2), (.225, 1.08), (.25, 1.12), (.25, 1.18), (.2, 1.28), (.08, 1.36), (.02, 1.38)], '#d23a2a', 24, rond=0); B.box('mat', x, y - .222, .98, .24, .02, .04, '#241c1c', .004); B.box('peinture', x, y - .226, .6, .22, .012, .24, '#fbf6ea', .004); B.obstacle(x, y, .4)
def miroir(B, x, y):
    B.tube('peinture', [(x, y, 0), (x, y, 2.75)], .045, '#e8842a', 10); B.pousse(Matrix.Translation((x, y - .1, 2.6)) @ Matrix.Rotation(math.pi / 2 - .18, 4, 'X')); B.tour('peinture', 0, 0, 0, [(.42, 0), (.43, .04), (.4, .06)], '#e8842a', 28); B.tour('vitre', 0, 0, .058, [(.385, 0), (.25, .03), (0, .045)], '#9fc4d4', 28, fonds=False); B.tire(); B.obstacle(x, y, .25)
def parapluies(B, x, y):
    """le panier de parapluies « Servez-vous »"""
    B.box('bois', x, y, 0, .8, .46, .05, '#8a5a38', .01); [B.box('bois', x + u * .37, y + v * .2, 0, .05, .05, .62, '#8a5a38', .006) for u in (-1, 1) for v in (-1, 1)]; [B.box('bois', x, y + v * .2, z, .78, .035, .06, '#a5703f', .006) for v in (-1, 1) for z in (.28, .56)]; [B.box('bois', x + u * .37, y, z, .035, .42, .06, '#a5703f', .006) for u in (-1, 1) for z in (.28, .56)]
    for k, c in enumerate(('#3b78c9', '#f4c21f', '#fbf6ea', '#2f8f7a')): X, Y = x - .24 + k * .16, y + .06 * (-1) ** k; B.tour('tissu', X, Y, .05, [(.012, 0), (.045, .12), (.05, .55), (.015, .62)], c, 10); B.tube('bois', [(X, Y, .62), (X, Y, .8), (X + .05, Y - .02, .86), (X + .09, Y - .03, .81)], .012, '#6a4530', 6, doux=1)
    B.box('bois', x, y - .24, .66, .74, .03, .3, '#fbf1d8', .008); B.box('bois', x - .3, y - .22, .5, .03, .03, .3, '#8a5a38', 0); B.box('bois', x + .3, y - .22, .5, .03, .03, .3, '#8a5a38', 0); B.texte('mat', 'どうぞ', PIN, x, y - .258, .81, .22, '#b5322c', .64, .008, 1); B.obstacle(x, y, .55)
def bateau(B, x, y, rot, c='#fbf6ea', c2='#2f6fa8', nom='みなと丸'):
    """le petit bateau de pêche blanc, avec sa cabine et sa perche à lampes"""
    B.pousse(Matrix.Translation((x, y, EAU)) @ Matrix.Rotation(rot, 4, 'Z')); L = 2.9; n = 15; V, F, C = [], [], []
    for i in range(n):
        u = -1 + 2 * i / (n - 1); l = .95 * (1 - max(0, u) ** 3) * (1 - .12 * max(0, -u)) + .02; h = .55 + .4 * max(0, u) ** 2; V += [(u * L, 0, -.25), (u * L, -l * .75, -.05), (u * L, -l, h), (u * L, -l + .08 * (l > .1), h), (u * L, -l * .8, .22), (u * L, l * .8, .22), (u * L, l - .08 * (l > .1), h), (u * L, l, h), (u * L, l * .75, -.05)]; C += [c2, c2, c, c, '#c9d6d8', '#c9d6d8', c, c, c2]
    for i in range(n - 1): F += [[i * 9 + k, i * 9 + (k + 1) % 9, (i + 1) * 9 + (k + 1) % 9, (i + 1) * 9 + k][::-1] for k in range(9)]
    F.append(list(range(9))); B.add('peinture', V, F, np.array([lin(q) for q in C])); B.box('peinture', -.7, 0, .2, 1.3, 1.15, 1.3, c, .05, 2); B.box('peinture', -.7, 0, 1.5, 1.6, 1.4, .09, c2, .03); [B.box('vitre', -.7 + q * .33, s * .585, .9, .5, .02, .42, '#2d4048', 0) for q in (-1, 1) for s in (-1, 1)]; B.box('vitre', -.04, 0, .9, .02, .9, .42, '#2d4048', 0)
    B.tube('metal', [(-.7, 0, 1.55), (-.7, 0, 2.7)], .03, '#d9dcd8', 8); B.tube('mat', [(-.7, 0, 2.6), (2.4, 0, 1.15)], .008, NOIR, 4); [B.boule('lueur', -.7 + 3.1 * t, 0, 2.55 - 1.45 * t, .07, '#fff0c0', n=1) for t in (.2, .4, .6, .8)]; B.texte('peinture', nom, ROND, 1.25, -.82, .5, .22, c2, 1.1, .012, 1) if nom else None
    for k, q in enumerate(('#e8842a', '#e8842a', '#3b78c9')): B.boule('peinture', .5 + k * .42, -.3 + .2 * (k % 2), .36, .15, q)
    B.lampe(.6, 0, 1.9, 14, '#ffe2a0', .2); B.tire()
def quai(B):
    """le bord du quai, les bittes d'amarrage, la mer, deux bateaux"""
    x = -27.
    while x < 27: l = rnd.uniform(.9, 1.5); B.box('pierre', x + l / 2, MER - .2, -.9, l - .02, .55, .98, nuance('#bdb6a6', .08), .025); x += l
    for x in (-16.4, -10.6, 10.8, 16.2): B.tour('metal', x, MER + .15, .06, [(.15, 0), (.11, .06), (.1, .2), (.17, .26), (.17, .31), (.1, .36)], '#33383c', 16); B.obstacle(x, MER + .15, .3)
    X, Y = np.arange(-32, 32.1, .4), np.arange(MER - 9.6, MER - .1, .3); gx, gy = np.meshgrid(X, Y); r = np.random.default_rng(3); on = (np.sin(gx * 1.1 + gy * 3.1) + np.sin(gx * .6 - gy * 4.3) + r.normal(size=gx.shape) * .5) / 3; c = np.array(lin('#3f8fa6'))[None, None] * (1 + .22 * on[..., None]); k = gx.shape[1]
    B.add('vitre', np.stack([gx, gy, np.full(gx.shape, EAU)], -1).reshape(-1, 3), np.array([[j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i] for j in range(gx.shape[0] - 1) for i in range(k - 1)]), np.clip(c, 0, 1).reshape(-1, 3))
    bateau(B, -15.4, MER - 1.75, .06); bateau(B, 15.6, MER - 1.8, math.pi - .05, '#fbf6ea', '#c8372d', None)
    for x, c in ((-9.2, '#3b78c9'), (9.4, '#f4c21f')):   # caisses et bouées
        for k in range(3): B.box('peinture', x + (k % 2) * .62, MER + .7, .05 + .3 * (k // 2), .56, .4, .28, nuance(c, .08), .02)
        B.obstacle(x + .3, MER + .7, .6)
def table_basse(B, x, y):
    B.box('bois', x, y, .62, 1.1, .75, .05, '#b98a58', .015); [B.box('bois', x + u * .47, y + v * .3, 0, .06, .06, .62, '#7a4c30', .01) for u in (-1, 1) for v in (-1, 1)]; bol(B, x - .28, y - .05, .67, '#fbf8f1', .1, '#e8b25a'); bol(B, x + .28, y + .08, .67, '#2f4f86', .1, '#e8b25a'); [B.tour('peinture', x + q, y + .22, .67, [(.03, 0), (.035, .1), (.015, .15)], c, 10) for q, c in ((-.05, '#8a3a26'), (.06, '#d9a441'))]; [tabouret(B, x + u, y + v) for u, v in ((-.9, 0), (.9, .05), (0, -.75))]; B.obstacle(x, y, .8)
def dalles(B, x0, x1, y0, y1):
    """dalles de granit doré, en rangs de largeurs inégales"""
    y = y0
    while y < y1:
        p = rnd.choice((.42, .5, .58)); x = x0 - rnd.uniform(0, .8)
        while x < x1: l = rnd.uniform(.85, 1.6); B.box('pave', x + l / 2, y + p / 2, -.12 + rnd.uniform(-.008, .008), l - .025, p - .025, .13, nuance(rnd.choice(('#c9bba2', '#d6c9b0', '#bbae98', '#ddd2bd')), .09), .025); x += l
        y += p
def bitume(B):
    """la rue : grandes dalles claires, une ligne blanche devant le passage à niveau"""
    B.box('mat', 0, 1.3, -.42, 64, 19.2, .2, '#575350', 0); dalles(B, -27, 27, MER + .1, 7.95)
    for k in range(9): B.box('mat', -2.0 + k * .5, 7.55, .012, .34, .16, .012, '#fbf6ea', 0)
    for x in (-2.6, 2.6): B.box('pierre', x, 7.1, -.02, .22, 1.3, .16, '#c9c2b2', .02)
def lampadaire(B, x, y, h=3.0):
    """le lampadaire de bois à toit de tuiles, avec sa lanterne blanche"""
    B.box('pierre', x, y, 0, .32, .32, .2, GRES, .03); B.box('bois', x, y, .18, .13, .13, h - .3, BRUN, .01); B.box('bois', x, y, h - .5, .8, .08, .08, BRUN, .01); B.prisme('mat', [(x - .55, h - .28), (x + .55, h - .28), (x, h + .04)], y - .34, y + .34, FAITE); B.box('bois', x, y, h - .34, .9, .5, .06, BRUN, .006)
    for s in (-1, 1): chochin(B, x + s * .32, y - .02, h - .92, .15, .42, '#fff0cc' if s < 0 else ROUGE, None, fil=.2)
    B.lampe(x, y - .15, h - 1.2, 110, '#ffb26a', .25); B.obstacle(x, y, .3)
def construire(B):
    B.fumees = []
    def e(P, k, u0, u1): (ax, ay), (bx, by) = P[k], P[k + 1]; f = lambda u: (ax + (bx - ax) * u, ay + (by - ay) * u); return f(u0), f(u1)
    maison(B, *e(G, 0, 0, .5), 1, dict(nom='もり書店', etal='livres', rep='livres', rideau='#3f6b4a', mot='本'), 'bois', '#6b4a36', linge=True)
    maison(B, *e(G, 0, .5, 1), 1, dict(nom='ひなた商店', etal='epicerie', rep='epicerie', bois='#8a6a48', fond='#2f8f7a', rideau='#e8a02c', police=ROND), 'crepi', '#f3e2bc')
    maison(B, *e(G, 1, 0, .45), 2, dict(nom='どうぶつ病院', etal='pharmacie', rep='pharmacie', bois='#5f8a80', fond='#fbf6ea', encre='#2f8f7a', rideau='#fbf6ea', police=ROND), 'beton', '#e6ece4', vert=('ねこ・いぬ', '#2f8f7a', '#fbf6ea'))
    maison(B, *e(G, 1, .45, 1), 1, dict(nom='みなとや旅館', etal='the', rep='the', rideau=INDIGO, mot='みなと'), 'crepi', CREME, balcon=True)
    maison(B, *e(D, 0, 0, .52), 1, dict(nom='ラーメン', etal='nouilles', rep='nouilles', cote=-1, bois='#8a3a26', fond='#c8372d', rideau=ROUGE, mot='らー麺'), 'bois', '#7a4a34', vert=('ラーメン', '#c8372d', '#fff3cf'), lampions=3)
    maison(B, *e(D, 0, .52, 1), 2, dict(nom='ねこの店', etal='chats', rep='chats', cote=-1, bois='#a5784a', fond='#fbf1d8', encre='#8a4a2a', rideau='#e58a9a', mot='ねこ'), 'crepi', '#f7ead6')
    maison(B, *e(D, 1, 0, .48), 1, dict(nom='交番', etal='poste', rep='poste', cote=-1, bois='#5a6a78', fond='#24407a', rideau='#24407a', police=ROND), 'crepi', '#eceae0')
    maison(B, *e(D, 1, .48, 1), 1, dict(nom='花や', etal='fleurs', rep='fleurs', cote=-1, bois='#5f7a4a', fond='#f7dce0', encre='#b8405a', rideau='#7fae6a', mot='花'), 'bois', '#9a6a48', linge=True)
    trottoir(B, G, 1.6, '#c4bba8', '#a39b8a', .1); trottoir(B, D, 1.6, '#c4bba8', '#a39b8a', .1); bitume(B)
    voie(B); train(B, -3.0); barriere(B, -2.95, 7.75, -1); barriere(B, 2.95, 7.75, 1); colline(B); murailles(B); escalier(B, 0, 4.0, PIED - .05, 27, .56, .32, '#bfb8a8', '#5a4a40', True, 1.0); torii(B, 0, PIED - .6, 0, 1.12); hauteurs(B)
    for k in range(9): galet_chat(B, (-1) ** k * 1.62, PIED + .9 + k * 1.5, .571 * (1.0 + k * 1.5) + .52, .17, k)
    ro = ('#f6b0c2', '#fbd0da', '#ec8fa8', '#fde6ea'); arbre(B, -15.2, .6, 4.5, 1.7, ro, '#4f4038', n=1700, port='nuage', grille=False); arbre(B, 15.3, -.3, 4.7, 1.8, ro, '#4f4038', n=1700, port='nuage', grille=False)
    for x, y in ((-15.2, .6), (15.3, -.3)): B.tour('pierre', x, y, 0, [(.95, 0), (.95, .16), (.8, .17), (.8, .1)], GRES, 24, False); [galet_chat(B, x + 1.15 * math.cos(a), y + 1.0 * math.sin(a), 0, .15, q) for q, a in enumerate((-2.2, -1.2, -.4))]
    P = [(-20.4, 1.0), (-11.6, 5.05), (-6.3, 6.6), (6.6, 6.6), (11.9, 4.95), (20.6, .8)]; [poteau(B, x, y, 6.7, k % 2 == 1) for k, (x, y) in enumerate(P)]; [cables(B, (*p, 6.7), (*q, 6.7)) for p, q in zip(P, P[1:])]
    for x, y in ((-9.0, 3.2), (-4.6, 5.9), (4.6, 5.9), (9.0, 3.0), (17.0, 3.0), (-17.2, 2.4)): lampadaire(B, x, y)
    parapluies(B, 3.6, 6.3); distributeur(B, -12.9, 4.35, .2); distributeur(B, -13.95, 4.05, .3, '#3b78c9'); boite_postale(B, 18.6, 2.1); miroir(B, 5.6, 6.9); table_basse(B, 8.0, 4.4)
    etal(B, -18.4, -4.4, .5, '#2f8f5a', '#fbf5e6', paniers='yaoya'); etal(B, 18.4, -4.6, -.5, '#e8a02c', '#fbf0d8', paniers='kudamono'); banc(B, -12.0, .7, 0, '#7a4c30', '#2b211e'); banc(B, 12.6, .3, 0, '#7a4c30', '#2b211e'); velo(B, -19.4, .9, 0, .7, '#2f8f7a')
    for x, y, r in ((-6.9, 6.3, .28), (-16.6, 3.2, .28), (15.9, 4.2, .28), (-21.6, -1.0, .26), (10.7, 5.4, .24), (21.4, -.3, .3), (20.7, .1, .24)): pot(B, x, y, r, .46, rnd.choice((('#f3c23c', '#ffffff'), ('#e0587a', '#ffd0da'), ('#5f8fd0', '#b8cff0'))), rnd.choice(('#3f6a8a', '#8a5a38', '#e9e2d0')))
    quai(B); B.lampe(0, -9.5, 3.5, 60, '#ffd9a0', .6)
INFOS = dict(cle='onomichi', jour=dict(az=-140, el=40, force=4.6, sol='#fff0d2', ciel=('#8fc8e4', '#f8ead6'), amb='#c4d8e6', brume='#e4eef0'), soir=dict(ciel=('#2c3a74', '#f0907a'), brume='#80739a'), marche=[[-19, 18.5], [-7.6, 6.4]])
