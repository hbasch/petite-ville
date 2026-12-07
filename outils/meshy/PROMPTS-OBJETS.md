# Prompts Meshy : le chat, la cabine, le vélo (30/11)

Même méthode que pour les personnages : Gemini d'abord (joindre l'image de face de Rosa pour le style), puis Meshy « Image to 3D » avec les quatre vues, ou Meshy directement avec le prompt court. Pour les objets, viser 10 000 à 20 000 triangles.

## Le chat → `cat.glb`

Animation : le rigging automatique de Meshy est fait pour les humanoïdes ; le chat sera animé dans le code, comme Rosa au début (la tête qui tourne, la queue qui ondule, la respiration, un petit trot). Pour que ça marche : pattes droites et bien séparées, **queue dressée et détachée du corps**, tête droite.

**Gemini** :

Create FOUR SEPARATE IMAGES of the same cat, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same cat, same scale, same pose and same framing in all four.
Character: a small friendly cat for a cozy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions: chubby rounded body, big round head about 40% of the body length, big friendly eyes, small pink nose, small rounded ears, short stubby legs. Pose: standing on all four legs, legs straight and clearly separated with visible gaps between them, tail pointing straight up with a small curl at the tip and not touching the body, head facing straight forward, mouth closed. Fur: soft grey with darker grey tabby stripes on the back and tail, white chest, white paws. No collar, no bell, no props. Full body visible, plain light grey background, soft even lighting, no text.

**Meshy direct** :

Stylised claymation cat, hand-sculpted plasticine look, matte clay, muted warm colours. Chubby round body, big round head (40% of body length), big friendly eyes, small pink nose, small rounded ears, short stubby legs. Standing on four straight legs, clearly separated with gaps, tail straight up with a small curl at the tip, not touching the body, head facing forward, mouth closed. Grey fur with darker tabby stripes, white chest and paws. No collar, no props.

## La cabine téléphonique → `phonebox.glb`

Le texte « TELEPHONE » sortira mal dans Meshy : demander une bande blanche **sans lettres**, on écrira le mot dans le code.

**Gemini** :

Create FOUR SEPARATE IMAGES of the same object (front, left side, back, right side), same scale and framing. Object: a classic red British telephone box (K6 kiosk) for a cozy village life-sim game. Style: handmade plasticine / claymation miniature, chunky rounded edges, slightly wobbly hand-sculpted lines, matte clay, warm red, not realistic, not glossy, same style as the attached reference character. Slightly squat cute proportions. Details: rounded crown-shaped roof with a small domed top, a blank cream sign strip near the top on each side with no letters, many small square window panes with thick red glazing bars and pale blue glass, a door with a small chunky handle on the front, a short dark plinth at the bottom. Single object, plain light grey background, soft even lighting, no text, no letters, no logo, no people.

**Meshy direct** :

Stylised claymation red British telephone box (K6 kiosk), hand-sculpted plasticine look, chunky rounded edges, matte warm red clay, slightly squat cute proportions. Rounded crown roof with small domed top, blank cream sign strip on each side (no letters), small square window panes with thick red bars and pale blue glass, front door with chunky handle, dark plinth. Single object, no text.

## Le vélo → `bicycle.glb`

**Gemini** :

Create FOUR SEPARATE IMAGES of the same object (front, left side, back, right side), same scale and framing. Object: a cute vintage city bicycle for a cozy village life-sim game. Style: handmade plasticine / claymation miniature, chunky rounded tubes, slightly wobbly hand-sculpted lines, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Details: mint green step-through frame, chunky dark tyres, wheels with a few thick spokes, brown leather saddle, curved handlebar with cream grips and a small brass bell, a wicker basket on the front with a baguette and a few flowers in it, a small mudguard on each wheel, standing upright on its kickstand. No rider. Single object, plain light grey background, soft even lighting, no text.

**Meshy direct** :

