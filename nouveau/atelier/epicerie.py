"""Le magasin des affaires de chat (voir magasin.py)."""
from magasin import *; import magasin
def mural(B):
    y = PROF - .02; B.box('bois', 2.45, y, 1.55, 1.5, .06, .95, BOIS, .02); B.box('mat', 2.45, y - .035, 1.61, 1.38, .02, .83, '#3a4a44', 0); achats.tete_chat(B, 2.12, y - .05, 1.98, .17, '#fbf3e0'); achats.poisson_(B, 2.75, y - .05, 1.98, 2., '#f2b83c', -1); [patte(B, 2.0 + k * .3, y - .05, 1.7, .55, '#fbf3e0') for k in range(4)]
    for k in range(7): patte(B, -3.0 + k * .62 + 1.0, PROF - .005, 2.55 + .06 * (k % 2), .8, '#5f9f8f')
    # des sacs et un cageot par terre, un coussin de vitrine
    for x, c in ((3.95, '#d9743a'), (4.2, '#3f8f86')): B.box('peinture', x, 3.55 - (x - 3.95), 0, .4, .26, .62, c, .06, 2); achats.tete_chat(B, x, 3.4 - (x - 3.95), .32, .09, '#fbf3e0')
    B.obstacle(4.1, 3.4, .4); cageot(B, 1.05, 3.55, 0, '#d9743a'); B.obstacle(1.35, 3.6, .25)
def construire(B): magasin.construire(B, dict(bois='#7a5236', carreaux=('#f6efe0', '#9cc7bb'), mur='#dcebdf', raie='#cbe0d3', fond='#5f9f8f', porte='#2f7a70', comptoir='#3f8f86', abat='#e8a23a', tapis='#d9743a', facade='#e9dcc4', store=('#3f8f86', '#fbf3e0'), mural=mural))
INFOS = dict(cle='epicerie', jour=dict(az=-140, el=40, force=3.4, sol='#ffe8c4', ciel=('#a9d2ea', '#f6ecd9'), amb='#f2ede4', brume='#e6e8e6'), soir=dict(ciel=('#2c4274', '#eaa088'), brume='#75709c'), marche=[[-4.3, 4.3], [.15, 3.8]])
CLARTE = [((x, 1.2, 2.3), 80, lin('#fff2e0'), .8) for x in (-2.9, 0, 2.9)]
VUES = [(x, y, z, 0, cz) for x in (-3, -1.5, 0, 1.5, 3) for y, z, cz in ((-16, 4.4, 1.4), (-10, 3.2, 1.3), (-5, 2.2, 1.2))]
FEUILLE = [-4.6, 4.6, -.6, 4.4]
