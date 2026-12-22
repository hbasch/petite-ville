"""Les meubles et les plantes : tous construits et cuits ensemble sous un ciel blanc, chacun dans sa case ; le jeu les pose où le joueur veut.
Un gris pur sur du tissu ou de la peinture est « à teindre » : c'est la couleur que le joueur choisit."""
from kit import *; import kit
G = lambda v: (v, v, v); TEINT, TEINT2 = G(.62), G(.40); BOIS, CLAIR, OR = '#8a5a38', '#c08a58', '#c9973f'
def pieds(B, w, d, h, e=.07, c=BOIS, mat='bois'): [B.box(mat, sx * (w / 2 - e / 2), sy * (d / 2 - e / 2), 0, e, e, h, c, .012) for sx in (-1, 1) for sy in (-1, 1)]
def coussin(B, x, y, z, w, d, h, c=TEINT, mat='tissu'): B.box(mat, x, y, z, w, d, h, c, min(h * .48, .09), 2)
def livres(B, x0, x1, y, z, h, d=.24):
    x = x0; cs = ('#b5322c', '#2f6f86', '#e3a72f', '#5f7f52', '#8c3f5f', '#f0e2c4', '#33508c', '#d9743a')
    while x < x1 - .04:
        e = rnd.uniform(.035, .07); q = h * rnd.uniform(.68, .95); c = nuance(rnd.choice(cs), .08); B.box('mat', x + e / 2, y, z, e - .004, d, q, c, .006); B.box('metal', x + e / 2, y - d / 2 - .001, z + q * .7, e - .006, .004, .02, OR, 0); x += e
        if rnd.random() < .08: x += .09
def lit(B):
    B.box('bois', 0, .93, 0, 1.12, .09, 1.05, BOIS, .03, 2); B.box('bois', 0, -.93, 0, 1.12, .08, .58, BOIS, .03, 2); [B.box('bois', s * .52, 0, .2, .06, 1.8, .18, BOIS, .012) for s in (-1, 1)]
    coussin(B, 0, 0, .3, 1.0, 1.78, .24, '#fbf6ea'); coussin(B, 0, .62, .5, .74, .42, .17, '#ffffff'); coussin(B, 0, -.2, .36, 1.1, 1.24, .24, TEINT); B.box('tissu', 0, .36, .555, 1.105, .16, .055, '#fbf3e4', .02)
    for k in range(5): B.box('tissu', 0, -.72 + k * .22, .593, 1.03, .05, .012, TEINT2, .004)
    [B.boule('bois', s * .52, .93, 1.09, .06, CLAIR) for s in (-1, 1)]
def table(B): pieds(B, 1.36, .84, .66); B.box('bois', 0, 0, .56, 1.24, .72, .1, BOIS, .01); [B.box('bois', 0, -.36 + k * .18, .66, 1.48, .176, .06, nuance(CLAIR, .07), .012) for k in range(5)]
def chaise(B):
    pieds(B, .42, .42, .42, .05); B.box('bois', 0, 0, .4, .46, .46, .05, CLAIR, .015); coussin(B, 0, 0, .44, .4, .4, .07)
    [B.box('bois', s * .19, .2, .42, .05, .045, .55, BOIS, .012) for s in (-1, 1)]; [B.box('bois', 0, .2, z, .4, .035, h, CLAIR, .012) for z, h in ((.6, .07), (.76, .07), (.91, .1))]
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
def plante(B):
    B.tour('peinture', 0, 0, 0, [(.13, 0), (.19, .3), (.21, .3), (.21, .36), (.17, .36), (.17, .32)], TEINT, 20); B.tour('mat', 0, 0, .3, [(.17, 0), (.16, .01)], '#5a3d2a', 16); rn = random.Random(4)
    for k in range(15):
        a = k * 2.4; r = .16 + .22 * (k % 5) / 4; h = .62 + .45 * ((k * 7) % 15) / 15; P = [(0, 0, .32), (r * .4 * math.cos(a), r * .4 * math.sin(a), h * .75), (r * math.cos(a), r * math.sin(a), h)]; B.tube('feuille', P, .008, '#5c8c45', 5)
        c = Vector(P[2]); d = Vector((math.cos(a), math.sin(a), .1)); u = Vector((-math.sin(a), math.cos(a), 0)); L, W = .15, .1; V = [c - d * .04, c + d * L * .3 + u * W, c + d * L * .3 + Vector((0, 0, .03)), c + d * L * .3 - u * W, c + d * L * 1.4 - Vector((0, 0, .06))]; B.add('feuille', [tuple(v) for v in V], [[0, 1, 2], [0, 2, 3], [1, 4, 2], [2, 4, 3]], nuance(rn.choice(('#4f8a3f', '#6aa54e', '#3f7535')), .08))