Stylised claymation vintage city bicycle, hand-sculpted plasticine look, chunky rounded tubes, matte clay, muted warm colours. Mint green step-through frame, chunky dark tyres, wheels with few thick spokes, brown leather saddle, curved handlebar with cream grips and small brass bell, wicker front basket with a baguette and flowers, mudguards, standing on its kickstand. No rider, single object.

## Le train → `train.glb` (30/11)

Un seul modèle avec la locomotive et deux voitures, alignés, roues posées sur une même ligne (on le fait rouler dans le code). Viser 15 000 triangles.

**Gemini** :

Create FOUR SEPARATE IMAGES of the same object (front, left side, back, right side), same scale and framing. Object: a small cute steam train for a cozy village life-sim game: one locomotive and two passenger carriages coupled in a straight line. Style: handmade plasticine / claymation miniature, chunky rounded shapes, slightly wobbly hand-sculpted lines, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Locomotive: deep green with a round boiler, a short black chimney, gold bands, a red front bumper with a round lamp, a small cab with windows at the back. Carriages: cream with a maroon lower band, rounded grey roofs, four square windows on each side with pale blue glass, small doors. Chunky black wheels, all wheels on the same flat line. No rails, no people, no smoke, no text. Single object, plain light grey background, soft even lighting.

**Meshy direct** :

Stylised claymation small steam train, hand-sculpted plasticine look, matte clay, muted warm colours. One deep green locomotive (round boiler, short black chimney, gold bands, red front bumper with round lamp, small cab) and two cream passenger carriages with maroon lower band, rounded grey roofs, square pale blue windows, coupled in a straight line. Chunky black wheels on one flat line. No rails, no people, no smoke, no text.

## Une porte commune à tous les bâtiments → `door.glb` (30/11)

Une seule porte, vue de face, que le code redimensionne et recolore pour chaque bâtiment (mairie en double porte, boutiques en simple). Plate derrière (elle se colle au mur).

**Gemini** :

Create TWO SEPARATE IMAGES of the same object: 1) straight front view, 2) side view. Object: a single front door of a Georgian Edinburgh townhouse for a cozy village life-sim game, with its stone frame, a rectangular fanlight window above the door, and one stone step. Style: handmade plasticine / claymation miniature, chunky rounded edges, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Door: painted deep teal blue, six raised panels, a round brass knob, a brass letter slot and a small brass number plate without numbers. Frame: pale sandstone with a simple cornice on top. The back of the object is flat (it is fixed on a wall). Single object, plain light grey background, soft even lighting, no text, no letters, no numbers.

**Meshy direct** :

Stylised claymation Georgian front door with pale sandstone frame, simple cornice, rectangular fanlight window above, one stone step. Deep teal blue door with six raised panels, round brass knob, brass letter slot. Chunky rounded edges, matte clay, flat back (mounted on a wall). Single object, no text, no numbers.

## Le plan de la ville (carte peinte) → `assets/carte/plan.jpg` (30/11)

