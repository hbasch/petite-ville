"""Les meubles et les plantes : tous construits et cuits ensemble sous un ciel blanc, chacun dans sa case ; le jeu les pose où le joueur veut.
Un gris pur sur du tissu ou de la peinture est « à teindre » : c'est la couleur que le joueur choisit."""
from kit import *; import kit; from mobilier import paysage_paris, ciel
G = lambda v: (v, v, v); TEINT, TEINT2 = G(.62), G(.40); BOIS, CLAIR, OR = '#8a5a38', '#c08a58', '#c9973f'; VERTS = ('#4f7d3a', '#6a9a48', '#86b35a', '#3f6b33')
def pieds(B, w, d, h, e=.07, c=BOIS, mat='bois'): [B.box(mat, sx * (w / 2 - e / 2), sy * (d / 2 - e / 2), 0, e, e, h, c, .012) for sx in (-1, 1) for sy in (-1, 1)]
def coussin(B, x, y, z, w, d, h, c=TEINT, mat='tissu'): B.box(mat, x, y, z, w, d, h, c, min(h * .48, .09), 2)
def livres(B, x0, x1, y, z, h, d=.24):
    x = x0; cs = ('#b5322c', '#2f6f86', '#e3a72f', '#5f7f52', '#8c3f5f', '#f0e2c4', '#33508c', '#d9743a')
    while x < x1 - .04:
        e = rnd.uniform(.035, .07); q = h * rnd.uniform(.68, .95); c = nuance(rnd.choice(cs), .08); B.box('mat', x + e / 2, y, z, e - .004, d, q, c, .006); B.box('metal', x + e / 2, y - d / 2 - .001, z + q * .7, e - .006, .004, .02, OR, 0); x += e
        if rnd.random() < .08: x += .09
def lit(B):
    for y, h in ((.93, 1.02), (-.93, .5)):   # tête et pied à barreaux
        for q in (-.52, .52): B.tour('bois', q, y, 0, [(.032, 0), (.042, .05), (.042, h - .1), (.034, h - .08), (.046, h - .05), (.034, h - .02), (.03, h)], BOIS, 12); B.boule('bois', q, y, h + .035, .052, CLAIR)
        B.box('bois', 0, y, .2, 1.0, .045, .1, BOIS, .012); t = np.linspace(-1, 1, 13); B.prisme('bois', [(.5 * u, h - .2) for u in t] + [(.5 * u, h - .08 + .09 * (1 - u * u)) for u in t[::-1]], y - .025, y + .025, BOIS); [B.tour('bois', q, y, .29, [(.014, 0), (.022, (h - .48) * .5), (.014, h - .48)], CLAIR, 8, fonds=False) for q in np.linspace(-.4, .4, 7)]
    [B.box('bois', s * .52, 0, .2, .05, 1.82, .16, BOIS, .012) for s in (-1, 1)]; coussin(B, 0, 0, .3, 1.0, 1.76, .22, '#fbf6ea')
    for s in (-1, 1): coussin(B, s * .24, .64, .5, .46, .34, .15, '#fffaf0'); B.box('tissu', s * .24, .64, .565, .48, .36, .012, '#f3e2c4', .005)
    coussin(B, 0, -.22, .34, 1.1, 1.3, .235, TEINT); B.box('tissu', 0, .37, .5, 1.115, .2, .085, '#fbf3e4', .035, 2); B.box('tissu', 0, .275, .555, 1.118, .02, .032, TEINT2, .004)
    for i in range(5):   # la courtepointe, un carré après l'autre
        for j in range(6): B.box('tissu', -.41 + i * .205, -.77 + j * .19, .555, .2, .185, .034 + .006 * ((i * 3 + j) % 3), (TEINT2, '#fbf0d8', TEINT, '#f6dfae')[(i + 2 * j) % 4], .02)
def table(B): pieds(B, 1.36, .84, .66); B.box('bois', 0, 0, .56, 1.24, .72, .1, BOIS, .01); [B.box('bois', 0, -.36 + k * .18, .66, 1.48, .176, .06, nuance(CLAIR, .07), .012) for k in range(5)]
def chaise(B):
    pieds(B, .42, .42, .42, .05); B.box('bois', 0, 0, .4, .46, .46, .05, CLAIR, .015); coussin(B, 0, 0, .44, .4, .4, .07)
    [B.box('bois', s * .19, .2, .42, .05, .045, .55, BOIS, .012) for s in (-1, 1)]; [B.box('bois', 0, .2, z, .328, .035, h, CLAIR, .008) for z, h in ((.6, .07), (.76, .07), (.9, .1))]
def fauteuil(B):
    pieds(B, .74, .7, .14, .06); coussin(B, 0, 0, .12, .84, .8, .24, TEINT2); coussin(B, 0, -.05, .34, .58, .64, .18); coussin(B, 0, .32, .3, .8, .22, .74); [coussin(B, s * .37, -.02, .16, .19, .74, .46) for s in (-1, 1)]
    B.box('tissu', .02, .16, .5, .36, .13, .34, '#f6e3b4', .06, 2, R=Matrix.Rotation(-.25, 3, 'X')); [B.boule('metal', s * .37, -.395, .5, .018, OR, n=1) for s in (-1, 1)]
def tabouret(B): [B.tube('bois', [(a * .16, b * .16, 0), (a * .09, b * .09, .42)], .024, BOIS, 8) for a in (-1, 1) for b in (-1, 1)]; B.tour('peinture', 0, 0, .41, [(.2, 0), (.21, .03), (.2, .06), (0, .062)], TEINT, 22)
def lampe(B):
    B.tour('metal', 0, 0, 0, [(.17, 0), (.17, .02), (.04, .05), (.02, .1)], OR, 20); B.tube('metal', [(0, 0, .08), (0, 0, 1.3)], .016, OR, 8); B.tour('tissu', 0, 0, 1.18, [(.25, 0), (.15, .34)], TEINT, 24); B.boule('lueur', 0, 0, 1.24, .06, '#ffd79a'); B.tour('lueur', 0, 0, 1.19, [(.2, 0), (.19, .004)], '#ffc277', 20)
def tapis(B):
    w, d = 1.95, 1.4; B.box('tissu', 0, 0, 0, w, d, .022, TEINT, .008); B.box('tissu', 0, 0, .004, w - .2, d - .2, .021, '#f6ead0', .004); B.box('tissu', 0, 0, .007, w - .28, d - .28, .02, TEINT2, .004)
    for i in range(5):
        for j in range(3): B.pousse(Matrix.Translation((-.64 + i * .32, -.36 + j * .36, .012)) @ Matrix.Rotation(math.pi / 4, 4, 'Z')); B.box('tissu', 0, 0, 0, .17, .17, .018, '#f6ead0' if (i + j) % 2 else TEINT, .003); B.tire()
    [B.box('tissu', s * (w / 2 + .03), -d / 2 + .04 + k * .066, .002, .07, .02, .008, '#fbf3e0', .002) for s in (-1, 1) for k in range(21)]
def bibliotheque(B):
    w, d, h = 1.4, .36, 1.62; [B.box('bois', s * (w / 2 - .03), 0, 0, .06, d, h, BOIS, .012) for s in (-1, 1)]; B.box('bois', 0, d / 2 - .015, .02, w - .06, .03, h - .04, melange(BOIS, '#3a2416', .3), 0); B.box('bois', 0, 0, h, w + .1, d + .06, .07, CLAIR, .02)
    for k in range(5): z = .06 + k * .37; B.box('bois', 0, 0, z, w - .1, d - .02, .035, CLAIR, .008)
    livres(B, -.62, .62, -.01, .1, .3); livres(B, -.62, .1, -.01, .47, .3); livres(B, -.2, .62, -.01, .84, .3); livres(B, -.62, .3, -.01, 1.21, .3); pot_peint(B, -.44, 0, .875, '#3f8f86', '#f3d9a0', 1.1); B.box('mat', .38, 0, .505, .3, .22, .12, '#e3a72f', .01); B.boule('mat', .45, 0, 1.36, .1, '#7fb0c8'); B.tour('metal', .45, 0, 1.245, [(.06, 0), (.02, .03)], OR, 12)
def coffre(B):
    B.box('bois', 0, 0, .03, .94, .46, .36, CLAIR, .02); n = 7; a = np.linspace(0, math.pi, n + 1); B.pousse(Matrix.Rotation(math.pi / 2, 4, 'Z')); B.prisme('peinture', [(.235 * math.cos(q), .4 + .17 * math.sin(q)) for q in a], -.475, .475, TEINT); B.tire()
    [B.box('metal', s * .36, 0, .02, .05, .475, .39, '#4a3b30', .006) for s in (-1, 1)]; B.box('metal', 0, -.24, .33, .12, .03, .13, OR, .01); [B.box('bois', s * .4, 0, 0, .1, .44, .05, BOIS, .01) for s in (-1, 1)]
def armoire(B):
    w, d, h = 1.3, .44, 1.78; B.box('peinture', 0, 0, .08, w, d, h - .08, TEINT, .02); B.box('peinture', 0, 0, h, w + .12, d + .08, .08, TEINT2, .03, 2); B.box('peinture', 0, 0, 0, w + .04, d + .02, .1, TEINT2, .015)
    for s in (-1, 1):
        B.box('peinture', s * .32, -d / 2 - .006, .16, .59, .03, h - .24, TEINT, .01); [B.box('peinture', s * .32, -d / 2 - .025, z, .44, .015, q, TEINT2, .008) for z, q in ((.28, .56), (.98, .62))]; B.boule('metal', s * .07, -d / 2 - .045, .92, .026, OR, n=1)
        for k in range(5): t = k * 1.2566; B.boule('mat', s * .32 + .045 * math.cos(t), -d / 2 - .036, 1.29 + .045 * math.sin(t), .024, '#fbf3e0', (1, .3, 1), 1)
        B.boule('mat', s * .32, -d / 2 - .038, 1.29, .022, '#f2c230', (1, .4, 1), 1)
