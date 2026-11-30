# Personnages Meshy : prompts à copier (28/11/2026)

Même méthode que la nouvelle Rosa, qui marche dans le jeu :
1. **Gemini** : joindre l'image de face de Rosa (pour le style), coller le prompt Gemini → 4 images séparées.
2. **Meshy**, Image to 3D avec les 4 vues (ou le prompt « Meshy direct » en texte vers 3D) ; mêmes réglages que Rosa : pose A, basse définition (3 000 à 5 000 faces), texture 1 024 px, licence privée, export GLB, **pas de rig** (le jeu fait le squelette lui-même).
3. Déposer `<nom>.glb` dans `Documents\Chatterville - reprise\modeles`. S'il arrive en plusieurs morceaux, Claude les fusionne.

Ordre conseillé : d'abord ceux du chapitre 1 (Tom, Pemberton, le voleur, PC Jones, Mr Okafor), puis Leo, Sam, Maya. Tester le premier dans le jeu avant de faire tous les autres.

## Tom, le boulanger → `tom.glb`

*chapitre 1 (il t'accueille et te fait travailler)*

Gemini :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: Tom, a warm middle-aged village baker for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: friendly expression, small closed smile, rosy cheeks, small brown moustache. Outfit: short brown hair under a short round white baker's cap (not a tall chef hat), white baker's jacket with two rows of honey-yellow buttons, sleeves rolled to the elbows; short cream apron above the knees, flat, nothing hanging; dark grey trousers; brown shoes. Nothing in the hands, no bag, no tools, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation village baker, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Friendly face, small closed smile, rosy cheeks, small brown moustache. Short brown hair under a short round white baker's cap. White baker's jacket with honey-yellow buttons, sleeves rolled up. Short flat cream apron above the knees. Dark grey trousers, brown shoes. No props, nothing hanging, nothing in hands.
```

Négatif :
```
realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text
```

## Mr Pemberton, le notaire → `pemberton.glb`

*chapitre 1 (la maison, la valise, les clés)*

Gemini :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: Mr Pemberton, a kind, slightly fussy old solicitor in Edinburgh, for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: neutral polite expression, small closed mouth, rosy cheeks, neat grey moustache, small round glasses. Outfit: short grey hair under a dark grey tweed flat cap; white shirt with a dark green tie; brown tweed waistcoat with small buttons; short tweed jacket that ends at the hips (not longer); charcoal trousers; black polished shoes. Nothing in the hands, no bag, no tools, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation old solicitor gentleman, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Polite face, small closed mouth, neat grey moustache, small round glasses. Short grey hair under a dark grey tweed flat cap. White shirt, dark green tie, brown tweed waistcoat, short tweed jacket ending at the hips. Charcoal trousers, black shoes. No props, nothing hanging, nothing in hands.
```

Négatif :
```
realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text
```

## Le voleur → `thief.glb`

*chapitre 1 (il te vole la valise et s'enfuit)*

Gemini :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: a young pickpocket for a cosy village life-sim game, cheeky but not scary. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: neutral cheeky expression, small closed mouth. Outfit: short dark brown hair under a bright yellow cap; short bright yellow raincoat that ends at the hips, hood down, no strings, closed with big buttons; navy blue jeans; dark grey trainers. Nothing in the hands, no bag, no tools, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation young pickpocket, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Cheeky neutral face, small closed mouth. Short dark brown hair under a bright yellow cap. Short bright yellow raincoat ending at the hips, hood down, big buttons. Navy jeans, dark grey trainers. No props, nothing hanging, nothing in hands.
```

Négatif :
```
realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text
```

## PC Jones, la police → `jones.glb`

*chapitre 1 (après le vol)*

Gemini :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: PC Jones, a friendly Scottish police constable for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: calm friendly expression, small closed mouth. Outfit: short brown hair under a dark navy peaked police cap with a black and white checkered band; dark navy police jacket ending at the hips, silver buttons; black trousers; black shoes. No badge text, no words. Nothing in the hands, no bag, no tools, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation friendly police constable, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Calm friendly face, small closed mouth. Short brown hair under a dark navy peaked police cap with a black and white checkered band. Dark navy jacket ending at the hips, silver buttons. Black trousers, black shoes. No text. No props, nothing hanging, nothing in hands.
```

Négatif :
```
realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text
```

## Mr Okafor, le pharmacien → `okafor.glb`

*chapitre 1*

Gemini :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: Mr Okafor, a gentle pharmacist with dark brown skin, for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: kind expression, small closed smile, small round glasses. Outfit: short black hair; short white pharmacist jacket that ends at the hips (not a long coat), over a mint green shirt; navy blue trousers; dark brown shoes. Nothing in the hands, no bag, no tools, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation kind pharmacist with dark brown skin, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Kind face, small closed smile, small round glasses. Short black hair. Short white pharmacist jacket ending at the hips over a mint green shirt. Navy trousers, dark brown shoes. No props, nothing hanging, nothing in hands.
```

Négatif :
```
realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text
```

## Leo, le grand-père du banc → `leo.glb`

*ville (assis sur le banc)*

Gemini :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: Leo, a cheerful old grandfather who sits on the bench, for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: kind expression, small closed smile, big white moustache, rosy cheeks. Outfit: short white hair under a brown tweed flat cap; warm brown knitted cardigan with honey-yellow buttons; short tomato red scarf tucked inside the cardigan, no loose ends; grey trousers; dark brown shoes. Nothing in the hands, no bag, no tools, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation kind old grandfather, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Kind face, small closed smile, big white moustache, rosy cheeks. Short white hair under a brown tweed flat cap. Warm brown knitted cardigan with honey-yellow buttons, short red scarf tucked in. Grey trousers, dark brown shoes. No props, nothing hanging, nothing in hands.
```

Négatif :
```
realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text
```

## Sam, le marchand de fruits → `sam.glb`

*ville (à son étal)*

Gemini :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: Sam, a jolly market fruit seller with light brown skin, for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: jolly expression, small closed smile, bushy dark brown moustache. Outfit: short dark brown hair under a tomato red cap; white t-shirt with tomato red horizontal stripes, sleeves rolled up; short light brown canvas apron above the knees with a flat front pocket; dark trousers; brown boots. Nothing in the hands, no bag, no tools, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation jolly market fruit seller with light brown skin, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Jolly face, small closed smile, bushy dark brown moustache. Short dark brown hair under a tomato red cap. White t-shirt with red stripes, sleeves rolled up. Short flat canvas apron above the knees. Dark trousers, brown boots. No props, nothing hanging, nothing in hands.
```

Négatif :
```
realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text
```

## Maya, l'étudiante → `maya.glb`

*ville (elle se promène)*

Gemini :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: Maya, a cheerful young student with dark brown skin, for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: bright friendly expression, small closed smile, tiny lashes. Outfit: big round curly black hair in a puff on top of the head, not touching the shoulders; mint green hoodie with the hood down, no strings; navy blue jeans; white sneakers. No backpack. Nothing in the hands, no bag, no tools, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation cheerful young student with dark brown skin, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Bright friendly face, small closed smile, tiny lashes. Big round curly black hair in a puff on top of the head, not touching the shoulders. Mint green hoodie, hood down, no strings. Navy jeans, white sneakers. No backpack. No props, nothing hanging, nothing in hands.
```

Négatif :
```
realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text
```

## Le personnage du joueur → `player.glb` (ajouté le 29/11)

Attention : les accessoires achetés dans le jeu (casquettes, écharpe, sac à dos, tote bag, rose) se posent aujourd'hui sur le personnage fait en code. Avec un modèle Meshy, il faudra des points d'accroche (tête, cou, dos, main) : garder les cheveux courts et rien sur la tête.

**Gemini** (joindre l'image de face de Rosa) :

Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: a friendly young traveller who has just arrived in a new town, gender-neutral, for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: curious friendly expression, small closed smile, rosy cheeks. Outfit: short tousled brown hair, close to the head (a cap must fit on it later), nothing on the head; mustard-yellow hoodie with the hood down, no strings; blue jeans; white sneakers. No bag, no backpack, no scarf, nothing in the hands, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.

**Meshy direct** :

Stylised claymation young traveller, gender-neutral, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Curious friendly face, small closed smile, rosy cheeks. Short tousled brown hair close to the head, nothing on the head. Mustard-yellow hoodie, hood down, no strings. Blue jeans, white sneakers. No bag, no scarf, no props, nothing hanging, nothing in hands.

## (30/11) Où on en est

Déjà dans le jeu : Tom, Rosa, le joueur, Maya, Mr Okafor (« Smiling Clay Doctor »), Leo (« Grandpa Claymore »).
Les **passants** n'ont plus besoin de modèle : le jeu reprend celui de Maya en changeant la couleur du sweat et de la peau (3 variantes, sans crédit Meshy).
Reste à faire, par ordre d'importance : **Mr Pemberton** (chapitre 1, plus haut), **PC Jones** (plus haut), **Mrs Brodie** et **Fiona** (ci-dessous, on leur parle souvent), puis **Sam** et **le voleur**.
Astuce crédits : un même modèle peut servir à plusieurs personnages en changeant ses couleurs dans le jeu (sweat, manteau, peau), comme pour les passants. Mieux vaut donc des tenues de couleurs franches et unies.

## Mrs Brodie, la postière → `brodie.glb`

Meshy direct :
```
Stylised claymation friendly elderly postwoman, light skin, grey hair in a neat bun, small round glasses, red cardigan over a white blouse, navy skirt, dark shoes, a small brown leather mail bag across her body. Big round head (40% of height), small rounded body, simple dot eyes, rosy cheeks, gentle smile. Hand-sculpted plasticine look, matte clay, muted warm colours. A-pose, arms slightly away from the body, standing straight, full body. No text.
```

## Fiona, la boutique de souvenirs → `fiona.glb`

Meshy direct :
```
Stylised claymation cheerful young shopkeeper, light skin, short wavy golden blonde hair, red tartan dress with a cream knitted cardigan, dark green tights, brown ankle boots, a small name badge without text. Big round head (40% of height), small rounded body, simple dot eyes, rosy cheeks, big smile. Hand-sculpted plasticine look, matte clay, muted warm colours. A-pose, arms slightly away from the body, standing straight, full body. No text.
```

## Les clients du chapitre 2 (ajoutés le 1er/12) : Mr Fraser, Mrs MacLeod, Ewan

*En code dans le jeu en attendant (allure dans `story-data.js`, `looks`). Mrs MacLeod compte le plus : c'est elle qui a perdu Biscuit, elle reviendra dans la suite de l'histoire. Si les crédits manquent : Mrs MacLeod d'abord ; Ewan peut être Maya recolorée (sweat violet, cheveux courts).*

### Mrs MacLeod, la dame qui a perdu son chien → `macleod.glb`

Gemini (joindre l'image de face de Rosa) :
```
Create FOUR SEPARATE IMAGES of the same character, one image per view (do not put the views together on one sheet): 1) front view, 2) left side view, 3) back view, 4) right side view. Same character, same scale, same pose and same framing in all four.
Character: Mrs MacLeod, a kind elderly Scottish lady, a little worried, for a cosy village life-sim game. Style: handmade plasticine / claymation miniature, slightly imperfect hand-sculpted surfaces, soft fingerprints, matte clay, muted warm colours, not realistic, not glossy, same style as the attached reference character. Proportions like a Nintendo village life-sim character: big round head about 40% of total height, small rounded body, short stubby legs clearly separated with a visible gap between them, small mitten hands. Pose: neutral A-pose, arms about 35 degrees away from the body, palms facing the thighs, feet slightly apart pointing forward. Face: gentle expression, small closed mouth, rosy cheeks, small round glasses. Outfit: white hair in a neat round bun, not touching the shoulders; short bottle-green coat that ends at the hips, with big round buttons; plum skirt to the knees; thick grey tights; small dark brown shoes. Nothing in the hands, no bag, no lead, nothing hanging. Full body visible, plain light grey background, soft even lighting, no text, no letters, no logo.
```

Meshy direct :
```
Stylised claymation kind elderly Scottish lady, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Gentle face, small closed mouth, rosy cheeks, small round glasses. White hair in a neat round bun. Short bottle-green coat ending at the hips, big round buttons. Plum skirt to the knees, grey tights, small dark brown shoes. No props, nothing hanging, nothing in hands.
```

### Mr Fraser, l'ouvrier → `fraser.glb`

Meshy direct :
```
Stylised claymation friendly builder, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Cheerful face, small closed smile, brown moustache. Short brown hair. Bright orange high-visibility vest with two pale grey stripes over a grey t-shirt. Dark blue work trousers, brown work boots. No helmet, no text, no props, nothing hanging, nothing in hands.
```

### Ewan, le lycéen → `ewan.glb`

Meshy direct :
```
Stylised claymation cheerful teenage boy with dark brown skin, hand-sculpted plasticine look, matte clay, muted warm colours. Big round head (40% of height), small round body, short stubby legs with a clear gap between them, mitten hands. A-pose, arms 35 degrees away from body, feet slightly apart. Friendly face, small closed smile. Short black hair. Purple hoodie, hood down, no strings. Navy jeans, white sneakers. No backpack, no props, nothing hanging, nothing in hands.
```

Négatif (le même pour tous) : `realistic, long coat, long dress, long apron, fused legs, props, bag, backpack, briefcase, open mouth, glossy, text`
