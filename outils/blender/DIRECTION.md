# Piste « Lumière d'hiver » : direction artistique (10/12)

Demande de l'utilisateur : un nouveau style graphique « sur le mode de » son jeu *T'es où ?* (décor fait avec des skills Blender, qui tourne bien),
mais original, fondé sur de vraies références, avec la démarche d'un artiste d'environnement.

## L'idée en une phrase

**Wrocław, Rynek, un après-midi de décembre vers 15 h : le soleil est à quelques degrés au-dessus des toits, il dore les façades
et étire des ombres bleues sur le granit ; il a neigé un peu, la neige ne tient que sur les rebords ; les lanternes à gaz viennent de s'allumer.**
On fige ce moment, on le calcule une fois dans Blender (Cycles), et on le « cuit » dans des images. Le téléphone n'éclaire plus rien : il affiche.

## Pourquoi ça tourne bien (la leçon de *T'es où ?*)

- Toute la lumière (soleil, ciel, rebonds, ombres douces, occlusion dans les coins, halo des lanternes) est précalculée : le décor est dessiné
  avec un matériau sans calcul de lumière (`MeshBasicMaterial`), sans carte d'ombres, sans effets plein écran.
- Le décor entier tient en **4 objets et 4 textures** (façades et objets, vitres et lumières, sol, lointain) : une poignée d'appels de dessin
  au lieu d'environ 150 pour la ville en pâte.
- Contrepartie : la lumière ne bouge pas. Le soir et la nuit sont obtenus en teintant le décor (bleu nuit) et en allumant fenêtres et lanternes.

## Références réelles

- **Le Rynek de Wrocław** (photos de lieux réels) : rangées continues de kamienice étroites de 3 à 5 travées, enduits pastel (ocre, saumon,
  vert sauge, jaune beurre, gris bleu), encadrements et corniches en stuc blanc, pignons à redents (style de la maison « Pod Gryfami »)
  ou baroques à volutes (« Pod Złotym Słońcem », maisons « Jaś i Małgosia »), soubassements et portails en plein cintre de grès,
  toits très pentus de tuiles. Le **ratusz** gothique : brique et grès, grand pignon à pinacles, horloge astronomique, beffroi coiffé
  d'un bulbe de cuivre vert. Le **pręgierz** (pilori gothique) sur la place. Au fond, la tour de **Sainte-Élisabeth**.
  Le pavage : grandes dalles de granit et pavés posés en éventail.
- **L'hiver à Wrocław** : le marché de Noël (Jarmark Bożonarodzeniowy) et ses cabanes de bois, le grand sapin, les lanternes à gaz
  (Wrocław en allume encore à la main), le soleil de décembre qui se couche vers 15 h 40, très bas sur l'horizon sud-ouest.
- **Démarche d'environnement** (dossiers de 80.lv sur des villes stylisées, par ex. « Medieval Market », « Stylized Catalonia-inspired town ») :
  partir d'un angle de caméra principal, bloquer les volumes, un kit modulaire sur une grille (travées, fenêtres, corniches, pignons, toits),
  formes un peu plus épaisses que nature, arêtes chanfreinées qui accrochent la lumière, variations de teinte pour casser la répétition,
  lumière chaude rasante contre ombres froides.

## Choix d'artiste (ce qui rend le style original)

1. **Une heure précise, pas une lumière générique** : soleil à 11°, orangé, venant de l'avant gauche de la caméra ; ciel pêche à l'horizon,
   bleu froid en haut, qui remplit les ombres.
2. **Épaisseurs réelles** : embrasures de fenêtres de 20 cm, appuis et corniches saillants, bossages d'angle ; c'est ce relief qui, une fois cuit,
   donne les petites ombres et l'occlusion qu'un rendu en direct ne peut pas se payer sur iPhone.
3. **Neige par la géométrie** : le matériau blanchit toute face tournée vers le ciel (appuis, corniches, rangs de tuiles, branches, cabanes),
   avec un bruit pour que ce ne soit pas net. Aucune texture de neige à peindre.
4. **Main de maquettiste** : chaque façade penche d'un rien, les rangs de tuiles sont de petites marches, les arbres sont des tilleuls nus
   à branches en trois niveaux, avec quelques ampoules.
5. **Écrits polonais en relief** (PIEKARNIA, APTEKA, RATUSZ, DWORZEC…) modélisés dans Blender, cuits avec le reste.

## Fabrication

- `releve.py` : lit la disposition de la ville polonaise dans le jeu → `disposition_pl.json`.
- `rynek_hiver.py` : modélise, éclaire, cuit et exporte → `assets/hiver/rynek.glb`, `decor.jpg`, `sol.jpg`, `fond.jpg`.
- `hiver.js` (racine) : branche le tout dans le jeu derrière `?rendu=hiver`.