def sac(B): B.tour('tissu', 0, 0, 0, [(.17, 0), (.23, .06), (.22, .34), (.16, .46), (.1, .5), (.16, .58), (.13, .6)], '#efe3c8', 18); B.tour('tissu', 0, 0, .485, [(.115, 0), (.115, .03)], '#b5322c', 14); B.texte('mat', 'FLOUR', 'AbrilFatface-Regular.ttf', 0, -.222, .24, .075, '#7a5a3c', .26, .02)
def brosse(B): B.tour('peinture', 0, 0, 0, [(.05, 0), (.06, .14), (.052, .14), (.05, .02)], TEINT, 16); B.tube('peinture', [(.02, 0, .03), (.055, 0, .24)], .009, '#e2553f', 6); B.box('mat', .046, -.012, .21, .02, .03, .055, '#ffffff', .004); B.tube('peinture', [(-.02, 0, .03), (-.05, 0, .22)], .008, '#3f8f86', 6); B.box('mat', -.046, -.012, .19, .02, .03, .05, '#ffffff', .004)
def theiere_(B): B.pousse(Matrix.Scale(1.35, 4)); theiere(B, 0, .02, 0, TEINT); tasse(B, -.17, -.05, 0); tasse(B, .14, -.12, 0); B.tire()
def radio(B): B.box('bois', 0, 0, 0, .42, .2, .27, BOIS, .04, 2); B.box('tissu', -.07, -.102, .05, .22, .01, .17, TEINT, .004); [B.box('bois', -.15 + k * .053, -.108, .05, .012, .008, .17, CLAIR, 0) for k in range(4)]; B.box('lueur', .125, -.102, .15, .1, .008, .06, '#ffd08a', 0); [B.boule('metal', .125 + s * .035, -.105, .09, .022, OR, n=1) for s in (-1, 1)]; B.tube('metal', [(.15, .05, .26), (.24, .05, .52)], .005, '#d8dcde', 5)
def horloge(B): 
    P = Matrix.Rotation(math.pi / 2, 4, 'X'); B.pousse(Matrix.Translation((0, .0, .22)) @ P); B.tour('peinture', 0, 0, 0, [(.22, 0), (.22, .05), (.185, .06), (.185, .045)], TEINT, 28); B.tour('mat', 0, 0, .03, [(.187, 0), (.186, .012)], '#fdf8ea', 28); B.tire()
    [B.box('mat', .155 * math.sin(k * math.pi / 6), -.046, .22 + .155 * math.cos(k * math.pi / 6) - .012, .012 if k % 3 else .02, .006, .024, '#2a2233', 0) for k in range(12)]; B.tube('mat', [(0, -.05, .22), (.07, -.05, .29)], .008, '#2a2233', 5); B.tube('mat', [(0, -.053, .22), (-.03, -.053, .35)], .006, '#2a2233', 5); B.boule('metal', 0, -.055, .22, .015, OR, n=1)
def tableau_(B):
    w, h = .84, .6; [B.box('bois', 0, -.03, z, w, .06, .055, OR, .015) for z in (0, h - .055)]; [B.box('bois', s * (w / 2 - .0275), -.03, 0, .055, .06, h, OR, .015) for s in (-1, 1)]; B.box('mat', 0, -.015, .03, w - .06, .02, h - .06, '#bfe0ee', 0)
    B.prisme('mat', [(-.37, .06), (.37, .06), (.37, .2), (.1, .27), (-.12, .2), (-.37, .25)], -.032, -.026, '#7fa35a'); B.prisme('mat', [(-.2, .24), (.16, .24), (.1, .37), (-.13, .37)], -.036, -.03, '#8d8478'); [B.box('mat', x, -.04, .36, e, .008, q, '#c9b492', 0) for x, e, q in ((-.08, .09, .08), (.0, .08, .12), (.07, .06, .07))]; B.boule('mat', .24, -.03, .45, .045, '#ffd873', (1, .15, 1)); B.prisme('mat', [(-.37, .06), (.37, .06), (.37, .11), (-.37, .13)], -.04, -.033, '#5b8fb0')