À faire avec Gemini (ou un autre générateur d'images qui accepte une image de départ), **en joignant `outils/carte/plan_vue_dessus.png`** (une vue de dessus exacte du jeu, 2400 × 1000). Il faut que la carte garde exactement les mêmes positions : ensuite, le jeu pose seulement les personnages qui bougent par-dessus (toi, les habitants, ton chat). Garder le même cadrage et le même format (2400 × 1000, ou au moins 12:5).

**Prompt** :

Repaint this exact top-down view as a beautiful illustrated storybook map of a cozy little Scottish town square, keeping EXACTLY the same composition, framing, aspect ratio (12:5) and the same position, size and shape of every building, path, tree, bench, the round fountain, the two market stalls, the small station and the railway on the right. Do not move, add or remove anything. Style: hand-painted gouache and watercolour on warm paper, soft textures, cozy pastel colours, gentle shading, slightly hand-drawn ink outlines, like a children's picture book map. Draw the rooftops seen from above with tiles and chimneys, colourful shop awnings, cobblestones on the path, flower pots, soft green lawn with little flowers, the fountain as a big teacup with a teapot in the middle. Keep the small round shop icons where they are. No characters, no people, no animals, no text, no labels, no compass, no border, no frame.

## La fontaine théière → `fountain.glb` (30/11)

Remplace la fontaine faite en code (même idée : une théière qui verse dans une tasse géante). L'eau qui coule et les gouttes restent faites dans le jeu : le modèle ne doit pas avoir d'eau qui coule, seulement de l'eau calme dans la tasse. Viser 20 000 triangles.

**Gemini** :

Create FOUR SEPARATE IMAGES of the same object (front, left side, back, top view), same scale and framing. Object: a whimsical fountain for the centre of a cozy village square in a life-sim game: a giant porcelain teacup on its saucer, filled with calm pale blue water, and above it a giant teapot tilted forward on top of three big sugar cubes standing in the cup, its spout pointing down into the cup. Style: handmade plasticine / claymation miniature, chunky rounded shapes, slightly wobbly hand-sculpted lines, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Teapot: soft sage green with white polka dots, round lid with a little knob, curved handle. Cup: cream white with a blue band and a thin gold rim, big handle; saucer cream with a blue edge. No water stream, no splashes, no people, no text. Single object, plain light grey background, soft even lighting.

**Meshy direct** :

Stylised claymation fountain: giant cream porcelain teacup with blue band and gold rim on a saucer, filled with calm pale blue water; a giant sage green teapot with white polka dots tilted forward above it, standing on three big sugar cubes, spout pointing into the cup. Hand-sculpted plasticine look, chunky rounded shapes, matte clay, muted warm colours. No water stream, no people, no text.

## Le buisson fleuri → `bush.glb` (30/11)

Un seul buisson, posé au sol, que le jeu répète (avec des couleurs de fleurs différentes) partout où il y a des buissons. Viser 3 000 à 5 000 triangles : il y en a beaucoup.

**Gemini** :

Create TWO SEPARATE IMAGES of the same object: 1) front view, 2) top view. Object: a small round flowering shrub for a cozy village life-sim game, about knee height, made of a few big soft rounded leaf clumps, with small five-petal flowers dotted on top (pink, white and pale yellow). Style: handmade plasticine / claymation miniature, chunky rounded shapes, visible soft fingerprints, matte clay, muted fresh greens, not realistic, not glossy, same style as the attached reference character. Flat base sitting on the ground, no pot, no soil, no grass around it. Single object, plain light grey background, soft even lighting, no text.

**Meshy direct** :

Stylised claymation small round flowering shrub, knee height, a few big soft rounded leaf clumps in fresh muted green, small five-petal flowers in pink, white and pale yellow dotted on top. Hand-sculpted plasticine look, matte clay. Flat base, no pot, no soil. Single object.

## La caisse enregistreuse → `till.glb` (30/11)

Pour le comptoir de la boulangerie. Petit objet vu de près : viser 5 000 triangles, c'est léger pour le jeu (un modèle Meshy optimisé pèse environ 150 Ko).

**Gemini** :

Create FOUR SEPARATE IMAGES of the same object (front, left side, back, top view). Object: a small vintage cash register for a cozy bakery counter in a life-sim game: rounded body, a little paper roll on top, a slanted keyboard with chunky round keys, a small cash drawer at the bottom, a curved top sign without text. Style: handmade plasticine / claymation miniature, chunky rounded shapes, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Colours: soft mint green body with brass-coloured details and cream keys. No text, no numbers, no letters. Single object, plain light grey background, soft even lighting.

**Meshy direct** :

Stylised claymation small vintage cash register, rounded soft mint green body, brass details, slanted keyboard with chunky cream round keys, paper roll on top, small drawer at the bottom, curved blank sign on top. Hand-sculpted plasticine look, matte clay. No text, no numbers.

