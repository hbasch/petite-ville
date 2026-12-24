"""Le bazar : habits et objets pour la maison (voir magasin.py)."""
from magasin import *; import magasin
from epicerie import CLARTE, VUES, FEUILLE, INFOS as _I
def mural(B):
    y = PROF - .02
    for x, z, w, h, k in ((1.85, 1.62, .62, .5, 0), (2.6, 1.75, .5, .62, 1), (3.3, 1.6, .56, .46, 2)):
        B.box('bois', x, y, z, w, .05, h, OR, .014); B.box('mat', x, y - .03, z + .05, w - .1, .012, h - .1, ('#bfe0ee', '#f3d9b0', '#cfe0b8')[k], 0)
        if k == 0: B.prisme('mat', [(x - .24, z + .06), (x + .24, z + .06), (x + .24, z + .16), (x + .02, z + .27), (x - .24, z + .14)], y - .05, y - .036, '#7fa35a'); B.boule('mat', x + .13, y - .04, z + .36, .035, '#ffd873', (1, .15, 1))
        if k == 1: B.tour('mat', x, y - .06, z + .1, [(.05, 0), (.07, .08), (.04, .16)], '#3f8f86', 12); [B.boule('mat', x + u, y - .06, z + v, .05, q, (1, .4, 1), 1) for u, v, q in ((-.08, .36, '#e0567a'), (.0, .43, '#f2b83c'), (.09, .36, '#e2553f'))]
        if k == 2: achats.tete_chat(B, x, y - .045, z + .2, .1, '#3a3238')
    B.tour('peinture', 4.0, 3.45, 0, [(.18, 0), (.2, .5), (.17, .52), (.17, .5)], '#2f5f96', 20); [(B.tube('mat', [(4.0 + .08 * math.cos(a), 3.45 + .08 * math.sin(a), .2), (4.0 + .16 * math.cos(a), 3.45 + .1 * math.sin(a), .95)], .014, BOIS, 6), B.tour('tissu', 4.0 + .125 * math.cos(a), 3.45 + .09 * math.sin(a), .5, [(.02, 0), (.055, .25), (.015, .3)], q, 10)) for a, q in ((.4, '#c4453a'), (2.3, '#f2b83c'), (4.2, '#3f8f86'))]; B.obstacle(4.0, 3.45, .3)
    for i, (c, r, e) in enumerate((('#c4453a', '#f6e3b4', .42), ('#3f8f86', '#f2b83c', .34), ('#f2b83c', '#c4453a', .26))): cadeau(B, 1.4, 3.5, (0, .32, .58)[i], e, (.32, .26, .2)[i], c, r)
    B.obstacle(1.4, 3.5, .3); fanions(B, (-4.4, 2.6, 2.75), (4.4, 2.6, 2.75), ('#c4453a', '#f2b83c', '#3f8f86', '#f6ead0'), .28, 26)
def construire(B): magasin.construire(B, dict(bois='#6d4630', parquet='#b9824f', mur='#f3dcc0', raie='#eccfae', fond='#b5523c', porte='#8c2f38', comptoir='#3a6a8c', abat='#3f8f86', tapis='#3a6a8c', facade='#e6d3b8', store=('#c4453a', '#fbf3e0'), mural=mural))
INFOS = {**_I, 'cle': 'bazar'}
