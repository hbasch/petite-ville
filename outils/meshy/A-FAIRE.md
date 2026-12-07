# Meshy : ce qui reste à refaire, par ordre d'importance (7/12)

Constat (tour des deux villes en captures) : les personnages **faits en code** (Sam, Mrs Brodie, Fiona, et à Édimbourg Mr Pemberton, PC Jones, le voleur, les clients du chapitre 2) jurent à côté des modèles Meshy (Tom, Rosa, Maya, Leo, Okafor, le joueur) : tête en boule lisse, corps en tubes. Ils sont présents **dans les deux villes**. La voiture de Sam aussi (boîte bleue).

Règles qui évitent les mains bizarres et les bras raides (voir REGLES.md) : pose A, **mains en moufle (doigts collés, pas de doigts séparés)**, rien qui pend entre le bras et le corps, jambes séparées, vêtements au-dessus du genou. Réglages : basse définition (3 000 à 5 000 faces), texture 1 024 px, licence privée, GLB, pas de rig. Déposer dans `Documents\Chatterville - reprise\modeles`.

1. ~~Voiture (Maluch)~~ **faite le 7/12** (`assets/maluch.glb`, 6 000 triangles).
   Ancien texte : : prompt dans PROMPTS-OBJETS.md (fin du fichier). Elle est maintenant garée dans la ruelle, hors du chemin.
2. ~~Sam~~ **fait le 7/12** : image Gemini (`images/sam-gemini.jpg`, référence de style : `insta/05_rosa.jpg`), Meshy 7.5 image vers 3D, texture, pose A, privé, sans découpe (35 crédits), réduit à 4 000 triangles avec `outils/reduce-perso.mjs` (gratuit).
3. ~~Mrs Brodie~~ **faite le 7/12** (`assets/brodie.glb`).
   Ancien prompt (prompt corrigé : plus de sacoche qui pend) :
```
Stylised claymation friendly elderly postwoman, light skin, grey hair in a neat bun, small round glasses, red cardigan over a white blouse, navy skirt above the knees, dark shoes. Big round head (40% of height), small rounded body, short stubby legs with a clear gap between them, small mitten hands with fingers fused together. A-pose, arms 35 degrees away from the body, feet slightly apart. Simple dot eyes, rosy cheeks, closed gentle smile. Hand-sculpted plasticine look, matte clay, muted warm colours. No bag, no props, nothing in hands, nothing hanging. Full body, plain background, no text.
```
4. **Fiona** (prompt corrigé : robe courte, plus de badge, va aussi à Wrocław) :
```
Stylised claymation cheerful young shopkeeper, light skin, short wavy golden blonde hair, red knee-length pinafore dress over a cream knitted jumper, dark green tights, brown ankle boots. Big round head (40% of height), small rounded body, short stubby legs with a clear gap between them, small mitten hands with fingers fused together. A-pose, arms 35 degrees away from the body, feet slightly apart. Simple dot eyes, rosy cheeks, closed smile. Hand-sculpted plasticine look, matte clay, muted warm colours. No props, nothing hanging. Full body, plain background, no text.
```
5. Puis, pour Édimbourg : **Mr Pemberton**, **PC Jones**, **le voleur**, **Mrs MacLeod** (prompts dans PROMPTS-PERSONNAGES.md ; y ajouter « small mitten hands with fingers fused together »).

Négatif commun : `realistic, separate fingers, long coat, long dress, fused legs, bag, props, open mouth, glossy, text`

Décor, si des crédits restent : l'arbre rond et l'étal du marché (PROMPTS-OBJETS.md, « Sept objets »), les plus répétés.