## (30/11) Sept objets qui changeraient le plus l'allure du jeu

Par ordre d'importance (les premiers sont répétés partout sur la place). Même style que les autres : coller la phrase de style « Hand-sculpted plasticine look, matte clay, muted warm colours, no text » si on passe par Gemini.

1. **Arbre rond → `tree.glb`** (une dizaine sur la place, 5 000 triangles)
```
Stylised claymation small round village tree, thick short trunk in warm brown, a big soft cloud-like crown made of three or four rounded leaf clumps in fresh muted green, a few tiny pink blossoms. Hand-sculpted plasticine look, matte clay. Flat base, no ground, no grass. Single object.
```
2. **Banc → `bench.glb`** (autour de la fontaine et sur la place, 3 000 triangles)
```
Stylised claymation park bench, warm honey wooden slats with rounded edges, dark green curly cast-iron legs and armrests. Hand-sculpted plasticine look, matte clay, muted warm colours. Single object, no people, no text.
```
3. **Réverbère → `lamp.glb`** (une dizaine, 2 000 triangles)
```
Stylised claymation Victorian street lamp, slim dark navy post with a rounded base, a little curl near the top, a cream glass lantern with a small dark cap. Hand-sculpted plasticine look, matte clay. Single object, no text.
```
4. **Étal du marché → `stall.glb`** (les étals de la place, 8 000 triangles)
```
Stylised claymation small wooden market stall, rounded honey wood frame, a red and cream striped canopy with a scalloped edge, wooden crates of colourful fruit and vegetables on the counter, a small blank chalkboard. Hand-sculpted plasticine look, matte clay, muted warm colours. Single object, no people, no text.
```
5. **Jardinière fleurie → `planter.glb`** (devant toutes les boutiques, 3 000 triangles)
```
Stylised claymation terracotta flower pot, round and chunky, filled with a soft green mound and small five-petal flowers in pink, white, yellow and pale blue. Hand-sculpted plasticine look, matte clay. Single object.
```
6. **Boîte aux lettres → `postbox.glb`** (la mission de la carte postale, 3 000 triangles)
```
Stylised claymation red British pillar post box, rounded cylinder with a domed cap, a dark slot, a small blank cream plate, chunky and slightly wobbly. Hand-sculpted plasticine look, matte clay. Single object, no text, no letters, no crown.
```
7. **Four à pain → `oven.glb`** (dans la boulangerie, on le voit de près, 6 000 triangles)
```
Stylised claymation cosy bakery bread oven, rounded brick dome in warm terracotta and cream bricks, an arched opening with a warm orange glow and a few loaves inside, a short chimney, a wooden peel leaning on the side. Hand-sculpted plasticine look, matte clay. Single object, no text.
```

## La voiture de Sam (Maluch) → `maluch.glb` (7/12, à générer par l'utilisateur)

Prompt Meshy (texte vers 3D, ou image Gemini d'abord avec le même texte) :

> Stylised claymation tiny vintage hatchback car (Fiat 126p "Maluch" inspired, but simplified and original), for a cozy village life-sim game. Hand-sculpted plasticine look, chunky rounded body, soft bubbly shapes, matte clay, slightly wobbly edges. Pastel sky-blue body, cream white roof, round cream headlights, small chrome-free bumpers in cream, chunky dark grey wheels with cream hubcaps, simple rounded windows with soft light-blue glass, small brown license plate without text. Car parked, seen as a full 3D object, 3/4 front view, neutral pose, no driver, no people, no text, no logos, plain background. Low-poly friendly proportions: short, tall-ish and round like a toy. Closed doors, no interior details.

Réglages : pas de pose A (objet), licence privée, export GLB, texture 1 024 px. Cible : 8 000 à 10 000 triangles après réduction. Roues posées sur le sol, avant de la voiture vers +Z. Claude le place ensuite (aujourd'hui elle est en travers du trottoir devant le café).
