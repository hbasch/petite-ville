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