def miroir(B): P = Matrix.Rotation(math.pi / 2, 4, 'X'); B.pousse(Matrix.Translation((0, 0, .36)) @ Matrix.Diagonal((1, 1, 1.45, 1)) @ P); B.tour('peinture', 0, 0, 0, [(.25, 0), (.25, .04), (.205, .05), (.205, .035)], TEINT, 30); B.tour('vitre', 0, 0, .025, [(.207, 0), (.206, .012)], '#b9d2dc', 30); B.tire()
def marmite(B): B.tour('peinture', 0, 0, 0, [(.13, 0), (.17, .04), (.17, .17), (.18, .18), (.16, .18), (.15, .15)], TEINT, 22); B.tour('mat', 0, 0, .15, [(.155, 0), (.15, .008)], '#e08a3c', 18); [B.box('mat', .07 * math.cos(k * 1.9), .07 * math.sin(k * 1.9), .155, .04, .04, .015, '#ef6c2b' if k % 2 else '#7bab57', .006) for k in range(5)]; [B.tube('metal', [(s * .165, -.04, .13), (s * .215, -.04, .14), (s * .215, .04, .14), (s * .165, .04, .13)], .011, '#3a3d3f', 6) for s in (-1, 1)]; B.tube('bois', [(.05, .05, .14), (.17, .13, .34)], .012, CLAIR, 6)
def panier(B):
    B.tour('bois', 0, 0, 0, [(.13, 0), (.19, .13), (.2, .14), (.18, .14), (.16, .08)], '#c99a5c', 20); [B.tour('bois', 0, 0, z, [(.142 + z * .45, 0), (.146 + z * .45, .02)], '#a87a40', 20) for z in (.02, .06, .1)]; t = np.linspace(0, math.pi, 11); B.tube('bois', [(.19 * math.cos(q), 0, .13 + .26 * math.sin(q)) for q in t], .012, '#a87a40', 6)
    [(B.tube('mat', [(-.12 + k * .06, -.05 + .03 * (k % 2), .13), (-.08 + k * .06, .06, .24)], .022, '#f4f2e2', 8), B.tube('feuille', [(-.08 + k * .06, .06, .24), (-.05 + k * .06, .12, .38)], .022, '#5c8c45', 7, .03)) for k in range(4)]
def vase(B):
    B.tour('peinture', 0, 0, 0, [(.06, 0), (.095, .09), (.05, .2), (.065, .24), (.05, .24)], TEINT, 18)
    for k in range(7): a = k * 2.4; r = .03 + .022 * k; x, y, z = r * math.cos(a), r * math.sin(a), .42 - r * .5; B.tube('feuille', [(0, 0, .2), (x, y, z)], .006, '#4f7d3a', 5); rose(B, x, y, z, .048)
    B.feuilles(0, 0, .31, .11, ('#4f7d3a', '#6a9a48'), 50, .04)
def rose(B, x, y, z, r, c='#f6c52e'): B.boule('feuille', x, y, z, r * .72, nuance(c, .06), (1, 1, .95), 1); [B.boule('feuille', x + r * .5 * math.cos(q), y + r * .5 * math.sin(q), z - r * .1, r * .58, nuance(c, .1), (1, 1, .8), 1) for q in np.arange(5) * 1.257]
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
        h = (.18, .34, .46)[k]; B.tube('bois', [(x, y, -.02), (x + .02, y, h * .6)], .012, '#6a7a3a', 6); B.feuilles(x, y, h * .7, h * .45, ('#3f7535', '#5c8c45', '#4f7d3a'), (40, 100, 140)[k], .055)
        if k: [rose(B, x + h * .4 * math.cos(q * 1.9 + x), y + h * .3 * math.sin(q * 1.9 + x), h * (.72 + .12 * (q % 3)), (.028, .055)[k - 1], '#cfd36a' if k == 1 and q % 2 else '#f6c52e') for q in range((0, 4, 7)[k])]
PIECES = dict(lit=lit, table=table, chaise=chaise, fauteuil=fauteuil, tabouret=tabouret, lampe=lampe, tapis=tapis, bibliotheque=bibliotheque, coffre=coffre, armoire=armoire, plante=plante, sac=sac, brosse=brosse, theiere=theiere_, radio=radio, horloge=horloge, tableau=tableau_, miroir=miroir, marmite=marmite, panier=panier, vase=vase, semis=semis)
for n_, f_ in (('carrots', carotte), ('leeks', poireau), ('roses', rosier)):
    for k_ in range(3): PIECES[f'{n_}{k_ + 1}'] = lambda B, f=f_, k=k_: f(B, k)
CASES = [[n, (i % 6 - 2.5) * 4., (i // 6 - 2.5) * 4.] for i, n in enumerate(PIECES)]
def construire(B):
    B.fumees = []
    for n, x, y in CASES:
        z = .0
        B.pousse(Matrix.Translation((x, y, z))); PIECES[n](B); B.tire()
        if n not in ('horloge', 'tableau', 'miroir'): B.dalle('terre', [(x - 1.6, y - 1.6), (x + 1.6, y - 1.6), (x + 1.6, y + 1.6), (x - 1.6, y + 1.6)], -.2, -.06 if n[-1] in '123' or n == 'semis' else -.002, '#9a8468')
INFOS = dict(cle='meubles', jour=dict(az=0, el=60, force=0, sol='#ffffff', ciel=('#ffffff', '#ffffff'), amb='#ffffff', brume='#ffffff'), soir=dict(ciel=('#ffffff', '#ffffff'), brume='#ffffff'), marche=[[0, 1], [0, 1]])
OBJETS = True   # vus de tous les côtés : on garde toutes les faces, et le jour suffit