MONSTERA = [(0, .02), (-.03, .2), (.08, .4), (.2, .46), (.24, .2), (.32, .47), (.42, .45), (.45, .18), (.53, .41), (.62, .36), (.65, .15), (.74, .27), (1, .0)]
def plante(B):
    B.tour('peinture', 0, 0, 0, [(.17, 0), (.215, .012), (.21, .025), (.13, .02)], TEINT2, 22, fonds=False); B.tour('peinture', 0, 0, .012, [(.13, 0), (.185, .28), (.21, .285), (.212, .35), (.18, .35), (.175, .3)], TEINT, 22); B.tour('mat', 0, 0, .315, [(.178, 0), (.1, .018), (0, .022)], '#5a3d2a', 18, fonds=False)
    for k in range(9):
        a = k * 2.4 + .5; h = 1.02 - .062 * k; r = .1 + .026 * k; q = (r * math.cos(a), r * math.sin(a), h - .02); B.tube('feuille', [(.03 * math.cos(a), .03 * math.sin(a), .32), (r * .5 * math.cos(a), r * .5 * math.sin(a), h * .72), q], [.013, .01, .007], '#5c8c45', 6, doux=2); B.feuille(q, (math.cos(a), math.sin(a), .34 - .05 * k), .36 - .008 * k, MONSTERA, nuance(('#3f7a3a', '#5a9a48', '#4a8a42')[k % 3], .08), .42)
    for a in (1.1, 4.0): B.tube('feuille', [(.02, 0, .32), (.06 * math.cos(a), .06 * math.sin(a), .62), (.05 * math.cos(a), .05 * math.sin(a), .8)], [.012, .012, .003], '#9fcf6a', 6, doux=2)
def sac(B):
    pli = lambda a: 1 + .03 * math.cos(9 * a); B.tour('tissu', 0, 0, 0, [(.17, 0), (.225, .04), (.232, .2), (.222, .34), (.17, .44), (.095, .495)], '#efe3c8', 36, rond=1); B.tour('tissu', 0, 0, .49, [(.095, 0), (.1, .03), (.15, .09), (.145, .12), (.06, .06)], ['#e3d3b0', '#e3d3b0', '#efe3c8', '#f7eeda', '#c9b68e'], 36, cote=lambda a: 1 + .12 * math.cos(9 * a), fonds=False); B.tore('tissu', 0, 0, .5, .1, .014, '#b5322c', 18, 6); [B.tube('tissu', [(0, -.11, .5), (s * .05, -.135, .46), (s * .07, -.17, .39)], .009, '#b5322c', 5, doux=2) for s in (-1, 1)]
    B.texte('mat', 'FLOUR', 'AbrilFatface-Regular.ttf', 0, 0, .245, .085, '#7a5a3c', .3, .008, autour=.2315); [B.tube('mat', [(.2345 * math.sin(t), -.2345 * math.cos(t), z) for t in np.linspace(-.7, .7, 9)], .004, '#b5322c', 4) for z in (.17, .32)]
def brosse(B):
    B.tour('peinture', 0, 0, 0, [(.05, 0), (.053, .006), (.06, .14), (.053, .14), (.05, .02)], TEINT, 24)
    for x, h, c in ((.02, .2, '#e2553f'), (-.02, .185, '#3f8f86')): B.tube('peinture', [(x, 0, .02), (x * 2.2, 0, h - .04), (x * 2.4, 0, h)], [.0075, .0075, .0055], c, 7, doux=1); B.box('peinture', x * 2.5, 0, h - .005, .018, .012, .06, c, .005); B.box('mat', x * 2.5, -.013, h, .015, .016, .048, '#ffffff', .003); B.box('mat', x * 2.5, -.0135, h + .016, .0155, .0165, .014, '#9fd0dc', .002)
def theiere_(B): B.pousse(Matrix.Scale(1.35, 4)); theiere(B, 0, .02, 0, TEINT); tasse(B, -.17, -.05, 0); tasse(B, .14, -.12, 0); B.tire()
def radio(B): B.box('bois', 0, 0, 0, .42, .2, .27, BOIS, .04, 2); B.box('tissu', -.07, -.102, .05, .22, .01, .17, TEINT, .004); [B.box('bois', -.15 + k * .053, -.108, .05, .012, .008, .17, CLAIR, 0) for k in range(4)]; B.box('lueur', .125, -.102, .15, .1, .008, .06, '#ffd08a', 0); [B.boule('metal', .125 + s * .035, -.105, .09, .022, OR, n=1) for s in (-1, 1)]; B.tube('metal', [(.15, .05, .26), (.24, .05, .52)], .005, '#d8dcde', 5)
def horloge(B): 
    P = Matrix.Rotation(math.pi / 2, 4, 'X'); B.pousse(Matrix.Translation((0, .0, .22)) @ P); B.tour('peinture', 0, 0, 0, [(.22, 0), (.22, .05), (.185, .06), (.185, .045)], TEINT, 28); B.tour('mat', 0, 0, .04, [(.184, 0), (.183, .009)], '#fdf8ea', 28); B.tire()
    [B.box('mat', .155 * math.sin(k * math.pi / 6), -.046, .22 + .155 * math.cos(k * math.pi / 6) - .012, .012 if k % 3 else .02, .006, .024, '#2a2233', 0) for k in range(12)]; B.tube('mat', [(0, -.05, .22), (.07, -.05, .29)], .008, '#2a2233', 5); B.tube('mat', [(0, -.053, .22), (-.03, -.053, .35)], .006, '#2a2233', 5); B.boule('metal', 0, -.055, .22, .015, OR, n=1)
def moulure(B, w, h):
    """cadre doré à deux gorges, coins ouvragés ; la toile va de x = ±(w / 2 - .06) et de z = .06 à h - .06, devant y = -.03"""
    def tour_(a, y):   # le profil fait le tour d'une pièce ; des points de part et d'autre des coins ouvragés, qui cachent l'onglet
        g, b, e = w / 2 - a, a, .06 - a; t = h - a; return [(x, y, z) for x, z in ((-g, b), (-g + e, b), (g - e, b), (g, b), (g, b + e), (g, t - e), (g, t), (g - e, t), (-g + e, t), (-g, t), (-g, t - e), (-g, b + e))]
    for c, prof in ((OR, ((0, -.002), (0, -.044), (.005, -.05), (.016, -.05), (.021, -.044))), (melange(OR, '#ffffff', .3), ((.021, -.044), (.023, -.055), (.029, -.062), (.035, -.055), (.037, -.044))), (melange(OR, '#3a2416', .2), ((.037, -.044), (.042, -.048), (.054, -.048), (.062, -.038), (.062, -.02)))):
        B.add('bois', [p for q in prof for p in tour_(*q)], [[k * 12 + i, k * 12 + (i + 1) % 12, k * 12 + 12 + (i + 1) % 12, k * 12 + 12 + i] for k in range(len(prof) - 1) for i in range(12)], c)
    [B.boule('bois', s * (w / 2 - .028), -.066, z, .03, melange(OR, '#ffffff', .2), (1, .45, 1), 1) for s in (-1, 1) for z in (.028, h - .028)]; B.box('mat', 0, -.018, .06, w - .12, .012, h - .12, '#f4ead6', 0)
def tableau_(B):
    """le château d'Édimbourg sur son rocher"""
    w, h = .84, .6; moulure(B, w, h); a = w / 2 - .064; plan = lambda P, c, k=2: B.prisme('mat', P, -.026 - .003 * k, -.024, c)
    ciel(B, a, ((.063, .3, '#f6dfb4'), (.3, .38, '#cfe0e2'), (.38, .47, '#a9cfe2'), (.47, h - .063, '#86b7d8')), -.027); plan([(-.25 + .042 * math.cos(t), .44 + .042 * math.sin(t)) for t in np.arange(14) * math.pi / 7], '#fff3cf'); [plan([(x + e * math.cos(t), z + e * .32 * math.sin(t)) for t in np.arange(12) * math.pi / 6], '#fdfaf2', k) for x, z, e, k in ((.23, .49, .07, 1), (.17, .475, .05, 2), (-.1, .505, .05, 1))]
    plan([(-a, .06), (a, .06), (a, .25), (.24, .22), (.2, .32), (.1, .35), (-.1, .35), (-.17, .3), (-.22, .2), (-a, .17)], '#8a7f76'); plan([(.02, .06), (a, .06), (a, .25), (.24, .22), (.2, .32), (.12, .345), (.07, .2)], '#6f655f', 3)
    for x, e, q, c in ((-.085, .07, .075, '#d8c29c'), (-.01, .09, .11, '#e6d2ac'), (.08, .1, .07, '#cdb48c'), (.15, .05, .055, '#d8c29c')): plan([(x - e / 2, .33), (x + e / 2, .33), (x + e / 2, .345 + q), (x - e / 2, .345 + q)], c, 4); [plan([(x - e / 2 + e * (j + .1) / 3, .345 + q), (x - e / 2 + e * (j + .6) / 3, .345 + q), (x - e / 2 + e * (j + .6) / 3, .36 + q), (x - e / 2 + e * (j + .1) / 3, .36 + q)], c, 4) for j in range(3)]
    plan([(-.012, .47), (-.008, .47), (-.008, .52), (-.012, .52)], '#5a4a3a', 3); plan([(-.008, .52), (-.008, .495), (.035, .507)], '#33508c', 3); [plan([(x - .006, .37), (x + .006, .37), (x + .006, .395), (x - .006, .395)], '#5a4a3a', 5) for x in (-.085, -.03, .01, .08)]
    plan([(-a, .06), (a, .06), (a, .15), (.15, .2), (-.05, .17), (-.2, .19), (-a, .15)], '#7fa35a', 4); plan([(-a, .06), (a, .06), (a, .1), (.05, .13), (-a, .11)], '#5f8a44', 5)
    for x, q, c in ((-.29, .07, '#e6d2ac'), (-.2, .05, '#d8b890'), (.2, .06, '#e6d2ac'), (.29, .08, '#d8b890')): plan([(x - .04, .07), (x + .04, .07), (x + .04, .07 + q), (x - .04, .07 + q)], c, 6); plan([(x - .05, .07 + q), (x + .05, .07 + q), (x, .125 + q)], '#5a6474', 7)
