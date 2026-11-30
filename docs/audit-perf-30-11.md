# Audit de performance (30/11)

Mesuré sans écran (Chromium, rendu logiciel), écran de téléphone 390 × 760. Les images/seconde de ce rendu ne disent rien d'un vrai téléphone : ce qui compte, ce sont les appels de dessin, les triangles, la mémoire et le poids à télécharger. Sur un vrai téléphone : ajouter `?debug` à l'adresse, un panneau vert donne images/s, résolution, appels et triangles.

## Chiffres
| Vue | Appels de dessin | Triangles (ombres comprises) |
|---|---|---|
| Départ (près de Rosa) | 39 | 150 000 |
| Centre (fontaine) | 215 | 340 000 |
| Gare | 186 | 495 000 |
| Bout gauche (parc) | 104 | 312 000 |
| Boulangerie | 156 | 470 000 |

- 555 objets 3D, 153 qui projettent une ombre (176 avant le 30/11), 153 matières, 25 programmes de rendu, 2 lumières (soleil et ciel ; les réverbères allumés seulement sur ordinateur et la nuit).
- Mémoire JavaScript : 45 à 53 Mo.
- Téléchargé pour une partie : 8,7 Mo, dont musique 4,2 Mo (2 morceaux), ambiances 1,3 Mo, modèles Meshy 0,8 Mo (3 200 à 8 000 triangles chacun : légers), three.js 0,7 Mo, notre code 0,5 Mo. Le premier écran a besoin d'environ 2 Mo ; la musique et les ambiances arrivent après le premier toucher.
- Déjà en place : résolution plafonnée (1,25 sur téléphone) et baissée automatiquement si ça rame, ombres réduites à 512 si ça rame, carte d'ombres 1 024 sur téléphone.

## Fait le 30/11
- Les tout petits objets ne projettent plus d'ombre (−23 objets dans le passage des ombres).
- Les pois de la fontaine théière : 2 objets fusionnés au lieu de 30.
- La voie ferrée : traverses fusionnées en un seul objet.

## À faire, par ordre d'intérêt
1. **Fusionner le décor qui ne bouge pas** (par matière) sur la place, comme dans la boulangerie : environ deux fois moins d'appels de dessin au centre et à la gare.
2. **Boulangerie** : moins de segments sur les pains et viennoiseries en code (les sphères bosselées font l'essentiel des 470 000 triangles).
3. **Musique** : réencoder les deux morceaux à 64 kb/s (−1,4 Mo) et ne charger celle des discussions qu'à la première discussion.
4. **Retirer `assets/rosa_v1.glb`** (557 Ko, plus utilisé).
5. Essayer sur iPhone avec `?debug` à la gare et au centre (les deux vues les plus lourdes).
