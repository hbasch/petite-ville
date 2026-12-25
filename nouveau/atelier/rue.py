"""Planche de contrôle du mobilier de rue : chaque objet dans sa case, sous un ciel blanc. Rien n'est servi au jeu.
python cuire.py rue <dossier> 24 ; python ranger.py <dossier> rue ../maisons/_rue ; node essais/objets.js <dossier> pieces _rue ; puis effacer maisons/_rue."""
from kit import *; import kit, mobilier as M
from meubles import INFOS as _I
JA = ('#9a7fd0', '#b79be6', '#8468bd', '#cdb6f2'); CE = ('#f3b6c8', '#f9d3dc', '#ec9ab4', '#ffffff')
PIECES = dict(fontaine_ecosse=lambda B: M.fontaine_chardon(B, 0, 0), wallace=lambda B: M.fontaine_wallace(B, 0, 0), cesme=lambda B: M.cesme(B, 0, 0), kiosque=lambda B: M.kiosque(B, 0, 0), colonne=lambda B: M.colonne_morris(B, 0, 0), cabine=lambda B: M.cabine(B, 0, 0, 0),
              boite=lambda B: M.boite_lettres(B, 0, 0), buzon=lambda B: M.buzon(B, 0, 0), ptt=lambda B: M.boite_ptt(B, 0, 0), tonneau=lambda B: M.tonneau(B, 0, 0), cactus=lambda B: M.cactus(B, 0, 0, 0), nopal=lambda B: M.nopal(B, 0, 0, 0), chevalet=lambda B: M.chevalet_peintre(B, 0, 0), comptoir=lambda B: M.comptoir_the(B, 0, 0), charrette=lambda B: M.charrette_simit(B, 0, 0),
              arbre=lambda B: arbre(B, 0, 0, 4.9, 1.75), jacaranda=lambda B: arbre(B, 0, 0, 5, 2, JA, port='parasol', n=1900), platane=lambda B: arbre(B, 0, 0, 6.6, 2.9, ('#7fa64a', '#97bb5c', '#64883a', '#b3cc6e'), tronc='#9a8a72', n=3000, port='platane', grille=False), cerisier=lambda B: arbre(B, 0, 0, 4.9, 1.7, CE, port='nuage', n=1700),
              pot=lambda B: pot(B, 0, 0), jardiniere=lambda B: jardiniere(B, 0, 0, 0, 1.1, ('#e0567a', '#ffffff')), table=lambda B: table_cafe(B, 0, 0, '#fbf3e4'), etal=lambda B: etal(B, 0, 0, 0, '#2f6f86', '#fbf3e4'), etal_mx=lambda B: etal(B, 0, 0, 0, '#c23a2a', '#f3c23c', paniers='coyoacan'), etal_fr=lambda B: etal(B, 0, 0, 0, '#6b7f4a', '#fbf6ea', paniers='paris'), etal_tr=lambda B: etal(B, 0, 0, 0, '#1f7f8f', '#fbf5e6', paniers='istanbul'))
PIECES.update(reverbere=lambda B: reverbere(B, 0, 0), velo=lambda B: velo(B, 0, 0, 0), banc=lambda B: banc(B, 0, 0), etal_fraises=lambda B: etal(B, 0, 0, 0, '#b5322c', '#fbf3e4', 2.0, 'fraises'), muret=lambda B: [B.bouquet(k * .62 - 1.5, 0, .5, .6, c, n=190, t=.1, nf=24, tf=.085) for k, c in enumerate((('#e0567a', '#ffffff'), ('#f6d860',), ('#b48ad0', '#ffffff'), ('#e9743a',), ('#ffffff', '#e0567a')))])
CASES = [[n, (i % 6 - 2.5) * 8., (i // 6 - 2) * 8.] for i, n in enumerate(PIECES)]
def construire(B):
    B.fumees = []
    for n, x, y in CASES: B.pousse(Matrix.Translation((x, y, 0))); PIECES[n](B); B.dalle('terre', [(-3, -3), (3, -3), (3, 3), (-3, 3)], -.2, -.004, '#9a8468'); B.tire()
INFOS = {**_I, 'cle': 'rue'}; OBJETS = True