def miroir(B): P = Matrix.Rotation(math.pi / 2, 4, 'X'); B.pousse(Matrix.Translation((0, 0, .36)) @ Matrix.Diagonal((1, 1, 1.45, 1)) @ P); B.tour('peinture', 0, 0, 0, [(.25, 0), (.25, .04), (.205, .05), (.205, .035)], TEINT, 30); B.tour('vitre', 0, 0, .025, [(.207, 0), (.206, .012)], '#b9d2dc', 30); B.tire()
def marmite(B): B.tour('peinture', 0, 0, 0, [(.13, 0), (.17, .04), (.17, .17), (.18, .18), (.16, .18), (.15, .15)], TEINT, 22); B.tour('mat', 0, 0, .15, [(.155, 0), (.15, .008)], '#e08a3c', 18); [B.box('mat', .07 * math.cos(k * 1.9), .07 * math.sin(k * 1.9), .155, .04, .04, .015, '#ef6c2b' if k % 2 else '#7bab57', .006) for k in range(5)]; [B.tube('metal', [(s * .165, -.04, .13), (s * .215, -.04, .14), (s * .215, .04, .14), (s * .165, .04, .13)], .011, '#3a3d3f', 6) for s in (-1, 1)]; B.tube('bois', [(.05, .05, .14), (.17, .13, .34)], .012, CLAIR, 6)
def corbeille(B):
    """panier d'osier garni d'un torchon"""
    B.tour('bois', 0, 0, 0, [(.13, 0), (.15, .04), (.182, .12), (.17, .12), (.15, .09)], '#a87a40', 24, fonds=False); [B.tore('bois', 0, 0, z, .143 + z * .34, .013, c, 24, 5, cote=lambda t, k=k: 1 + .02 * math.cos(12 * t + k * math.pi)) for k, (z, c) in enumerate(((.014, '#c99a5c'), (.04, '#b98748'), (.066, '#d3a768'), (.092, '#b98748')))]; B.tore('bois', 0, 0, .125, .185, .017, '#d3a768', 24, 6)
    t = np.linspace(0, math.pi, 13); [B.tube('bois', [(.185 * math.cos(q), .011 * math.sin(7 * q + a), .13 + .25 * math.sin(q)) for q in t], .009, c, 5) for a, c in ((0, '#b98748'), (3.14, '#d3a768'))]; B.tour('tissu', 0, 0, .1, [(.17, .01), (.1, .035), (0, .04)], '#fbf0d8', 18, fonds=False)
def panier(B):
    corbeille(B)
    for k in range(5): x = -.1 + k * .05; h = .165 + .018 * (k % 2); B.tube('mat', [(x * .8, -.15, h), (x, -.05, h + .012), (x * 1.1, .06, h + .03)], [.012, .024, .021], '#f6f3e4', 9, doux=1, bouts=True); B.tube('mat', [(x * 1.1, .055, h + .029), (x * 1.2, .13, h + .055)], [.021, .023], '#b9d68a', 9); [B.feuille((x * 1.2, .125, h + .055), (x * 2 + q * .35, 1, .32 + .1 * abs(q)), .17, [(0, .1), (.3, .13), (.7, .1), (1, 0)], nuance(('#3f7a4a', '#5a9a58')[(k + q) % 2], .08), .4) for q in (-1, 0, 1)]; [B.tube('mat', [(x * .8, -.15, h), (x * .8 + q * .012, -.175, h - .008)], .0025, '#e9dfc0', 3) for q in (-1, 0, 1)]
def vase(B):
    B.tour('peinture', 0, 0, 0, [(.055, 0), (.06, .01), (.098, .09), (.05, .19), (.052, .215), (.068, .24), (.056, .24), (.045, .2)], TEINT, 24, rond=1); B.tour('peinture', 0, 0, .082, [(.099, 0), (.1005, .008), (.0985, .016)], TEINT2, 24, fonds=False)
    for k in range(9): a = k * 2.4; r = .13 * math.sqrt((k + .4) / 9); x, y, z = r * math.cos(a), r * math.sin(a), .43 - r * .75; B.tube('feuille', [(0, 0, .2), (x * .4, y * .4, .32), (x, y, z - .02)], .005, '#4f7d3a', 5, doux=1); B.rose(x, y, z, .056, ('#f6c52e', '#f6c52e', '#fbe08a')[k % 3], (x * 3, y * 3 - .12, .5))
    B.touffe(0, 0, .31, .1, VERTS, 40, .05)
# ---------- les plantes d'un bac (1,5 m x 0,6 m), en trois âges
RANGS = [(-.6 + .3 * i, y) for y in (-.17, .17) for i in range(5)]
def semis(B):
    for x, y in RANGS: 
        for s in (-1, 1): B.boule('feuille', x + s * .028, y, .055, .03, nuance('#8cc152', .1), (1, .6, .35), 1)
        B.tube('feuille', [(x, y, -.02), (x, y, .055)], .006, '#a7cf6c', 5)
def carotte(B, k):
    for x, y in RANGS:
        h = (.16, .3, .4)[k]; n = (4, 7, 9)[k]
        for i in range(n):
            a = i * 2.4 + x * 9; r = h * .5 * (.35 + .65 * i / n); P = [(x, y, 0), (x + r * .35 * math.cos(a), y + r * .35 * math.sin(a), h * .6), (x + r * math.cos(a), y + r * math.sin(a), h * (1 - .25 * i / n))]; B.tube('feuille', P, .006, '#6f9f45', 4)
            for t in (.45, .7, .95): q = [P[1][c] + (P[2][c] - P[1][c]) * t for c in range(3)]; B.feuilles(*q, .035 + .02 * k, ('#7bb04c', '#5f9440', '#93c25e'), 9, .032)
        if k == 2: B.tour('mat', x, y, -.05, [(.03, 0), (.05, .06), (.045, .095), (.012, .105)], nuance('#f07f2a', .07), 12)
def poireau(B, k):
    for x, y in RANGS:
        h = (.2, .36, .52)[k]; r = (.012, .022, .036)[k]; B.tour('mat', x, y, -.03, [(r, 0), (r, h * .42)], '#f3f2e0', 10)
        for i in range((3, 5, 6)[k]):
            s = 1 if i % 2 else -1; q = .3 + .7 * i / 6; a = x * 5 + (.2 if i % 3 else -.2); d = Vector((math.cos(a) * s, math.sin(a) * s, 0)); u = Vector((-math.sin(a), math.cos(a), 0)) * r * 1.25; b = Vector((x, y, h * (.3 + .06 * i))); P = [b, b + d * h * .13 * q + Vector((0, 0, h * .32)), b + d * h * .42 * q + Vector((0, 0, h * .5)), b + d * h * .72 * q + Vector((0, 0, h * .4))]
            V = []; [V.extend([tuple(p + u * e), tuple(p - u * e)]) for p, e in zip(P, (1, 1, .8, .1))]; B.add('feuille', V, [[2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2] for j in range(3)], nuance(('#4f8a5a', '#6aa56a', '#3f7a58')[i % 3], .08))
def rosier(B, k):
    for x, y in RANGS[::2]:
        h = (.18, .34, .46)[k]; B.tube('bois', [(x, y, -.02), (x + .02, y, h * .6)], .012, '#6a7a3a', 6); B.touffe(x, y, h * .7, h * .42, ('#3f7535', '#5c8c45', '#6a9a48', '#4f7d3a'), (30, 60, 80)[k], .06)
        if k: [B.rose(x + h * .42 * e * math.cos(q * 2.4 + x), y + h * .4 * e * math.sin(q * 2.4 + x), h * (.7 + .4 * u), (.032, .062)[k - 1], '#cfd36a' if k == 1 and q % 2 else '#f6c52e', (e * math.cos(q * 2.4 + x), e * math.sin(q * 2.4 + x) - .2, u + .25)) for q in range((0, 4, 7)[k]) for u in [.98 - .16 * q] for e in [math.sqrt(max(.02, 1 - u * u))]]
def tomate(B, k):
    for x, y in RANGS[::2]:
        h = (.2, .42, .62)[k]; B.tube('bois', [(x, y, -.02), (x, y, h + .06)], .009, CLAIR, 5) if k else None; B.tube('feuille', [(x, y, -.02), (x + .02, y, h * .9)], .009, '#6f9f45', 5); B.touffe(x, y, h * .62, h * .38, ('#4f7d3a', '#6a9a48', '#5c8c45'), (26, 60, 85)[k], .065, (1, 1, 1.05))
        if k: [B.boule('peinture', x + h * .4 * e * math.cos(a), y + h * .38 * e * math.sin(a), h * (.6 + .4 * u), (.026, .05)[k - 1] * (.85 + .1 * (q % 3)), nuance('#9fb84a' if k == 1 or q == 5 else '#d8402a', .07), (1, 1, .88), 1 if k == 1 else 2) for q in range((0, 4, 7)[k]) for u, a in [(.5 - .19 * q, q * 2.4 + x)] for e in [math.sqrt(1 - u * u)]]
def piment(B, k):
    for x, y in RANGS:
        h = (.16, .28, .38)[k]; B.tube('feuille', [(x, y, -.02), (x, y, h * .8)], .008, '#5c8c45', 5); B.touffe(x, y, h * .7, h * .38, ('#3f7a3a', '#5a9a48', '#4a8a42'), (18, 34, 46)[k], .052)
        if k: [B.tour('peinture', x + h * .37 * math.cos(q * 2.4 + y), y + h * .35 * math.sin(q * 2.4 + y), h * (.48 + .1 * (q % 3)) - .06, [(.002, 0), (.014, .05), (.017, .09), (.008, .1)], nuance('#7fae3a' if k == 1 or q % 3 == 1 else '#c8301f', .08), 7) for q in range((0, 3, 6)[k])]
def cempasuchil(B, k):
    for x, y in RANGS:
        h = (.15, .28, .4)[k]; B.tube('feuille', [(x, y, -.02), (x, y, h)], .008, '#5c8c45', 5); B.touffe(x, y, h * .45, h * .34, ('#4f8a3f', '#6aa54e'), (16, 30, 40)[k], .048)
        for q in range((0, 1, 3)[k]): u, v, z = x + .075 * (q > 0) * math.cos(q * 3 + x * 5), y + .075 * (q > 0) * math.sin(q * 3 + x * 5), h + .02 - .06 * (q > 0); r = (.035, .062)[k - 1]; B.rose(u, v, z, r * 1.15, ('#f28a1c', '#ffa42e')[q % 2], ((u - x) * 5, (v - y) * 5 - .1, 1), ((8, 1, 0), (7, .74, .3), (5, .46, .55)))
def radis(B, k):
    for x, y in RANGS:
        h = (.12, .22, .27)[k]
        for i in range((3, 5, 6)[k]):
            a = i * 2.4 + x * 7; d = Vector((math.cos(a), math.sin(a), 0)); u = Vector((-math.sin(a), math.cos(a), 0)) * h * .2; b = Vector((x, y, .02)); P = [b, b + d * h * .25 + Vector((0, 0, h * .55)), b + d * h * .55 + Vector((0, 0, h * .95)), b + d * h * .8 + Vector((0, 0, h * .85))]; V = []; [V.extend([tuple(p + u * e), tuple(p - u * e)]) for p, e in zip(P, (.15, .6, 1, .15))]; B.add('feuille', V, [[2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2] for j in range(3)], nuance(('#6aa54e', '#83bb5c', '#578f42')[i % 3], .08))
        if k == 2: B.boule('peinture', x, y, .018, .048, nuance('#d8325a', .06), (1, 1, .95), 1)
def haricot(B, k):
    for x in (-.5, 0, .5):
        h = (.2, .5, .74)[k]; m = [B.tube('bois', [(x + s * .13, q * .17, -.02), (x, 0, .8)], .009, CLAIR, 5) for s, q in ((-1, -1), (1, -1), (0, 1))] if k else None
        for s, q in ((-1, -1), (1, -1), (0, 1)):
            for j in range((2, 5, 8)[k]): t = (j + .5) / (2, 5, 8)[k] * h / .8; B.feuilles(x + s * .13 * (1 - t) + rnd.uniform(-.03, .03), q * .17 * (1 - t), t * .8, .07, ('#4f8a3f', '#6aa54e', '#3f7a3a'), 9, .055)
            if k == 2: [B.tube('mat', [(x + s * .13 * (1 - t) * 1.25, q * .17 * (1 - t) * 1.3, t * .8), (x + s * .13 * (1 - t) * 1.35 + .01, q * .17 * (1 - t) * 1.45, t * .8 - .13)], .009, nuance('#8fc04e', .08), 5) for t in (.3, .5, .7, .85)]
def vigne(B, k):
    h = (.22, .5, .66)[k]; [B.tube('bois', [(x, 0, -.02), (x, 0, .72)], .014, CLAIR, 6) for x in (-.66, 0, .66)] if k else None; [B.tube('metal', [(-.68, 0, z), (.68, 0, z)], .004, '#6b7075', 4) for z in (.4, .66)] if k else None
    for x in (-.4, .4):
        B.tube('bois', [(x, 0, -.03), (x + .03, .01, h * .5), (x - .01, 0, h * .85)], .02 if k else .01, '#6b4a33', 6)
        for j in range((4, 12, 20)[k]): t = j / (4, 12, 20)[k]; B.feuilles(x + (t - .5) * (.1, .55, .74)[k], rnd.uniform(-.05, .05), h * (.55 + .45 * rnd.random()), .08, ('#6a9a48', '#86b35c', '#578f42'), 7, .075)
        if k == 2: [B.boule('peinture', x - .24 + q * .16 + .022 * ((i * 7) % 3 - 1) * (1 - i / 16), -.06 + .02 * ((i * 5) % 3 - 1), .42 - i * .0105, .02, nuance('#5a2f6e', .1), n=1) for q in range(4) for i in range(13)]
# ---------- ce qui n'existe que dans une ville
def cobija(B):
    w, d = 1.9, 1.15; cs = ('#e0368f', '#f3c23c', '#1f8f8a', '#e9632f', '#f7efe0', '#8a5ac0', '#f3c23c', '#2f6fb0', '#e9632f'); n = 27
    for k in range(n): B.box('tissu', -w / 2 + (k + .5) * w / n, 0, 0, w / n + .002, d, .022 + .003 * math.sin(k), nuance(TEINT if k % 9 == 4 else cs[(k * 4) % 9], .05) if k % 9 != 4 else TEINT, .006)
    [B.box('tissu', s * (w / 2 + .035), -d / 2 + .03 + k * .06, .002, .08, .018, .008, '#fbf3e0', .002) for s in (-1, 1) for k in range(19)]
def catre(B):
    for s in (-1, 1): B.tube('bois', [(-.5, s * .85, 0), (.5, s * .85, .42)], .03, BOIS, 8); B.tube('bois', [(.5, s * .85, 0), (-.5, s * .85, .42)], .03, BOIS, 8); B.tube('bois', [(s * .5, -.95, .42), (s * .5, .95, .42)], .034, CLAIR, 8)
    B.box('tissu', 0, 0, .38, 1.0, 1.82, .035, '#f1e6cc', .012); coussin(B, 0, .64, .42, .72, .38, .15, '#ffffff'); coussin(B, 0, -.22, .4, 1.06, 1.26, .12, TEINT)
    for k in range(6): B.box('tissu', 0, -.76 + k * .21, .512, 1.0, .06, .012, ('#f3c23c', TEINT2, '#e0368f')[k % 3], .004)
def matelas(B):
    """coutil rayé posé par terre : les rayures sont dans la toile, pas posées dessus"""
    X = [-.52]; [X.extend([x - .024, x + .024]) for x in np.linspace(-.44, .44, 8)]; X += [.52]; n = 15; pr = lambda e: [(.96 - e, .004), (.96 - e, .05)] + [(math.copysign(abs(math.cos(t)) ** .22, math.cos(t)) * (.96 - e), .11 + math.sin(t) ** .55 * (.11 - e)) for t in np.linspace(0, math.pi, n - 4)] + [(e - .96, .05), (e - .96, .004)]   # ouvert dessous : un côté qui rentre sous le matelas cuirait tout noir
    for k, (a, b) in enumerate(zip(X, X[1:])): v = [(x, y, z) for x in (a, b) for y, z in pr(0)]; B.add('tissu', v, [[i, i + 1, n + i + 1, n + i][::-1] for i in range(n - 1)], '#7f9cc0' if k % 2 else '#f3ecdc', True)
    [B.add('tissu', [(x, y, z) for y, z in pr(0)], [list(range(n))[::s]], '#f3ecdc') for x, s in ((-.52, -1), (.52, 1))]
    coussin(B, .04, .68, .2, .7, .4, .15, '#fffaf0'); B.box('tissu', .04, .68, .265, .72, .42, .012, '#7f9cc0', .005); coussin(B, 0, -.24, .1, 1.12, 1.24, .17, TEINT); B.box('tissu', 0, .32, .225, 1.13, .18, .06, '#fbf3e4', .025, 2); [B.box('tissu', 0, -.72 + k * .3, .262, 1.0, .045, .014, TEINT2, .004) for k in range(3)]
def cle(B):
    B.box('bois', 0, -.015, 0, .34, .03, .44, CLAIR, .015); B.box('peinture', 0, -.032, .32, .24, .008, .08, TEINT, .003); B.texte('mat', 'LOGE', 'AbrilFatface-Regular.ttf', 0, -.038, .36, .055, '#fdf8ea', .2, .004); B.tube('metal', [(0, -.03, .27), (0, -.07, .27), (0, -.07, .29)], .007, OR, 6)
    t = np.linspace(0, 6.283, 13); B.tube('metal', [(.045 * math.sin(q), -.06, .22 + .045 * math.cos(q)) for q in t], .01, OR, 6); B.tube('metal', [(0, -.06, .175), (0, -.06, .05)], .01, OR, 6); [B.box('metal', .028, -.06, z, .045, .012, .02, OR, .002) for z in (.055, .09)]
def panier_de(B, quoi):
    corbeille(B); mx = quoi == 'mx'
    if mx:
        for i in range(9): a, r = i * 2.4, .13 * math.sqrt((i + .5) / 9); x, y, z = r * math.cos(a), r * math.sin(a), .165 + (.13 - r) * .3; B.boule('peinture', x, y, z, .045, nuance('#d8402a', .08), (1, 1, .86)); B.rose(x, y, z + .038, .018, '#5c8c45', rangs=((5, 1, 0),))
    else:
        for X, Y, n in ((-.05, -.03, 22), (.06, .02, 20)): [B.boule('peinture', X + (.075 - .0022 * i) * math.cos(i * 2.4) * math.sqrt((i + 1) / n), Y + .07 * math.sin(i * 2.4) * math.sqrt((i + 1) / n), .24 - .075 * ((i + .5) / n), .021, nuance('#5a2f6e', .12), n=1) for i in range(n)]; B.tube('bois', [(X, Y, .24), (X + .01, Y + .02, .285)], .005, '#6b4a33', 5)
        [B.feuille((x, y, .25), (d, -.3, .2), .11, [(0, .1), (.1, .4), (.35, .3), (.45, .48), (.65, .26), (1, 0)], '#6a9a48') for x, y, d in ((-.05, -.02, -1), (.07, .03, 1), (.0, .03, .2))]
def toile(B, quoi):
    w, h = .84, .6; moulure(B, w, h); a = w / 2 - .064
    if quoi == 'fr': B.pousse(Matrix.Translation((0, -.014, .06))); paysage_paris(B, w - .12, h - .12); B.tire(); return
    plan = lambda P, c, k=2: B.prisme('mat', P, -.026 - .003 * k, -.024, c); rond = lambda x, z, r, c, e=1, k=2: plan([(x + r * math.cos(t), z + r * e * math.sin(t)) for t in np.arange(16) * math.pi / 8], c, k)   # le volcan au couchant
    ciel(B, a, ((.063, .32, '#f9b56a'), (.32, .4, '#f6c98a'), (.4, .48, '#f3a6a0'), (.48, h - .063, '#b58ac0')), -.027); rond(-.2, .4, .062, '#fbe3a0', 1, 1); rond(-.2, .4, .047, '#e9632f')
    plan([(-.14, .2), (a, .2), (.24, .4), (.2, .455), (.1, .455), (.06, .4)], '#7a5fa8'); plan([(.15, .2), (a, .2), (.24, .4), (.2, .455), (.15, .455)], '#634b90', 3); plan([(.055, .39), (.09, .37), (.12, .39), (.15, .365), (.18, .39), (.21, .37), (.245, .39), (.2, .455), (.1, .455)], '#fdf6ec', 4); [rond(x, z, r, '#efe3ea', .7, k) for x, z, r, k in ((.15, .475, .028, 1), (.185, .497, .034, 2), (.225, .508, .026, 1))]
    plan([(-a, .06), (a, .06), (a, .21), (.1, .25), (-.12, .21), (-a, .24)], '#8fae4a', 4); plan([(-a, .06), (a, .06), (a, .13), (0, .18), (-a, .14)], '#5f8a3a', 5); [plan([(x - e, .06), (x + e, .06), (x + e, .06 + q), (x + e * .5, .072 + q), (x - e * .5, .072 + q), (x - e, .06 + q)], '#2f6b45', 6) for x, e, q in ((-.27, .024, .24), (-.12, .02, .16), (.28, .02, .17))]; [plan([(x, z), (x + s * .045, z), (x + s * .045, z + .06), (x + s * .028, z + .06), (x + s * .028, z + .02), (x, z + .02)], '#2f6b45', 6) for x, z, s in ((-.25, .16, 1), (-.29, .2, -1), (-.105, .13, 1), (.265, .15, -1))]; [rond(x, z, .014, '#e8428a', 1, 7) for x, z in ((-.27, .312), (-.12, .232), (.28, .24))]
def portemanteau(B):
    B.tour('bois', 0, 0, .1, [(.035, 0), (.03, .5), (.045, .55), (.03, .6), (.028, 1.5), (.05, 1.56), (.02, 1.62), (0, 1.63)], BOIS, 14); [B.tube('bois', [(0, 0, .16), (.16 * math.cos(q), .16 * math.sin(q), .1), (.24 * math.cos(q), .24 * math.sin(q), .02)], .022, BOIS, 8) for q in np.arange(4) * 1.571 + .78]
    for i, q in enumerate(np.arange(6) * 1.047): z = 1.5 if i % 2 else 1.3; B.tube('bois', [(0, 0, z), (.13 * math.cos(q), .13 * math.sin(q), z + .01), (.18 * math.cos(q), .18 * math.sin(q), z + .09)], .014, CLAIR, 7); B.boule('bois', .18 * math.cos(q), .18 * math.sin(q), z + .1, .024, CLAIR, n=1)
    B.tour('tissu', -.13, -.1, .62, [(.13, 0), (.125, .3), (.1, .62), (.045, .76), (0, .78)], TEINT, 18); [B.boule('metal', -.2 - k * .004, -.215 + k * .012, .78 + k * .15, .014, OR, n=1) for k in range(3)]; B.tube('tissu', [(-.24, -.1, 1.27), (-.29, -.13, 1.), (-.27, -.15, .8)], .045, TEINT, 10); B.tour('mat', .15, -.08, 1.42, [(.16, 0), (.165, .015), (.09, .02), (.085, .1), (.03, .12), (0, .12)], '#6a5a48', 20); B.tour('tissu', .15, -.08, 1.435, [(.096, 0), (.092, .03)], '#b5322c', 20)
def rosier_pot(B):
    B.tour('mat', 0, 0, 0, [(.18, 0), (.215, .012), (.21, .025), (.13, .02)], '#a85c38', 22, fonds=False); B.tour('mat', 0, 0, .012, [(.13, 0), (.185, .27), (.212, .275), (.215, .345), (.18, .345), (.175, .3)], ['#a85c38', '#c26f45', '#cd7d52', '#d58a60', '#c26f45', '#8f4d2e'], 22); B.tour('mat', 0, 0, .31, [(.178, 0), (0, .02)], '#5a3d2a', 16, fonds=False)
    for q in (0, 2.1, 4.2): B.tube('bois', [(.02 * math.cos(q), .02 * math.sin(q), .3), (.07 * math.cos(q), .07 * math.sin(q), .5), (.1 * math.cos(q), .1 * math.sin(q), .72)], [.013, .011, .008], '#6a7a3a', 6, doux=2)
    B.touffe(0, 0, .74, .26, ('#3f7535', '#5c8c45', '#6a9a48', '#4f7d3a'), 170, .07)
    for q in range(12): u = .96 - .125 * q; e = math.sqrt(max(.02, 1 - u * u)); a = q * 2.4; B.rose(.265 * e * math.cos(a), .265 * e * math.sin(a), .74 + .23 * u, .062, ('#f6c52e', '#f6c52e', '#f9d968')[q % 3], (e * math.cos(a), e * math.sin(a), u + .2))
def couchette(B):
    t = np.linspace(0, 2 * math.pi + .25, 28); [B.tube('bois', [(.31 * (1 + k * .035) * math.cos(q), .24 * (1 + k * .035) * math.sin(q), .04 + k * .045) for q in t], .03, nuance('#c99a5c', .08), 7) for k in range(5 - 1)]
    B.pousse(Matrix.Diagonal((1.25, .95, 1, 1))); B.tour('bois', 0, 0, .0, [(.24, 0), (.25, .05)], '#a87a40', 24); B.tour('tissu', 0, 0, .05, [(.235, 0), (.25, .05), (.22, .1), (.1, .085), (0, .08)], TEINT, 26); B.tire(); B.boule('mat', .15, -.1, .165, .035, '#e2553f'); B.tube('mat', [(-.16, -.06, .15), (-.06, -.11, .155)], .014, '#f6ead0', 6); [B.boule('mat', x, y, .152, .02, '#f6ead0', n=1) for x, y in ((-.17, -.045), (-.165, -.075), (-.05, -.1), (-.055, -.125))]
def echiquier(B):
    B.tour('bois', 0, 0, 0, [(.2, 0), (.2, .03), (.06, .08), (.035, .2), (.06, .35), (.04, .5), (.1, .6)], BOIS, 20); B.box('bois', 0, 0, .6, .66, .66, .05, BOIS, .015); c = .066
    for i in range(8):
        for j in range(8): B.box('bois', (i - 3.5) * c, (j - 3.5) * c, .65, c, c, .008, '#f0dcb4' if (i + j) % 2 else '#5a3826', 0)
    def pion(x, y, h, t, tete): r = .02 + h * .06; x, y = (x - 3.5) * c, (y - 3.5) * c; B.tour('bois', x, y, .658, [(r, 0), (r, .008), (r * .45, .02), (r * .4, h * .7), (r * .7, h * .78)], t, 10); B.boule('bois', x, y, .658 + h * .85, r * .62, t, (1, 1, tete), 1)
    for t, l in (('#fdf3dc', [(0, 0, .08, 1.3), (4, 0, .11, 1.8), (3, 1, .1, 1.5), (6, 0, .08, 1.3), (1, 1, .055, 1), (2, 2, .055, 1), (4, 3, .055, 1), (5, 1, .055, 1), (6, 1, .055, 1)]), ('#3a241a', [(0, 7, .08, 1.3), (4, 7, .11, 1.8), (5, 5, .1, 1.5), (7, 7, .08, 1.3), (1, 6, .055, 1), (3, 4, .055, 1), (4, 5, .055, 1), (6, 6, .055, 1), (7, 6, .055, 1)])): [pion(*q[:3], t, q[3]) for q in l]
def magnetophone(B):
    B.box('peinture', 0, 0, 0, .44, .32, .15, TEINT, .025, 2); B.box('metal', 0, .0, .148, .4, .28, .012, '#e8e2d2', .004); [B.box('mat', s * .222, 0, .05, .01, .3, .05, '#5a3826', 0) for s in (-1, 1)]
    for s in (-1, 1): B.tour('mat', s * .1, .05, .16, [(.085, 0), (.085, .012), (.03, .014), (.03, .02), (0, .021)], '#3a2a22', 24); B.tour('metal', s * .1, .05, .172, [(.045, 0), (.04, .008)], '#d8dcde', 18); [B.box('metal', s * .1 + .06 * math.cos(q), .05 + .06 * math.sin(q), .172, .018, .018, .004, '#f6ead0', 0) for q in np.arange(3) * 2.094]
    B.box('metal', 0, -.055, .158, .09, .045, .02, '#8a8f94', .004); [B.box('mat', -.12 + k * .06, -.115, .158, .045, .035, .018, '#d23a2e' if k == 0 else '#fdf6e6', .004) for k in range(5)]; B.box('tissu', 0, -.161, .03, .3, .006, .085, '#6a5a48', .002); B.tube('metal', [(-.19, .1, .1), (-.19, .17, .16), (.19, .17, .16), (.19, .1, .1)], .01, OR, 6)
def cadre(B):
    w, h = .46, .58; B.box('bois', 0, -.018, 0, w, .036, h, OR, .014); B.box('mat', 0, -.036, .035, w - .07, .012, h - .07, '#f6ecd6', 0); B.box('mat', 0, -.043, .075, w - .15, .008, h - .15, '#a9bfa4', 0)
    B.prisme('mat', [(-.14, .076), (.14, .076), (.125, .2), (.06, .245), (-.06, .245), (-.125, .2)], -.056, -.047, '#4f6b52'); B.prisme('mat', [(-.035, .245), (.035, .245), (0, .17)], -.06, -.055, '#fdf8ea'); B.boule('mat', 0, -.05, .32, .072, '#e8b792', (.95, .22, 1.1)); [B.boule('mat', s * .072, -.05, .32, .02, '#e8b792', (1, .3, 1), 1) for s in (-1, 1)]
    B.boule('mat', 0, -.057, .29, .058, '#f4f0e6', (1, .22, .8)); [B.boule('mat', s * .027, -.067, .335, .008, '#2a2233', (1, .4, 1), 1) for s in (-1, 1)]; B.boule('mat', 0, -.068, .315, .014, '#dd9f7c', (1, .5, 1), 1); B.box('mat', 0, -.062, .366, .2, .018, .016, '#5a4a3a', .004); B.prisme('mat', [(-.075, .376), (.075, .376), (.06, .44), (-.055, .45)], -.066, -.05, '#6a5a48'); B.box('mat', 0, -.068, .38, .152, .004, .018, '#b5322c', 0)
    B.boule('mat', .08, -.062, .14, .045, '#5c8c45', (1.1, .25, .9), 1); [B.boule('mat', .08 + x, -.07, .16 + z, .021, '#f6c52e', (1, .4, 1), 1) for x, z in ((-.035, .0), (.0, .025), (.035, .0), (-.015, -.02), (.02, -.018))]
# ---------- les cadeaux des chapitres 2 (Coyoacán, Montmartre) et 3 ----------
FACE = Matrix.Rotation(math.pi / 2, 4, 'X')   # un tour couché, face vers -y
def guitare(B):
    """guitare sur son pied : une seule caisse en huit, filet clair, sangle tissée"""
    [B.tube('bois', [(s * .13, .1, 0), (s * .1, .0, .16), (s * .1, -.12, .13)], .014, '#4a3428', 7, bouts=True) for s in (-1, 1)]; B.tube('bois', [(0, .17, 0), (0, .06, .5)], .014, '#4a3428', 7); B.pousse(Matrix.Translation((0, .0, .15)) @ Matrix.Rotation(-.16, 4, 'X'))
    q = lisse_([(.0, .0), (.11, .008), (.19, .075), (.205, .18), (.165, .29), (.122, .365), (.135, .44), (.152, .515), (.115, .59), (.045, .615), (0, .615)], 2); C = [(x, z) for x, z in q] + [(-x, z) for x, z in q[-2:0:-1]]; e = lambda k: [(x * k, .305 + (z - .305) * k) for x, z in C]
    B.prisme('bois', C, -.052, .045, BOIS); [B.tube('bois', [(x, y, z) for x, z in [*C, C[0]]], .007, '#f3e2bc', 5) for y in (-.052, .045)]; B.prisme('peinture', e(.985), -.058, -.05, TEINT); B.pousse(Matrix.Translation((0, -.058, .37)) @ FACE)
    for r, h, c in ((.066, .003, '#3a241a'), (.061, .005, '#f6ead0'), (.053, .007, '#b5322c'), (.046, .009, '#1f1410')): B.tour('mat', 0, 0, 0, [(r, 0), (r, h), (0, h)], c, 24, fonds=False)
    B.tire(); B.box('bois', 0, -.066, .13, .15, .016, .024, '#3a241a', .005); B.box('mat', 0, -.076, .137, .1, .006, .006, '#fdf6e6', 0); B.box('bois', 0, -.062, .43, .046, .03, .6, '#4a2f20', .006); B.prisme('bois', [(-.026, 1.02), (.026, 1.02), (.045, 1.06), (.04, 1.16), (.015, 1.18), (0, 1.165), (-.015, 1.18), (-.04, 1.16), (-.045, 1.06)], -.066, -.042, BOIS)
    [(B.tube('metal', [(s * .042, -.054, 1.07 + k * .034), (s * .066, -.054, 1.07 + k * .034)], .004, OR, 5), B.boule('mat', s * .07, -.054, 1.07 + k * .034, .011, '#fdf6e6', (1, .6, .8), 1)) for s in (-1, 1) for k in range(3)]; [B.box('metal', -.016 + k * .0064, -.081, .14, .0022, .002, .9, '#fdf6e6', 0) for k in range(6)]; [B.box('metal', 0, -.078, .56 + k * .062, .046, .003, .004, '#d8dcde', 0) for k in range(7)]; [B.boule('mat', 0, -.078, .59 + k * .124, .006, '#fdf6e6', (1, .4, 1), 1) for k in range(3)]
    P = [(.0, .045, .0), (.13, .075, .06), (.235, .07, .3), (.17, .06, .62), (.06, .0, .9), (.03, -.035, 1.03)]; [B.tube('tissu', [(x + d, y, z) for x, y, z in P], r, c, 6, doux=3, plat=(.22, (0, 1, 0))) for d, r, c in ((0, .026, '#d9447e'),)]; [B.boule('tissu', *p, .012, '#f3c23c', (1, .7, 1), 1) for p in ((.19, .068, .14), (.232, .06, .3), (.215, .058, .46), (.16, .05, .62), (.11, .025, .77))]; B.tire()
def molcajete(B):
    P = '#6a6568'; [B.tour('pierre', .1 * math.cos(q), .1 * math.sin(q), 0, [(.02, 0), (.035, .06), (.04, .09)], P, 10) for q in (1.57, 3.66, 5.76)]; B.tour('pierre', 0, 0, .06, [(.05, 0), (.13, .03), (.185, .1), (.19, .13), (.165, .13), (.14, .1), (0, .085)], P, 26)
    B.tour('mat', 0, 0, .155, [(.15, 0), (.08, .008), (0, .01)], '#6fa03c', 22); [B.box('mat', .1 * math.cos(k * 2.1) * (.5 + k % 3 * .25), .1 * math.sin(k * 2.1) * (.5 + k % 3 * .25), .162, .02, .02, .008, ('#e2553f', '#f6f0dc', '#3f7535')[k % 3], .003) for k in range(9)]; B.tube('pierre', [(.03, .0, .17), (.15, .05, .31)], .035, '#7a7478', 10, .024); B.boule('pierre', .152, .051, .315, .026, '#7a7478', n=1)
def photo(B, fond, gens):
    """une photo encadrée ; gens : (x, échelle, peau, cheveux, habit, ce qu'on ajoute)"""
    w, h = .46, .58; B.box('bois', 0, -.018, 0, w, .036, h, OR, .014); B.box('mat', 0, -.036, .035, w - .07, .012, h - .07, '#f6ecd6', 0); B.box('mat', 0, -.043, .075, w - .15, .008, h - .15, fond, 0)
    for x, e, peau, poil, habit, plus in gens:
        B.pousse(Matrix.Translation((x, -.047, .078)) @ Matrix.Diagonal((e, 1, e, 1))); B.prisme('mat', [(-.1, 0), (.1, 0), (.085, .13), (.04, .17), (-.04, .17), (-.085, .13)], -.012, 0, habit)
        if plus == 'chignon': B.boule('mat', 0, -.004, .32, .036, poil, (1, .2, .9)); [B.boule('mat', q * .034, -.018, .298 - abs(q) * .012, .014, '#f6a02e', (1, .4, 1), 1) for q in (-1, 0, 1)]
        B.boule('mat', 0, -.004, .245, .066, poil, (1.02, .16, 1.05)); B.boule('mat', 0, -.012, .23, .054, peau, (.95, .22, 1.08)); [B.boule('mat', s * .02, -.022, .236, .006, '#2a2233', (1, .4, 1), 1) for s in (-1, 1)]; B.box('mat', 0, -.0235, .205, .024, .003, .006, '#a8443a', 0)
        if plus == 'noeud': [B.prisme('mat', [(0, .165), (s * .04, .145), (s * .04, .185)][::s], -.022, -.014, '#c4423a') for s in (-1, 1)]; B.boule('mat', .02, -.016, .06, .058, '#c9803c', (1.1, .16, .9)); B.box('mat', -.05, -.024, .055, .11, .006, .016, '#5a3826', 0); B.boule('mat', .02, -.026, .062, .016, '#2a1a14', (1, .2, 1), 1)
        if plus == 'beret': B.boule('mat', -.012, -.014, .29, .062, '#c4423a', (1.1, .24, .42))
        if plus == 'lunettes': [B.boule('mat', s * .021, -.024, .236, .017, '#4a3a2e', (1, .12, 1), 1) for s in (-1, 1)]; [B.boule('mat', s * .021, -.027, .236, .012, '#dfeaf0', (1, .12, 1), 1) for s in (-1, 1)]
        B.tire()
def cadre_mx(B): photo(B, '#f3d9a8', [(-.066, 1.12, '#c98a62', '#2f211c', '#c4326a', 'chignon'), (.074, 1.12, '#dba27c', '#3a2a22', '#3f4f6b', 'noeud')])
def cadre_fr(B): photo(B, '#c4d4d8', [(-.088, .84, '#e8b792', '#e4dfd6', '#4f6b52', 'lunettes'), (.0, 1.02, '#7a4a32', '#241a16', '#c4326a', ''), (.09, .9, '#e2ac86', '#6a4a34', '#e0a02e', 'beret')])
def gramophone(B):
    B.tour('bois', 0, 0, 0, [(.2, 0), (.2, .03), (.05, .07), (.04, .3), (.07, .52), (.2, .56), (.2, .58), (0, .58)], BOIS, 22); B.box('bois', 0, 0, .58, .42, .42, .16, BOIS, .02); B.box('bois', 0, -.005, .6, .35, .425, .1, CLAIR, .008); B.box('metal', 0, 0, .74, .38, .38, .01, OR, .004)
    B.tour('mat', 0, -.02, .75, [(.165, 0), (.165, .012), (.05, .014)], '#2a2228', 30); B.tour('mat', 0, -.02, .763, [(.05, 0), (0, .002)], '#d23a2e', 20); [B.tour('mat', 0, -.02, .763, [(r, 0), (r - .006, .0015)], '#4a4048', 28) for r in (.08, .11, .14)]; B.tube('metal', [(.215, 0, .66), (.27, 0, .66), (.27, 0, .6)], .01, '#d8dcde', 6)
    B.tube('metal', [(.0, -.05, .775), (.09, .06, .79), (.12, .15, .82), (.06, .17, .98), (-.01, .1, 1.08)], .017, OR, 9, .024); B.pousse(Matrix.Translation((-.01, .1, 1.07)) @ Matrix.Rotation(.75, 4, 'X')); B.tour('metal', 0, 0, 0, [(.024, 0), (.04, .1), (.08, .22), (.15, .32), (.25, .38), (.262, .384), (.245, .372), (.14, .3), (.06, .2), (0, .1)], TEINT, 48, cote=lambda a: 1 + .045 * math.cos(8 * a)); B.tore('metal', 0, 0, .383, .262, .01, OR, 48, 5, cote=lambda a: 1 + .045 * math.cos(8 * a)); B.tour('metal', 0, 0, .045, [(.034, 0), (.04, .01), (.036, .02)], OR, 16, fonds=False); B.tire()
def chevalet(B):
    [B.tube('bois', [(s * .34, -.1, 0), (s * .05, .1, 1.62)], .02, CLAIR, 8) for s in (-1, 1)]; B.tube('bois', [(0, .42, 0), (0, .1, 1.55)], .02, CLAIR, 8); B.box('bois', 0, -.06, .56, .8, .09, .04, CLAIR, .008); B.box('bois', 0, .08, 1.42, .2, .05, .06, CLAIR, .008); B.pousse(Matrix.Translation((0, -.02, .6)) @ Matrix.Rotation(-.12, 4, 'X')); toile(B, 'fr'); B.tire()
    B.tour('mat', .3, -.08, .6, [(.0, 0), (.04, 0), (.045, .07), (.038, .07)], '#8fb0b8', 12); [B.tube('bois', [(.3, -.08, .62), (.3 + a, -.08 + b, .78)], .006, c, 5) for a, b, c in ((.03, .02, '#d23a2e'), (-.03, .01, '#3f74b8'), (.0, -.03, '#e0a02e'))]
def papel(B):
    n = 6; f = lambda x: .36 - .07 * (1 - (x / .82) ** 2); B.tube('mat', [(x, -.02, f(x)) for x in np.linspace(-.82, .82, 13)], .007, '#f6ead0', 5)
    for k in range(n):
        x = -.68 + k * .272; z = f(x); c = ('#e0438a', '#f6a02e', '#3f9a8f', '#7a4ab0', '#e2553f', '#4f8fd0')[k]; B.box('mat', x, -.024, z - .2, .235, .008, .2, c, 0); [B.box('mat', x - .088 + j * .0587, -.024, z - .235, .04, .008, .036, c, 0) for j in range(4)]
        for a, b in ((-.06, .06), (.06, .06), (0, .1), (-.06, .15), (.06, .15)): B.boule('mat', x + a, -.028, z - b, .019, '#fdf3dc', (1, .2, 1.2), 1)
def guirlande(B):
    f = lambda x: .3 - .12 * abs(math.sin(x * 3.9)); B.tube('mat', [(x, -.03, f(x)) for x in np.linspace(-.8, .8, 25)], .008, '#3a4a3a', 5)
    for k in range(9): x = -.72 + k * .18; z = f(x); B.tube('mat', [(x, -.03, z), (x, -.035, z - .035)], .012, '#3a4a3a', 6); B.boule('lueur', x, -.036, z - .065, .034, ('#ffd08a', '#ffb0a0', '#ffe6a8', '#b8e0c8')[k % 4], (1, 1, 1.2), 1)
def fanions(B):
    f = lambda x: .32 - .1 * (1 - (x / .82) ** 2); B.tube('mat', [(x, -.02, f(x)) for x in np.linspace(-.82, .82, 13)], .008, '#f6ead0', 5)
    for k in range(7):
        x = -.7 + k * .233; z = f(x); B.prisme('mat', [(x - .1, z), (x, z - .24), (x + .1, z)], -.028, -.02, ('#2f5f9a', '#f6ead0', '#c4423a', '#e0a02e')[k % 4]); B.prisme('mat', [(x - .05, z - .02), (x, z - .14), (x + .05, z - .02)], -.032, -.028, ('#f6ead0', '#c4423a', '#f6ead0', '#2f5f9a')[k % 4])
def ofrenda(B):
    for k, (h, y, c) in enumerate(((.42, -.0, '#e0438a'), (.74, .14, '#f6a02e'), (1.02, .27, '#7a4ab0'))): B.box('tissu', 0, y, 0, 1.3 - k * .12, .8 - k * .28, h, c, .012); B.box('mat', 0, y - (.8 - k * .28) / 2 - .006, h - .13, 1.3 - k * .12, .008, .12, '#fdf3dc', 0); [B.boule('mat', x, y - (.8 - k * .28) / 2 - .012, h - .075, .026, c, (1, .2, 1), 1) for x in np.linspace(-.52 + k * .05, .52 - k * .05, 8)]
    r = lambda x, y, z, q=.045: (B.boule('feuille', x, y, z, q, nuance('#f28a1e', .1), (1, 1, .8), 1), B.boule('feuille', x, y, z + q * .5, q * .6, nuance('#f6b03a', .08), (1, 1, .8), 1))
    t = np.linspace(0, math.pi, 27); [r(.58 * math.cos(q), .33, .98 + .62 * math.sin(q), .052) for q in t]; B.tube('feuille', [(.58 * math.cos(q), .345, .98 + .62 * math.sin(q)) for q in t], .03, '#4f7d3a', 6)
    B.pousse(Matrix.Translation((0, .3, 1.02)) @ Matrix.Diagonal((.78, 1, .78, 1))); cadre_mx(B); B.tire(); [r(x, .16, 1.05, .035) for x in (-.4, -.33, .33, .4)]
    for x, y, z, h in ((-.46, .0, .74, .12), (.46, .0, .74, .12), (-.52, -.3, .42, .15), (.52, -.3, .42, .15), (-.27, .0, .74, .08), (.27, .0, .74, .08)): B.tour('mat', x, y, z, [(.034, 0), (.034, h), (0, h)], '#fdf6e6', 12); B.boule('lueur', x, y, z + h + .024, .017, '#ffd08a', (1, 1, 1.7), 1)
    B.boule('mat', 0, -.02, .77, .1, '#c98a45', (1, 1, .5)); [B.tube('mat', [(.085 * math.cos(q), -.02 + .085 * math.sin(q), .78), (0, -.02, .825), (-.085 * math.cos(q), -.02 - .085 * math.sin(q), .78)], .015, '#d9a35c', 6) for q in (.8, 2.36)]; B.boule('mat', 0, -.02, .835, .022, '#d9a35c', n=1)
    B.tour('mat', -.2, -.24, .42, [(.1, 0), (.12, .02), (.03, .025), (0, .025)], '#fdf6e6', 22); B.boule('mat', -.2, -.24, .45, .075, '#4a2a1e', (1.1, 1, .5)); [B.boule('mat', -.2 + a, -.24 + b, .487, .007, '#f6ead0', n=1) for a, b in ((0, 0), (.03, .02), (-.03, .01), (.01, -.04), (-.02, -.03))]; B.tour('vitre', .06, -.26, .42, [(.032, 0), (.04, .12)], '#b9d2dc', 14); [r(x, y, .45, .04) for x, y in ((.22, -.3), (.3, -.24), (.26, -.18), (.35, -.31), (-.38, -.3), (-.34, -.2))]
def mer(B):
    """la mer en Bretagne, le tableau de Pemberton"""
    w, h = 1.28, .84; B.box('bois', 0, -.02, 0, w, .04, h, OR, .02); B.box('bois', 0, -.044, .05, w - .1, .012, h - .1, CLAIR, .006); a, b = w / 2 - .09, h - .09; B.box('mat', 0, -.05, .09, 2 * a, .006, b - .09, '#a9d3e6', 0)
    for k, (z, c) in enumerate(((.42, '#4f93b8'), (.34, '#3f7fa8'), (.25, '#2f6a94'))): n = 22; B.prisme('mat', [(-a, .09)] + [(x, z + .014 * math.sin(x * (15 + 4 * k) + k * 1.7)) for x in np.linspace(-a, a, n)][::1] + [(a, .09)], -.056 - .004 * k, -.052 - .004 * k, c)
    B.prisme('mat', [(a, .09), (a, .5), (a - .08, .54), (a - .17, .47), (a - .25, .38), (a - .33, .2), (a - .4, .09)], -.074, -.066, '#8a7a68'); B.prisme('mat', [(a, .5), (a, .56), (a - .09, .57), (a - .17, .5), (a - .08, .52)], -.078, -.07, '#7fa25a'); B.box('mat', a - .1, -.08, .55, .05, .008, .13, '#fdf8ea', 0); B.box('mat', a - .1, -.084, .61, .05, .006, .025, '#d23a2e', 0); B.prisme('mat', [(a - .13, .68), (a - .07, .68), (a - .1, .72)], -.084, -.076, '#d23a2e')
    B.prisme('mat', [(-.3, .36), (-.1, .36), (-.14, .31), (-.26, .31)], -.078, -.07, '#c4423a'); B.prisme('mat', [(-.2, .37), (-.2, .6), (-.08, .39)], -.078, -.07, '#fdf8ea'); B.prisme('mat', [(-.215, .37), (-.29, .39), (-.215, .55)], -.078, -.07, '#f6ead0'); [B.box('mat', x, -.077, z, e, .004, .008, '#dff0f4', 0) for x, z, e in ((-.45, .2, .14), (-.1, .17, .2), (.1, .27, .1), (-.35, .28, .08), (-.02, .13, .12))]; [B.boule('mat', x, -.054, z, r, '#fdfaf2', (2.1, .1, .8), 1) for x, z, r in ((-.4, .66, .04), (-.33, .67, .05), (.08, .62, .035), (.15, .63, .045))]
def tonneau(B):
    B.tour('bois', 0, 0, 0, [(.25, 0), (.29, .14), (.31, .36), (.31, .44), (.29, .66), (.25, .8), (.235, .8), (.235, .775), (0, .775)], BOIS, 24); [B.tour('metal', 0, 0, z, [(r, 0), (r + .012, .005), (r + .012, .045), (r, .05)], '#5a5f62', 24) for z, r in ((.06, .266), (.2, .299), (.54, .303), (.69, .272))]; [B.box('bois', .312 * math.cos(q), .312 * math.sin(q), .26, .004, .004, .26, '#3a241a', 0) for q in np.arange(12) * .5236]
    B.box('bois', 0, 0, .776, .44, .02, .008, CLAIR, 0); B.tour('bois', 0, 0, .784, [(.3, 0), (.31, .01), (.31, .03), (.3, .04), (0, .04)], CLAIR, 28); B.pousse(Matrix.Translation((0, -.3, .3)) @ FACE); B.tour('bois', 0, 0, 0, [(.03, 0), (.026, .06), (0, .06)], CLAIR, 12); B.tire(); B.boule('peinture', .1, -.312, .44, .02, '#5a2f6e', n=1); [B.boule('peinture', .1 + a, -.314, .44 - b, .019, nuance('#5a2f6e', .1), n=1) for a, b in ((-.03, .0), (.03, .0), (-.015, .028), (.017, .03), (0, .058))]; B.boule('feuille', .1, -.315, .475, .03, '#5c8c45', (1.3, .3, .8), 1)
def cornemuse(B):
    """poche de tartan en poire, trois bourdons reliés par un cordon, chalumeau"""
    v, r, j = '#2f5a42', '#b5322c', '#f0c75a'; prof = [(.0, 0), (.09, .03), (.14, .1), (.165, .2), (.15, .31), (.1, .42), (.05, .5), (.034, .54)]; R = lambda h: float(np.interp(h, [q[1] for q in prof], [q[0] for q in prof])); B.pousse(Matrix.Translation((-.27, 0, .165)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Diagonal((1, .85, 1, 1)))
    H = [0.]; [H.extend([h, h + 1e-3]) for h in (.05, .09, .125, .165, .2, .24, .275, .315, .35, .395, .43)]; H.append(.54); C = [q for c in (r, v, r, j, r, v, r, j, r, v, r, v) for q in (c, c)]; P = lisse_(prof, 4); R = lambda h: float(np.interp(h, [q[1] for q in P], [q[0] for q in P])); B.tour('tissu', 0, 0, 0, [(R(h), h) for h in H], C[:len(H)], 24, fonds=False)
    for a in np.arange(12) * math.pi / 6: B.tube('tissu', [((R(h) + .001) * math.cos(a), (R(h) + .001) * math.sin(a), h) for h in np.linspace(.03, .48, 11)], .0045, j if round(a * 6 / math.pi) % 3 == 0 else v, 4)
    B.tire(); no, iv = '#2a1d1a', '#f6ead0'; B.tube('bois', [(.25, 0, .165), (.31, -.03, .14)], [.036, .03], no, 10, bouts=True); B.tube('bois', [(.3, -.025, .145), (.37, -.09, .03)], [.013, .017], no, 10, bouts=True); B.boule('mat', .372, -.092, .026, .026, iv, (1, 1, .55)); [B.boule('mat', .3 + .07 * t, -.04 - .065 * t, .152 - .115 * t, .005, iv, n=1) for t in (.3, .45, .6, .75)]
    B.tube('bois', [(.1, -.03, .28), (.15, -.08, .37), (.22, -.12, .46)], [.017, .013, .009], no, 9, doux=2, bouts=True); B.boule('mat', .1, -.03, .285, .024, iv, (1, 1, .8)); B.boule('mat', .22, -.12, .463, .013, iv)
    D = [(Vector((x, .03, .28)), Vector((x + dx, .16, .28 + h))) for x, dx, h in ((-.12, -.13, .52), (-.05, -.05, .4), (.02, .02, .38))]
    for a, b in D: B.tube('bois', [a, a.lerp(b, .45), a.lerp(b, .46), b], [.013, .013, .018, .018], no, 9, bouts=True); [B.pousse(Matrix.Translation(a.lerp(b, t)) @ (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4()) or B.tour('mat', 0, 0, -.014, [(q * .75, 0), (q, .006), (q, .022), (q * .75, .028)], iv, 12) or B.tire() for t, q in ((.08, .027), (.45, .026), (1, .03))]
    z = lambda k, t: D[k][0].lerp(D[k][1], t); B.tube('tissu', [z(0, .62), z(0, .62).lerp(z(1, .78), .5) - Vector((0, 0, .04)), z(1, .78), z(1, .78).lerp(z(2, .8), .5) - Vector((0, 0, .04)), z(2, .8)], .009, r, 6, doux=3); [B.tube('tissu', [z(2, .8), z(2, .8) + Vector((s * .012 + .02, -.03, -.07))], [.006, .011], j, 5, bouts=True) for s in (-1, 1)]
def piano(B):
    w = 1.44; B.box('bois', 0, .14, 0, w, .3, 1.16, BOIS, .02); B.box('bois', 0, .12, 1.16, w + .06, .38, .04, BOIS, .012); B.box('bois', 0, -.1, .6, w, .32, .09, BOIS, .015); [B.box('bois', s * (w / 2 - .05), -.2, 0, .08, .08, .62, BOIS, .012) for s in (-1, 1)]; [B.box('bois', s * (w / 2 - .035), -.1, .69, .07, .32, .09, BOIS, .015) for s in (-1, 1)]
    n = 28; e = (w - .16) / n; [B.box('mat', -(w - .16) / 2 + (k + .5) * e, -.14, .69, e - .004, .2, .022, '#fdfaf0', .002) for k in range(n)]; [B.box('mat', -(w - .16) / 2 + (k + 1) * e, -.1, .71, e * .55, .12, .02, '#1f1a1c', .002) for k in range(n - 1) if k % 7 not in (2, 6)]
    B.box('bois', 0, -.014, .84, .62, .01, .24, CLAIR, .004); [B.box('mat', s * .11, -.03, .86, .2, .008, .26, '#fdf8ea', 0) for s in (-1, 1)]; [B.box('mat', s * .11, -.0355, .9 + k * .05, .16, .003, .004, '#6a5a48', 0) for s in (-1, 1) for k in range(4)]; [B.boule('mat', s * .11 - .06 + k * .04, -.036, .91 + (k * 7 % 5) * .035, .009, '#2a2233', (1.2, .3, .9), 1) for s in (-1, 1) for k in range(4)]
    [B.box('bois', s * .5, -.014, .82, .26, .008, .26, CLAIR, .006) for s in (-1, 1)]; [B.box('metal', s * .07, -.05, .05, .05, .12, .014, OR, .004) for s in (-1, 1)]
    B.box('bois', 0, -.62, .4, .62, .3, .05, BOIS, .012); B.box('tissu', 0, -.62, .45, .6, .28, .05, TEINT, .02, 2); [B.box('bois', a * .26, -.62 + b * .11, 0, .045, .045, .4, BOIS, .006) for a in (-1, 1) for b in (-1, 1)]
PIECES = dict(lit=lit, table=table, chaise=chaise, fauteuil=fauteuil, tabouret=tabouret, lampe=lampe, tapis=tapis, bibliotheque=bibliotheque, coffre=coffre, armoire=armoire, plante=plante, sac=sac, brosse=brosse, theiere=theiere_, radio=radio, horloge=horloge, tableau=tableau_, miroir=miroir, marmite=marmite, panier=panier, vase=vase, semis=semis,
    cobija=cobija, catre=catre, matelas=matelas, cle=cle, panier_mx=lambda B: panier_de(B, 'mx'), panier_fr=lambda B: panier_de(B, 'fr'), tableau_mx=lambda B: toile(B, 'mx'), tableau_fr=lambda B: toile(B, 'fr'))
for n_, f_ in (('carrots', carotte), ('leeks', poireau), ('roses', rosier), ('tomates', tomate), ('chiles', piment), ('cempasuchil', cempasuchil), ('radis', radis), ('haricots', haricot), ('vigne', vigne)):
    for k_ in range(3): PIECES[f'{n_}{k_ + 1}'] = lambda B, f=f_, k=k_: f(B, k)
PIECES.update(portemanteau=portemanteau, rosier=rosier_pot, couchette=couchette, echiquier=echiquier, magnetophone=magnetophone, cadre=cadre)
PIECES.update(guitare=guitare, molcajete=molcajete, cadre_mx=cadre_mx, cadre_fr=cadre_fr, gramophone=gramophone, chevalet=chevalet, papel=papel, guirlande=guirlande, fanions=fanions, ofrenda=ofrenda, tonneau=tonneau, cornemuse=cornemuse, piano=piano, mer=mer)
CASES = [[n, (i % 8 - 3.5) * 4., (i // 8 - 3.5) * 4.] for i, n in enumerate(PIECES)]
def construire(B):
    B.fumees = []
    for n, x, y in CASES:
        z = .0
        B.pousse(Matrix.Translation((x, y, z))); PIECES[n](B); B.tire()
        if n not in ('horloge', 'tableau', 'miroir', 'cle', 'tableau_mx', 'tableau_fr', 'cadre', 'cadre_mx', 'cadre_fr', 'papel', 'guirlande', 'fanions', 'mer'): B.dalle('terre', [(x - 1.6, y - 1.6), (x + 1.6, y - 1.6), (x + 1.6, y + 1.6), (x - 1.6, y + 1.6)], -.2, -.06 if n[-1] in '123' or n == 'semis' else -.002, '#9a8468')
INFOS = dict(cle='meubles', jour=dict(az=0, el=60, force=0, sol='#ffffff', ciel=('#ffffff', '#ffffff'), amb='#ffffff', brume='#ffffff'), soir=dict(ciel=('#ffffff', '#ffffff'), brume='#ffffff'), marche=[[0, 1], [0, 1]])
OBJETS = True   # vus de tous les côtés : on garde toutes les faces, et le jour suffit
