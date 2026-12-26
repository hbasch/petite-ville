# Chatterville, nouveau départ : le test jouable

Ouvrir `index.html` par un serveur (`npx http-server nouveau`). Adresse directe : `#<ville>-<direction>-<moment>`, par exemple `#paris-gouache-soir`.

## Les modules

| Dossier | Contenu |
|---|---|
| `moteur/` | `jeu.js` (boucle, caméra, dialogues, commandes), `decor.js` (la ville en 3D, son ombre, les trois styles), `habitants.js` (squelette, yeux, lumière, animation), `chemin.js` (où marcher), `tablee.js` (table, chaises et bougies d'une fête), `reseau.js` (lire un fichier, avec trois nouveaux essais ; colle au mot l'espace française devant : ; ! ? », quelle que soit la façon dont le texte est tapé), `interface.js` (texte qui s'écrit, petits sons, réglages, invitation à parler : il suit le jeu en observant la page), `micro.js` (enregistre la phrase et l'envoie à la fonction Supabase « ecoute »), `comprendre.js` (quelle réponse a été dite) |
| `villes/<ville>/` | `ville.json` écrit à la main (langue, **style**, habitants, promeneurs, départ) ; `decor.bin`, `decor3d.json`, `decor.json` et `*-lumiere.png` sont fabriqués par l'atelier |
| `langues/<code>.json` | répliques, `aide` (traductions par langue du joueur), mots, voix. `interface.json` : textes d'interface |
| `histoires/` | étapes et enchaînement des dialogues, sans texte |
| `personnages/` | modèles du jeu actuel, affinés par `atelier/visages.py`, et leurs mesures |
| `atelier/` | le kit Blender (`kit.py`), le mobilier de rue (`mobilier.py`), un fichier par ville, la cuisson (`cuire.py`, `ranger.py`), la lumière des habitants (`rendu.py`, `lumiere.py`), les personnages (`visages.py`) |

## Les chapitres

`histoires/*.md` (à la racine du dépôt) est la source unique des répliques. `python3 nouveau/atelier/chapitres.py` les convertit en `langues/chapitres/<ville>-1.json` (clé « scène.rang », deux niveaux, deux aides, bavardages) : relancer après toute retouche d'un texte. Le déroulé (étapes, choix, objets à toucher, narration, places des habitants) est dans `histoires/<ville>-1.json`, à modifier à la main. `moteur/chapitre.js` joue le tout et `moteur/objets.js` dessine les objets ; mise en forme dans `chapitre.css`, petits textes dans `langues/chapitres/interface.json`. La partie est gardée dans le navigateur (`chatter_ch1_<ville>`) ; changer `version` dans le déroulé la fait repartir du début quand l'ordre des étapes change.

**Plusieurs chapitres par ville.** `histoires/chapitres.json` dit combien chaque ville en a (1 si elle n'y est pas) ; `histoires/<ville>-<n>.json` et `langues/chapitres/<ville>-<n>.json` pour chacun, `chapitres.py` les fait tous. Le joueur choisit sur l'accueil (ligne « Chapitre », cachée quand il n'y en a qu'un) et un bouton propose le suivant à la fin. En mémoire : `chatter_chapitre_<ville>` (celui en cours) et `chatter_ch<n>_<ville>` (l'avancée de chacun). Lien direct : `#edimbourg-maquette-jour-ch2`. Commencer un chapitre plus loin donne les meubles des précédents. **Sur le site public, seul le chapitre 1 est proposé** (demande de l'utilisateur, 25/12, avant la vente) ; ouvrir une fois https://hadrienbasch.com/chatterville/play/?complet rend les autres sur cet appareil. Les fichiers restent lisibles dans ce dépôt public : le rendre privé et changer d'hébergeur avant de vendre.

**Repartir du début** : « Rejouer le chapitre » est sur la carte de fin et, dès la deuxième étape, dans les réglages (un deuxième appui confirme). La maison, le carnet et ce que le joueur a appris restent.

**Écrire un nouveau chapitre** : `atelier/textes.py` fait les trois `.md` à partir de deux fichiers serrés (une ligne par réplique, voir son en-tête ; `textes.py <répliques> <bavardages> <nom> <langue> <aides> <titre>`, avec autant de colonnes d'aide qu'il en faut) ; ensuite on corrige dans les `.md`. Une réplique reprise mot pour mot garde sa voix. Un personnage peut reprendre un modèle sous d'autres couleurs avec `vari` : une règle ou une liste, `{de: [teinte, teinte], vers, vif, clair, sature}` ou `{teinte: '#…'}` (Mr Fraser vient de Sam, Mrs MacLeod de Mrs Brodie, Marmalade du chat gris, M. Garnier de Sam, Mme Delage de Fiona) ; `sombre: 0.4` limite une règle aux tons plus foncés que cette valeur.

`gris: 0.9` retire la couleur (Finn en tablier blanc). Un même personnage sous deux tenues : deux noms dans `QUI`, et `MEME_VOIX` pour garder ses enregistrements.

**Le calendrier.** `{barre: [5], faux}` fait barrer des jours (0 = lundi), qui restent barrés d'une étape à l'autre ; `{reste: 4}` fait toucher le seul jour libre. Les noms des jours viennent du navigateur, dans la langue apprise.

**Arriver en courant.** `{fuit: id, de, vers}` fait partir un habitant en courant ; avec `reste: 1`, il arrive au contraire et reste là, sans fermer la conversation. `de` et `vers` acceptent `[x, y]` ou `[repère, dx, dy]`. Au soir d'un dîner, laisser un passage d'environ 1 m entre les invités. Un habitant qu'on ne peut pas rejoindre (derrière une table) est approché au plus près ; au-delà de 2,6 m on ne peut plus lui parler, et l'essai dit « INACCESSIBLE ».

**Porter un objet, prendre une pose.** `tient: {id: "paquet" | "moufles" | null}` met un objet dans les mains d'un habitant, du joueur (`joueur`) ou dans la gueule d'un chat ; `place: {chat: [x, y, cap, "mange"]}` donne au quatrième rang l'attitude d'un chat (`moteur/minou.js`). Les deux s'écrivent dans l'étape (relus quand on reprend la partie) ou parmi les pas (tout de suite). Un nouvel objet se dessine dans `tenir()` (`moteur/habitants.js`). Une scène du soir garde `soir: true` à chacune de ses étapes, sinon il refait jour quand on recharge la page.

**La tablée.** `tables: {nom: [[objet, x, y, cap, couleur], …]}`, à la racine du déroulé, décrit ce qu'une scène pose sur la place : `table` (2,70 m, nappe, assiettes et brioches), `chaise` (`rouge`, `blanc` ou `bleu`), `bougie` (même choix, posée sur la nappe et allumée) et `paquet`. Une liste peut en reprendre une autre par son nom. `dresse: "nom"` la montre, dans l'étape (retrouvée quand on reprend la partie ou qu'on sort d'un magasin) ou parmi les pas (la septième chaise arrive sous les yeux du joueur) ; `dresse: null` range tout. Le soir, les bougies éclairent la table et les visages. On ne marche pas à travers la table ni les chaises : garder 1 m libre devant pour s'approcher de ceux qui sont derrière. Moteur : `moteur/tablee.js` ; modèles : `atelier/fete.py`, puis `cuire.py fete <dossier> 48` et `ranger.py <dossier> fete ../maisons/fete` (10 s). Exemple : `stockholm-2.json`, étapes 8 à 11. Elle peut servir aux dîners des autres villes.

**Un chat dans l'histoire.** `felin: true` dans `personnages.json` : le personnage a le squelette des chats (`minou.glb`), une `robe`, une `pose`, et miaule au lieu de parler. Misse, à Stockholm, est le premier ; ses répliques sont dans les `.md` comme les autres (`'Misse': 'chat'` dans `QUI`).

**L'histoire jusqu'ici et le journal.** `resume` (une phrase par langue d'aide) dans le déroulé s'affiche au début du chapitre, avant la première mission. Toucher l'objectif ouvre le journal : le résumé, puis les missions faites et celle en cours (`journal()` dans `chapitre.js`).

Essai de bout en bout sans écran, une ville à la fois (environ 5 min) : `npx http-server . -p 8124`, puis `node nouveau/atelier/essais/chapitres.js coyoacan 0 fr` (ville ou `ville-chapitre`, niveau 0 ou 1, aide ; `TOUT=1` écrit toutes les répliques).

## Comment le décor est fait

La ville est une vraie 3D. Blender calcule la lumière du ciel, ses rebonds et tout le soir, et la range dans les sommets. Le jeu n'ajoute que le soleil direct, avec une ombre dessinée une seule fois au chargement. Les trois styles sont trois peintures du même décor : on en change sans rien recalculer.

```
python3 -m venv v && v/bin/pip install bpy numpy scipy pillow numba     # Python 3.13
cd nouveau/atelier
v/bin/python cuire.py edimbourg /tmp/cuit 10                       # environ 5 min sur 4 cœurs, affiche les faces visibles sauvées (2 au lieu de 10 : essai)
v/bin/python ranger.py /tmp/cuit edimbourg ../villes/edimbourg
v/bin/python rendu.py edimbourg jour 64 1 /tmp/sol && v/bin/python lumiere.py /tmp/sol edimbourg jour    # idem avec soir
```

Ajouté au chargement par `decor.js`, sans cuisson : la lumière des réverbères (`allumer`, d'après `lampes` de `decor.json`), les herbes et la mousse (`verdir`). `ambiance` dans `ville.json` les règle : `mousse` et `humide` (reflets du soir) de 0 à 1, `herbe` (nombre de touffes), `fleurs` (couleurs). Sans ce réglage, des valeurs moyennes ; avec `"air": "neige"`, ni herbe ni mousse. Le vent, l'eau et l'ombre des nuages suivent `commun.temps` et s'arrêtent dans les maisons (`commun.dehors`).

Pour une nouvelle boutique : `etal=` choisit ce qu'on voit derrière la vitrine (`pain`, `patisserie`, `fromage`, `livres`, `poste`, `fleurs`, `pharmacie`, `cafe`, `the`, `epicerie`, `cadeaux`, `poterie`, `tailleur`, `galerie`). `trottoir` dans `ville.json` est la largeur donnée à `trottoir()` dans le fichier de la ville : les habitants montent dessus.

### La fluidité au téléphone

- **Marcher au doigt** (`moteur/doigt.js`) : on glisse le pouce n'importe où sur la place, le personnage suit, plus ou moins vite. Un appui court garde son sens (aller là, rejoindre quelqu'un, le « ! »), deux doigts zooment. Contre un mur, `Sol.longer` (`chemin.js`) fait glisser le long, au clavier aussi.
- **Rien ne se charge en marchant** : `D.chauffer` passe tout à la carte graphique sous le voile de chargement. Un décor ou un habitant ajouté plus tard doit y passer, sinon l'image se fige quand il entre dans le champ.
- **Le décor se peint en deux versions** : seules les tranches situées entre la caméra et le personnage ont `COUPE` (le `discard` qui les ajoure) ; les autres laissent la puce sauter ce qui est caché. `placer` choisit à chaque image.
- **Finesse automatique** (`alleger`) : sous 50 images/s, l'image est dessinée un peu moins fine ; retenu pour la visite (`finesse` dans sessionStorage). Carte d'ombre de 2048 au lieu de 4096 sur un petit appareil tactile.
- Les petites animations de l'interface bougent avec `translate`, jamais avec une marge : une marge refait la mise en page à chaque image.
- **Essai** : `node nouveau/atelier/essais/doigt.js edimbourg maquette "iPhone SE"`, environ 20 s. Le nombre d'images par seconde ne se mesure que sur un vrai téléphone (il s'affiche en bas des réglages).

### Les surfaces qui clignotent

Deux faces posées au même endroit se disputent chaque point de l'écran dès que la caméra bouge.
- `atelier/decoller.py <dossier>` lit un `decor.bin`, écarte de 3 mm environ les faces confondues et réécrit le fichier (besoin de `numba` en plus de `numpy` et `scipy`). `ranger.py` l'appelle à la fin d'une cuisson. Après un `decor.bin` venu d'ailleurs, le relancer à la main.
- `node nouveau/atelier/essais/clignote.js stockholm [jour|soir] [dossier d'images]` mesure ce qui saute à l'écran (environ 1 min) ; le nombre « en plaques » doit rester proche de 0. `:maison`, `:magasin1`, `:magasin2` après la ville. `superposees.js` cherche les faces trop proches, même si elles ne sautent pas encore.
- Le format des décors s'arrête à 40 m : ce qui est plus loin est écrasé sur un plan. Garder les lointains en deçà.
- `atelier/enseigne.py` refait un mot en relief dont la cuisson a retiré des morceaux (elle enlève ce que ses caméras ne voient pas ; prévoir une vue de téléphone tenu debout dans `VUES`).

### Le sol sans scintillement

Un joint de 2 cm entre deux dalles devient plus fin qu'un point de l'écran dès qu'il est loin : modelé en volume, il apparaît et disparaît à chaque pas.
- **`atelier/dalles.py <dossier d'une ville>`** remplace chaque pavé (un dessus et quatre biseaux) par une seule face qui va jusqu'au milieu du joint, dans la matière `dalle` (18). **`moteur/decor.js`** dessine lui-même le joint, les coins ronds et le biseau : jamais moins d'un point et demi de large, puis fondu dans la couleur de la pierre au loin. Aucune image en plus à charger, et 4 à 35 % de triangles en moins.
- `ranger.py` l'appelle à la fin de la cuisson d'une ville ou d'un quartier. **Après un `decor.bin` venu d'ailleurs, le relancer à la main** ; une deuxième passe ne change rien. Il faut `numpy`, `scipy` et `numba`.
- Il ne reconnaît que des pavés horizontaux à quatre côtés, ou taillés en coin (huit points), à bord en biseau. Un pavé d'une autre forme reste tel quel.
- Deux dalles voisines se recouvrent de 2 mm et leurs hauteurs diffèrent d'un tiers de millimètre : à la même hauteur, leurs bords clignotent.
- **Format** : `decor.bin` a cinq colonnes de plus à la fin (place dans la dalle en largeur et en longueur, largeur, longueur, angle), seulement pour les sommets de matière 18 (leur nombre est `dalles` dans `decor3d.json`). `enseigne.py` ne les connaît pas : il est fait pour les maisons, pas pour une ville.
- À Stockholm, la neige remplit les joints (réglage `gel`).
- **Mesure** : `node nouveau/atelier/essais/scintille.js onomichi`, environ 1 min.

### Les objets

- `atelier/mobilier.py` : les pièces de rue qu'on regarde de près (fontaine au chardon, cabine, boîtes aux lettres des cinq pays, kiosque, cactus, fontaine Wallace, colonne Morris, chevalet, fontaine ottomane, comptoir à thé, charrette à simit, tonneau). Ce qui sert partout (arbres, pots, bancs, réverbères, vélos, étals, tables de café) reste dans `kit.py`.
- Options du kit : `arbre(port=…)` choisit une silhouette dans `PORTS` ; `etal(paniers=…)` remplit les cageots avec les produits du pays (`PANIERS`, `PRODUITS`) ; `muret_fleuri` fait les massifs du premier plan ; `texte(autour=rayon)` écrit sur un objet rond ; `Chantier.feuille` et `Chantier.rose` font de vraies feuilles et de vraies fleurs.
- **Regarder un objet de près**, avec la peinture du jeu : servir le dépôt sur le port 8124, puis `node nouveau/atelier/essais/objets.js <dossier d'images> <ville>[:jour|soir] ["nom,nom"]`, ou `… pieces meubles achats` pour les meubles et les objets à acheter. Les places de caméra sont en haut du fichier. `atelier/rue.py` se cuit comme les meubles et met tous les objets de rue sur une planche, sans refaire une ville.
- Pièges de la cuisson, tous rencontrés le 25/12 : un sommet caché sous une autre pièce cuit en noir et assombrit sa face entière, donc garder les coins à découvert ou couper la face ; un côté qui rentre sous l'objet cuit en noir aussi ; un pot ou un plat ouvert a besoin d'un fond intérieur ; `tissu` bouge avec le vent dehors ; deux couches peintes l'une sur l'autre se séparent de 3 mm.
- Les mesures des meubles sont liées au jeu : table `F` de `moteur/maison.js` et `f` du catalogue de `moteur/achats.js`. Un objet de rue déplacé change ses obstacles dans `villes/<ville>/decor.json`.

## Les personnages

`python visages.py [noms]` (depuis `atelier/`) refait les modèles : visage, image, et squelette des bras (part de chaque sommet dans l'attribut `_BRAS` du GLB, articulations dans `os` de `personnages.json`). Un personnage qui réutilise un modèle (`modele`) recopie aussi son `os`. Planche de contrôle : `atelier/essais/squelettes.html`.

### Une troupe par ville

- Une ville peut avoir ses propres habitants : `personnages/<ville>.json` remplace alors les modèles communs, à identifiant égal (`habiller()` et la liste `TROUPES` dans `moteur/jeu.js`). Édimbourg est la première (26 personnages, `edi-*.glb`). Maya et le joueur restent les mêmes partout.
- `python troupe.py edimbourg [noms]` (depuis `atelier/`) les fabrique, 2 à 7 s chacun. Rien n'est acheté : `pate.py` modèle des volumes simples, peint les tissus (tartan, jacquard, tweed, maille) et calcule les os. Une personne = une fonction dans `troupes/<ville>.py`. Il faut `bpy numpy scipy scikit-image pillow`.
- Nouvelle ville : écrire `troupes/<ville>.py`, lancer `troupe.py <ville>`, ajouter la ville à `TROUPES`. Relire d'abord l'histoire : elle dit parfois un vêtement ou une taille (le ciré jaune de Finn, le manteau vert de Mrs MacLeod).
- `leger=True` pour un passant : 6 500 triangles et une image de 768 points. `sous=` coupe les cheveux sous un chapeau ; `s.ceinture()` rentre le haut dans le pantalon.
- Un modèle porte `_TETE`, la part de la tête sur chaque sommet, pour que barbe, nattes et chapeaux la suivent.

## La caméra

Celle du jeu d'origine (`updateTPS` dans `town.js`) : angle fixe, suivi de près, monde légèrement arrondi, habitant cadré pendant les dialogues. En dézoomant au-delà de l'ancien maximum, elle se redresse et montre les façades.

Pendant un dialogue, elle se met de l'autre côté si un gros obstacle (rayon de plus de 0,7 m : sapin, étal, puits) se trouve entre elle et l'habitant, et le joueur se place en conséquence (`bouche()`, `angle()` et `cote()` dans `jeu.js`). Si les deux côtés sont gênés, elle prend celui qui l'est le moins. Le reste se règle dans l'histoire : ne pas placer un habitant juste derrière un arbre ou un étal.

## L'interface

`style.css` mesure tout en `rem` ; la taille de base suit l'écran (`html{font-size}`). Trois habillages, un par style de ville (`:root[data-dir]`). Le jeu garde `bulle()`, `reponses()`, `objectif()` ; `interface.js` fait le reste. Textes : clé `iu` de `langues/interface.json`. Garder les classes `.rep` et `#micro` (l'essai du micro s'en sert).

**Petit écran.** `telephone.css`, chargé en dernier, règle le téléphone (debout, petit, couché) : dialogue qui ne sort jamais de l'écran (les réponses défilent), carte de fin avec ses boutons toujours en vue, accueil sur deux colonnes. À vérifier à 390 × 664, 375 × 553 et 750 × 342 après tout ajout dans `#reponses`, `#fin` ou `#carte`. `#quitter` (la croix) ferme un dialogue comme la touche Échap : au téléphone, c'est la seule sortie.

**Premiers pas et rythme (25 décembre).**
- Tant que le joueur n'a parlé à personne (`premierspas` sur `body`, `chatter_sait`), le bas de l'écran dit comment marcher et parler, au téléphone aussi.
- Toucher le « ! » jaune, ou sa flèche au bord de l'écran, fait marcher le joueur jusqu'à la personne attendue et ouvre la conversation (`surRepere()` dans `jeu.js`).
- Quand la seule réponse est « Suite » (`data-suite`), toucher la bulle, Espace ou Entrée continue. Une phrase à dire garde son bouton, pour qu'on la lise.

**Qualité d'image** : `alleger()` dans `jeu.js` baisse la résolution si le jeu rame, et revient à l'image nette si cela n'a presque rien changé.

## La musique et les bruits (`moteur/ambiance.js`)

- Tout vient du jeu d'origine : `../assets/musique/` (`village.mp3` en ville, `dialogue.mp3` pendant une conversation) et `../assets/sons/` (ambiance, marché, fontaine, miaulement, ronron, clochette d'une boutique, caisse, cadeau). Rien de nouveau n'a été généré.
- Rien ne se charge avant le premier toucher de l'écran. Tout se tait quand le micro écoute ou que la page est cachée, et baisse sous une voix.
- `FONTAINES` donne la place de la fontaine et sa force, par ville. Le réglage « Musique » (`chatter_musique`) coupe la musique, « Sons » coupe les bruits ; celui qui avait déjà coupé les sons commence sans musique.
- **Avant une vente** : la licence de la musique Suno reste à vérifier. Les bruits sont bons : refaits avec l'offre payante d'ElevenLabs le 29/11 (voir `outils/itch/LISEZMOI.md`).

## Une langue du joueur de plus (le turc, pour Montmartre)

- `AIDES` dans `jeu.js` : les langues proposées à « Je parle ». `POUR` : celles qui ne sont traduites que pour certaines langues à apprendre (`tr: ['fr']`) ; l'accueil ne propose alors que celles-là, et le bouton des réglages n'apparaît que là.
- Pour ouvrir une autre ville aux joueurs turcs : une colonne « Aide en turc » dans ses `histoires/*.md` et `'tr'` dans sa ligne de `VILLES` (`atelier/chapitres.py`), les clés `tr` de `histoires/<ville>-1.json`, la traduction dans `langues/maison/<ville>.json` (et `aides`), puis la langue dans `POUR`. Un texte absent s'affiche en anglais.
- Tout nouveau texte des trois `interface.json` doit avoir sa clé `tr`.
- Les pays (`langues/chapitres/interface.json`) sont écrits en turc avec leur terminaison (« Türkiye'den ») ; dans les répliques, `{ülke} geliyorum`. `dabord` place un pays en tête de liste pour les joueurs de cette langue.
- « vous » est rendu par « siz », « tu » par « sen ».

## Istanbul (turc, un seul niveau)

- Niveau intermédiaire, annoncé par `SEUL` dans `jeu.js`. Textes : `histoires/istanbul-<n>.md` et `istanbul-<n>-bavardages.md`, deux chapitres. Aides : anglais et français ; avec l'aide en espagnol, le chapitre s'affiche en anglais.
- Le chapitre fait distinguer -di (vu) et -miş (entendu dire) : ne pas « simplifier » l'un en l'autre dans une réplique, les erreurs proposées en dépendent. Le chapitre 2 y ajoute le discours rapporté : « görmediğini » (pas vu) contre « açmadığını » (pas ouvert) change la suite.
- Le mot à mot (`istanbul-mots.md`) a une entrée par forme avec ses suffixes ; un mot et ce qui suit son apostrophe (« Belkıs'a ») font un bloc. Minuscules turques : İ donne i, I donne ı (`minuscules` dans `chapitres.py`, `clef` dans `apprendre.js`).
- `node nouveau/atelier/essais/comprendre.mjs` vérifie que le micro reconnaît chaque réponse des deux chapitres.
- Ni voix (décision de l'utilisateur, 24/12) ni maison : `MAISONS` ne connaît pas la ville, et aucune mission ne donne de meuble.

## Les stands, les quartiers et les activités (Édimbourg seulement, essai du 26/12)

- **`moteur/quartiers.js`** (QU) pose les stands, ferme ou ouvre les chemins et fait passer d'un quartier à l'autre. **`moteur/metiers.js`** (ME) joue les activités. Une ville les a si elle est dans `AVEC` (`quartiers.js`) ; les autres villes ne chargent rien de plus.
- **`villes/<ville>/quartiers.json`** : stands, passages, habitants en plus, quartiers (canards, fleurs, arrivée, sortie). Le format est expliqué en tête de `quartiers.js`.
- **`langues/metiers/<ville>.json`** : tous les textes, en triplets [langue apprise, français, espagnol], et l'interface en trois langues. `gens` donne un modèle provisoire aux habitants ajoutés ; une fiche du même nom dans `personnages/` passe devant.
- **Un quartier est une petite ville** : `villes/edi_riviere`, `villes/edi_parc` (`atelier/edi_riviere.py`, `edi_parc.py`, aides communes dans `quartier.py`). Il se charge seulement quand on y entre. Moins de 150 000 triangles chacun.
- **Les stands** : `atelier/stands.py` vers `maisons/stands/`, moins de 3 000 triangles l'un, dessinés seulement quand ils sont à l'écran. Pas besoin de recuire la ville pour en déplacer un.
- **L'avancée** est dans le sac de la ville (`chatter_sac_<ville>`, clé `metiers`) : `fois` par activité, `vu` pour les annonces et les chemins.
- **Liens directs** : `#edimbourg-maquette-jour-riviere` et `#edimbourg-maquette-jour-parc`.
- **Essai** : `atelier/essais/metiers.js` joue les cinq activités sur trois niveaux, avec des erreurs exprès (`TEL=390x664` pour un téléphone).
- **Pour une autre ville** : l'ajouter à `AVEC`, écrire son `quartiers.json` et son `langues/metiers/<ville>.json`. Les indices de la poste suivent l'ordre des boutiques de gauche à droite (`livrer.lieux`). `installer` et `livrer` de `metiers.js` nomment encore des repères et des habitants d'Édimbourg : à sortir dans les données.

## Limites connues

- La caméra regarde toujours vers le fond : l'arrière des objets a été retiré pour alléger. Ne pas la faire tourner sans refaire `ranger.py`.
- Il faut un navigateur avec `DecompressionStream` (Safari 16.4 et plus).
- Voix : à Édimbourg, les répliques reprises du jeu d'origine ont leur voix (`../audio/en/`, offre qui permet la vente ; le joueur est toujours muet). Au niveau « Je débute », tous les habitants parlent à Montmartre (`../audio/fr/`) et à Édimbourg sauf Mrs Patel ; à Coyoacán (`../audio/es/`), Lupita, Meche, Don Leo et Juárez aux deux niveaux, Maya au premier. **Depuis le 25/12, les répliques muettes de toutes les villes se font avec Gemini**, chapitres 1 d'abord : `../outils/voix/CASTING.md`, à la fin. Aucune synthèse du navigateur. `atelier/chapitres.py` retrouve seul l'enregistrement d'une réplique dont le texte est identique.
- Stockholm (suédois) : seuls les habitants ont une voix (`../audio/sv/`). Les phrases du joueur restent écrites, avec leur prononciation (décision de l'utilisateur, 24/12) ; quand un habitant dit la même phrase, son enregistrement sert aussi à l'oreille du joueur. Pas de maison à meubler.
- three.js r170 (licence MIT) est copié dans `moteur/lib/`. Polices : Google Fonts, licence OFL.

## Perugia (italien, un seul niveau)

- Ville `perouse`, langue `it`, trois chapitres, aides français, anglais et espagnol. Textes : `histoires/perouse-<n>.md`, `-bavardages.md`, et `perouse-mots.md` pour le mot à mot. Un mot élidé et ce qui suit font deux mots (« l' » puis « altra ») ; « c'è », « dov'è » et « com'è » ont leur entrée.
- `{paese}` : le pays du joueur avec sa préposition (« Vengo {paese}. » donne « Vengo dalla Francia. »).
- Les clés des objets à toucher sont les mots italiens (`PEROUSE` dans `objets.js`).
- Recuire : `cuire.py perouse`, `ranger.py`, `rendu.py perouse jour|soir`, `lumiere.py`, comme les autres villes.
- Pas de voix, pas de maison.

## Paraty (portugais du Brésil, un seul niveau)

- Ville `paraty`, langue `pt`, trois chapitres, aides français, anglais et espagnol. Textes : `histoires/paraty-<n>.md`, `-bavardages.md` et `paraty-mots.md`. « Você » partout, « o senhor / a senhora » pour les plus âgés.
- `{lugar}` : le pays du joueur avec sa préposition (« Sou {lugar}. » donne « Sou da França. »).
- `noir` (0 à 1), dans une étape ou comme pas d'histoire `{"noir": .5}` : les lampes et les fenêtres de la ville s'éteignent. L'enseigne HOTEL reste allumée jusqu'à 0,97.
- `signal` (un nombre) : la lampe au loin envoie autant d'éclairs, puis recommence jusqu'à la fin de l'étape. Sa place est `signal: [x, y, z]` dans `decor.json`, à remettre après une recuisson.
- `"lune": "pleine"` dans `ville.json` : pleine lune au lieu du croissant.
- Les prix sont multipliés par dix (`monnaie` dans `langues/boutique.json`).
- Recuire : `cuire.py paraty`, `ranger.py`, `rendu.py paraty jour|soir`, `lumiere.py`, comme les autres villes.
- Pas de voix, pas de maison.

## Suzhou (chinois avec pinyin, un seul niveau)

- Ville `suzhou`, langue `zh` (mandarin, caractères simplifiés), trois chapitres, aides français, anglais et espagnol. Textes : `histoires/suzhou-<n>.md`, `-bavardages.md` et `suzhou-mots.md`.
- **Le chinois n'a pas d'espaces** : à chaque caractère, on prend le plus long mot de `suzhou-mots.md` (douze caractères au plus). `atelier/chapitres.py` et `moteur/apprendre.js` font la même coupe : changer l'un, c'est changer l'autre.
- **Le pinyin n'est jamais écrit à la main dans les chapitres** : `chapitres.py` le compose avec la colonne « Se lit » du lexique et le tableau « Selon la phrase » (`SELIT = '*'` : montré avec toutes les langues d'aide). Une erreur de pinyin se corrige donc dans `suzhou-mots.md`. Pour les magasins, il est dans `langues/boutique.json`, sous `zh_lit`.
- `{国}` : le pays du joueur (« 我从{国}来 », « Wǒ cóng {国} lái »).
- **Polices** : seuls les caractères utilisés sont livrés. Après tout nouveau texte chinois, relancer `python atelier/polices.py <NotoSansSC[wght].ttf> <MaShanZheng-Regular.ttf>` (fonttools, brotli et pypinyin), sinon un caractère peut manquer.
- **Micro** : `moteur/comprendre.js` compare des syllabes sans les tons (`langues/syllabes-zh.json`), car la reconnaissance écrit souvent un autre caractère du même son.
- Recuire : `cuire.py suzhou`, `ranger.py`, `rendu.py suzhou jour|soir`, `lumiere.py`, comme les autres villes. `ranger.py` baisse les lanternes le soir (1,3), sinon elles virent au rose.
- Pas de voix, pas de maison.

## Onomichi (japonais avec romaji, un seul niveau)

- Ville `onomichi`, langue `ja`, aides français, anglais et espagnol. Textes : `histoires/onomichi-1.md`, `-bavardages.md` et `onomichi-mots.md`. Le japonais y est écrit comme dans un livre pour débutant : peu de kanji, un espace entre les groupes de mots.
- **Même méthode que Suzhou** : le plus long mot du lexique, douze caractères au plus (`serre()` dans `atelier/chapitres.py` et dans `moteur/apprendre.js`) ; les romaji sont composés avec la colonne « Se lit » et le tableau « Selon la phrase », jamais écrits à la main dans un chapitre. は se lit « wa » dans une phrase ; un kana montré seul à toucher se lit comme une lettre (« ha »). Magasins : `ja_lit` dans `langues/boutique.json`, prix en centaines de yens.
- **Polices** : après tout nouveau texte japonais, relancer `python atelier/polices_ja.py <MPLUSRounded1c-Bold.ttf> <MPLUSRounded1c-ExtraBold.ttf> <YujiBoku-Regular.ttf>` (fonttools, brotli), sinon un kanji peut manquer. Une ville japonaise a sa propre police : les mêmes caractères se dessinent autrement en chinois.
- **Micro** : `moteur/comprendre.js` ramène tout à des sons (`mores()`) : kanji ou kana, chiffres, voyelles longues ou courtes. Un kanji que le micro écrit et qui n'est ni dans le lexique ni dans `AUTRES` se compare mal : l'ajouter à `AUTRES`.
- **Chapitres réservés aux acheteurs** : `PRIVE=<dossier rangé comme le dépôt> python atelier/chapitres.py` lit et écrit dans ce dossier les chapitres absents du dépôt, avec leur lexique `<ville>-mots-prive.md` ; même variable pour `polices_ja.py`.
- Recuire : `cuire.py onomichi <dossier> 10`, `ranger.py`, `rendu.py`, `lumiere.py`, comme les autres villes.
- Un dessin propre à un chapitre peut être livré avec son déroulé, sous `dessins` (nom → SVG).
- Pas de voix pour l'instant, pas de maison.

## Wrocław (polonais, un seul niveau)

- Ville `wroclaw`, langue `pl`, un chapitre complet, aides français, anglais et espagnol. Textes : `histoires/wroclaw-1.md`, `wroclaw-1-bavardages.md` et `wroclaw-mots.md`.
- **Voix** : 38 répliques reprises telles quelles de l'ancien jeu (`audio/pl/`). `chapitres.py` les retrouve par « qui|texte » : changer un mot d'une de ces répliques la rend muette.
- `{kraj}` : le pays du joueur, avec sa préposition (« Jestem {kraj} », « Jestem z Francji »), et `pays.pl_nom` pour les boutons où on le choisit.
- **Le nom change de fin** : dans `langues/boutique.json`, un objet polonais a une quatrième forme, l'accusatif, employée par `{acc}` (« Poproszę {acc} »).
- `ł` compte comme `l` au micro (`moteur/comprendre.js`).
- Recuire : `cuire.py wroclaw`, `ranger.py`, `rendu.py wroclaw jour|soir`, copier le `wroclaw.json` obtenu dans `villes/wroclaw/decor.json` avec `"lumiere": {}`, puis `lumiere.py` jour et soir.
- Pas de maison.

## Une langue pour grand débutant (Stockholm)

- **« Se lit »** : une sixième colonne dans `../histoires/stockholm-1*.md` donne la prononciation écrite pour un francophone. `SELIT` dans `atelier/chapitres.py` dit pour quelle langue d'aide elle vaut ; le jeu ne l'affiche que dans cette langue. Même méthode pour une autre ville : ajouter la colonne et une ligne à `SELIT`.
- **Réécouter** : `#redire` sur la bulle rejoue la réplique lentement, puis normalement au deuxième appui ; l'oreille des réponses fait l'inverse, car on n'a pas encore entendu la phrase (`oreille()` et `voix(fichier, lent)` dans `jeu.js`).
- **Un seul niveau** : `SEUL` dans `jeu.js` donne le niveau d'une ville qui n'en a qu'un (0 pour le suédois) ; l'accueil affiche alors une phrase à la place du choix.
- **La neige** : `"air": "neige"` dans `ville.json`.
- **Les chapitres suivants** : `../histoires/stockholm-<n>.md`, écrits à partir des mots déjà connus et d'une trentaine de nouveaux, chacun repris au moins trois fois. Un seul lexique pour tous, `stockholm-mots.md`. Le chapitre 2 n'a pas coûté de crédit : 28 phrases reprennent un enregistrement du chapitre 1, dont 7 découpées dans une phrase plus longue (voir `outils/voix/CASTING.md`) ; les autres se lisent.

### Retenir ce qu'on entend (`moteur/apprendre.js`)

Ce module ne s'allume que dans une ville qui a un mot à mot : Stockholm, et depuis le 25 décembre Édimbourg, Coyoacán et Montmartre (trois chapitres chacune), Istanbul (deux chapitres), Perugia, Paraty et Suzhou (trois), Wrocław (un). Rien ne coûte de crédit : il réutilise les répliques et les voix du chapitre.

- **Le mot à mot** : `../histoires/<ville>-mots.md`, un tableau « Mots » (mot, puis son sens dans chaque langue d'aide de la ville ; prononciation en plus pour Stockholm), un tableau « Selon la phrase » s'il en faut un, et un tableau « Remarques » (une règle en une ligne). Une entrée peut avoir jusqu'à quatre mots (« s'il vous plaît ») : la plus longue gagne. Un mot survolé ou touché dans la bulle s'ouvre ; dans les réponses, seulement au survol. `atelier/chapitres.py` range dans chaque `langues/chapitres/<ville>-<n>.json` les seuls mots de ce chapitre et s'arrête si un mot d'une réplique manque. Les prénoms sont dans `NOMS`.
- **Le sens de la phrase, pas celui du dictionnaire** (règle née d'une erreur vue par l'utilisateur le 25 décembre : « till = jusqu'à » quand Tom met le joueur à la caisse) : le sens affiché doit être celui que le mot a dans la phrase touchée. Trois façons de faire, de la plus simple à la plus fine : donner ce sens-là dans « Mots » si le mot n'en a qu'un dans le jeu ; ajouter l'expression entière (« take your time », « hay que », « tout de suite ») ; ou, pour un mot qui change de sens d'une phrase à l'autre, une ligne dans le tableau facultatif « Selon la phrase » : mot, bout de phrase où il change (en minuscules, « ^ » pour le début de la phrase), puis ses sens. La première ligne qui convient gagne ; `chapitres.py` s'arrête si un bout de phrase n'est plus dit par personne.
- **Relire les sens** : `python3 nouveau/atelier/essais/sens.py <ville>` liste les mots dont le sens ne se retrouve pas dans la traduction de la phrase, et `sens.py <ville> mot, mot` montre un mot dans toutes ses phrases. À faire pour chaque chapitre nouveau. Ce qui reste dans la liste est surtout de la grammaire. Puis `node nouveau/atelier/essais/mots.js <ville>` touche chaque mot de chaque réplique dans le jeu, au format téléphone (environ 12 s par chapitre) : l'aide doit s'ouvrir et rester entière dans l'écran.
- **Les phrases à retrouver** : `rappels` dans `histoires/<ville>-<n>.json`, `{réplique: [mots en trop]}`, ou `[autres répliques]` si la phrase est trop courte pour être démontée. Le joueur touche les mots dans l'ordre, ou dit la phrase au micro ; « Voir la phrase » donne la réponse. Ne demander que des phrases déjà lues une fois. Seule compte une réplique du joueur écrite seule dans `suite` : celle d'un `dis` ou la première d'un `choix` se choisit déjà (`chapitres.py` le vérifie).
- **Le voile** : la traduction d'un habitant se cache quand tous ses mots ont été vus deux fois (`SUS`) ; on la touche pour vérifier.
- **Les sept bougies** : le pas `{"revoir": 1}` les ouvre dans l'histoire, puis un bouton rond reste en haut à droite. Les phrases viennent de `cartes`, les plus utiles d'abord. Une phrase sue revient après 1, 3, 7, 14 puis 30 jours ; une phrase manquée, le lendemain.
- **Réglage** : « Phrases à retrouver : oui / non » coupe les rappels et le voile. La scène sans aide n'a rien de tout cela.
- **Ce qu'on sait faire** : `sais` dans `histoires/<ville>-<n>.json`, quatre capacités par langue d'aide, montrées en tête de la carte de fin (`bilan()`).
- Textes : `langues/apprendre.json` (français, anglais, espagnol, turc). Habillage : `apprendre.css`. Mémoire du joueur : `chatter_appris_<ville>`.
- L'essai `atelier/essais/chapitres.js` répond aussi à ces panneaux (`JEU.attendu` donne le bon bouton) et se trompe exprès une fois sur trois.

**Pour une autre ville** : écrire son `<ville>-mots.md`, ajouter `rappels` et `sais` à ses histoires, relancer `chapitres.py`. `cartes` et le pas `revoir` (les bougies) sont facultatifs. Les sept bougies sont un décor suédois : dessiner autre chose (`FENETRE`) ailleurs.

## Le micro

Mêmes réglages que le jeu actuel : `../config.js` (clé publique) et la fonction `supabase/functions/ecoute`, qui garde la clé ElevenLabs. Servir donc **le dépôt entier** (`npx http-server .`) et ouvrir `/nouveau/`. Sans `config.js`, ou avec `?local`, le bouton du micro n'apparaît pas et on touche les réponses. Essais sans crédits : `atelier/essais/comprendre.mjs`, `atelier/essais/micro.js` et `atelier/essais/reserve.js`.

- **Quand le service refuse** (crédits épuisés, panne, 400 phrases par jour dépassées), le jeu demande au joueur de redire sa phrase et la reconnaissance du navigateur prend la suite aussitôt, sans nouvel appui et sans rien coûter (`moteur/navigateur.js`). Le joueur lit alors que sa phrase passe par Google, Microsoft ou Apple. La panne se retient le temps de l'onglet, une heure au plus, puis le service est réessayé.
- Brave coupe cette reconnaissance et Firefox téléchargerait 140 Mo : là, le bouton du micro disparaît le temps de la panne et on touche les réponses. Sur certains iPhone sous iOS 27, la reconnaissance de Safari démarre sans jamais rien entendre ([défaut ouvert chez Apple](https://bugs.webkit.org/show_bug.cgi?id=321436)) : après trois essais muets, le micro se met aussi en pause.
- **Nouvelle langue** : ajouter son code dans `PAYS` (`moteur/navigateur.js`) et ses règles dans `moteur/comprendre.js`.
- **Quel service** : la fonction `ecoute` essaie Cloudflare, Google, puis ElevenLabs, selon les clés posées dans les secrets Supabase. Conditions et étapes : `supabase/LISEZMOI.md`. Essai : `node outils/tests/ecoute_services.mjs`.

## La partie sauvegardée en ligne

- `moteur/sauvegarde.js` est le seul à s'en occuper. Le reste du jeu écrit dans `localStorage` sans rien savoir : ce module relit les clés toutes les 20 secondes et quand la page se cache, date celles qui ont changé, et les envoie. `index.html` l'appelle avant `jeu.js`, pour poser ce qu'un autre appareil a joué (2,5 s d'attente au plus).
- **Une clé nouvelle qui fait partie de la partie** (et pas d'un réglage de l'appareil) : l'ajouter à `GARDEES`, sinon elle ne part pas. La ville est toujours à la fin du nom.
- **Le code** (12 signes) naît à la première étape réussie. Il s'affiche dans « Ma partie », à l'accueil et dans les réglages, avec un lien `…/play/#partie=CODE` qui demande avant d'ouvrir. Un rappel passe une fois, après trois étapes. Textes : `langues/sauvegarde.json`.
- **Deux appareils** : la dernière écriture gagne, clé par clé ; les meubles s'additionnent. Quand on ouvre un code sur un appareil qui a déjà sa partie, chaque ville vient de la plus avancée des deux.
- **Côté Supabase** : `supabase/sql/parties.sql`, installation dans `supabase/LISEZMOI.md`. Tant que le fichier n'y est pas collé, les boutons ne s'affichent pas. La démo d'itch.io n'a pas de réglage Supabase : pas de sauvegarde en ligne là-bas.
- **Limite** : ouvrir un code sur un appareil qui avait déjà le sien laisse l'ancienne copie en ligne ; elle n'est pas effacée, un autre appareil peut s'en servir.
- **Essai** : `node nouveau/atelier/essais/sauvegarde.js` (deux navigateurs et un PostgreSQL d'essai, environ 1 min, mode d'emploi en tête du fichier).

## Les villes achetées

- `moteur/acheter.js` sait quelles villes sont ouvertes (`chatter_achats`), affiche le bouton d'achat à la fin du chapitre 1 et reçoit le retour de la boutique (`#achat=…`). Il s'appelle après `sauvegarde.js`, dont il utilise le code de partie. Réglages : clé `boutique` de `config.js` ; mode d'emploi : `boutique/LISEZMOI.md`.
- **« Le chapitre 1 est gratuit… »** (demande de l'utilisateur, 26/12) : clé `gratuit` de `langues/chapitres/interface.json`, à l'accueil et à la fin du chapitre. Le texte dit « pas encore en vente » tant que `visible` est à `false`.
- **Une ville nouvelle à vendre** : l'ajouter à `boutique/textes.js`, à `VILLES` de `supabase/functions/boutique/index.ts` et aux images de `boutique/img/`.

## Mettre en ligne

- Le site laisse le navigateur garder un fichier dix minutes. `index.html` fait donc vérifier les modules et les textes à chaque chargement : une correction arrive dès le premier rechargement, jamais à moitié. **Nouveau module dans `moteur/` : l'ajouter à la liste de `index.html`** (`node nouveau/atelier/essais/fraicheur.mjs` le vérifie).
- `moteur/reseau.js` redemande trois fois un fichier du jeu qui n'arrive pas (503 vus deux fois en essayant le site) ; si c'est un module, `index.html` recharge la page, trois fois au plus.

Sur le site : il suffit que `nouveau/` soit sur `main` ; le jeu s'ouvre à **https://hadrienbasch.com/chatterville/play/** (page de présentation : https://hadrienbasch.com/chatterville/).

- Cette adresse est une petite page du dépôt `hbasch.github.io` (`chatterville/play/index.html`) : elle prend `nouveau/index.html` à chaque visite et l'affiche avec `<base href="/petite-ville/nouveau/">`. Rien à recopier quand le jeu change, mais **`nouveau/` ne doit être ni déplacé ni renommé** sans changer cette page.
- L'ancien lien `/petite-ville/nouveau/` mène à la nouvelle adresse et garde la ville (`#paris-gouache-soir`).
- À cause de `<base>`, un lien ou un `replaceState` en `'#…'` seul partirait vers l'ancienne adresse : écrire `location.pathname + location.search + '#…'`.

Pour une page claude.ai :

`sh nouveau/atelier/publier.sh <dossier de sortie>` prépare une copie sans l'atelier, avec les modèles 3D dans un seul fichier `personnages/modeles.json` (certains hébergeurs refusent les `.glb`).

## La maison

- `moteur/maison.js` fait tout (entrer, placer, album, parler à l'hôte et à Maya, potager) ; `jeu.js` lui passe la main quand `MA.actif()`. Pour ouvrir une maison dans une autre ville : l'ajouter à `MAISONS` (porte sur la place, étape où l'histoire loge le joueur, objets du départ), puis `maisons/<ville>/` avec `plan.json` (zones, murs, places des gens, place idéale de chaque meuble), `langues/maison/<ville>.json` et un module d'atelier comme `grenier.py`, `azotea.py` ou `loge.py`.
- **Gagner un meuble** : un pas `{maison, nom, recit}` dans `histoires/<ville>-1.json`. La maison y lit seule la mission, la dernière réplique du joueur avant le gain et le don ; un objet absent de l'histoire se gagne au potager (`prix` d'une plante) ou avec Maya.
- **Un nouveau meuble** : une fonction dans `atelier/meubles.py` (un gris pur sur `tissu` ou `peinture` = partie que le joueur peut teindre), sa taille dans `F` de `maison.js`, son nom dans `langues/maison/<ville>.json` (avec deux phrases s'il ne vient pas d'une mission ; `modele` si la ville a sa propre forme, comme le catre ou le matelas).
- **Refaire les fichiers 3D** (environ 1 min 30) : dans `atelier/`, `python cuire.py meubles <dossier> 48` puis `python ranger.py <dossier> meubles <sortie>` vers `maisons/meubles/` ; de même `grenier`, `azotea`, `loge` et `arthur` (24) vers `maisons/edimbourg/`, `coyoacan/` et `paris/`, avec par exemple `grenier-decor.json` (renommé `decor.json`) et les trois `grenier-*-lumiere.png`.
- Les zones interdites aux meubles (poêle, trappe, porte, bacs) sont dans `pris` de `plan.json`, à changer si le décor bouge.
- **Déménager** : `suite` dans `MAISONS` (chapitre, étape, dossier, porte). À Édimbourg, la fin du chapitre 2 ouvre la maison d'Arthur (`atelier/arthur.py`, `maisons/arthur/`, mêmes mesures que le grenier) : les meubles posés suivent, ceux qui ne tiennent plus sont replacés ou reviennent dans la réserve. Cuisson : `python cuire.py arthur <dossier> 24`, puis `ranger.py`.
- **La maison suit l'histoire** : `apres` dans `langues/maison/<ville>.json` remplace des textes à partir d'une étape `[chapitre, étape]` (à Montmartre, Rosa passe au « tu » après le chapitre 2) ; `chat` dans `plan.json` fait venir le chat de l'histoire (`des` : à partir de quelle étape).
- Mémoire du joueur : `chatter_maison` (objets gagnés par ville, écrit aussi par les chapitres) et `chatter_chezmoi_<ville>` (places, couleurs, potager).

## Les magasins, l'argent et les chats

Deux magasins par ville, ouverts dès le début : les affaires de chat (`maisons/epicerie/`) et le bazar, habits et objets de maison (`maisons/bazar/`). On entre par la façade, à côté du petit panneau. Liens directs : `#edimbourg-maquette-jour-magasin1` et `-magasin2`.

| Ville | Affaires de chat | Bazar |
| --- | --- | --- |
| Édimbourg | MARKET, Mrs Baird | Fiona Gifts, Fiona |
| Coyoacán | Mercado, Don Chucho | Artesanías, Doña Pilar |
| Montmartre | FROMAGERIE, M. Fournier | LIBRAIRIE, Mme Vidal |
| Istanbul | Manav, Kemal Bey | Antika, Pertev Bey |
| Perugia | Alimentari, Signora Pina | Cartoleria, Fiamma |
| Paraty | Mercadinho, Dona Neide | Ateliê da Flora, Flora |
| Suzhou | 小卖部 (Xiǎomàibù), 陈阿姨 | 灯笼店 (Dēnglong diàn), 小梅 |
| Onomichi | ひなた商店 (Hinata shōten), ひなたさん | ねこの店 (Neko no mise), さくら |
| Wrocław | Koci Kąt, Pani Zofia | Butik, Pani Ewa |
| Stockholm | MARKNAD, Gunnar | Presenter, Astrid |

- **Modules** : `achats.js` (catalogue, prix, argent, sac, phrases), `boutique.js` (les magasins ; même forme que `maison.js`, `jeu.js` choisit l'un ou l'autre par `MA`), `chats.js` (nourrir, adopter, suivre), `minou.js` (squelette et attitudes), `sac.js` (panneau et habits portés). Mise en page : `boutique.css`.
- **Textes** : tout est dans `langues/boutique.json`, une seule table pour les cinq langues ; elle sert à la fois de langue apprise et de traduction. `{le}`, `{un}`, `{prix}`, `{c}` se remplacent, avec une majuscule si le nom entre accolades en a une. `lit` : la prononciation du suédois.
- **Argent** : 5 unités par mission atteinte, dans tous les chapitres ; rejouer un chapitre n'en enlève pas. Les sommes remises par l'histoire s'y ajoutent (`PRIMES` dans `achats.js`, à compléter si un nouveau chapitre donne de l'argent). Une unité vaut £1, 1 €, ou 10 pesos, lira, couronnes (`monnaies`). On en gagne aussi en aidant au magasin (4 clients, 4 à 8 unités) et parfois grâce à un chat.
- **Acheter** : demander le prix, l'entendre en toutes lettres, choisir la couleur, donner la somme exacte en pièces. Un objet de maison arrive dans la réserve de la maison ; un habit se porte tout de suite ; le reste va dans le sac.
- **Chats errants** : 3 par place, 4 à Istanbul (`ERRANTS` dans `chats.js`). Trois cœurs, puis on demande au chat de vivre avec soi et on lui choisit un nom. Il suit le joueur sur la place et dans les magasins (`suite`), et vit dans la maison. On reçoit trois paquets de croquettes une fois par ville (`OFFERT` dans `achats.js`) : de quoi adopter un premier chat sans rien acheter. Un cœur flotte au-dessus des chats errants, le nom au-dessus d'un chat adopté (`etiquettes`), et un conseil explique l'adoption une fois par ville (`conseil` dans `boutique.json`). Essai de toutes les villes et de tous les chapitres : `node nouveau/atelier/essais/chats.js`. Il a faim chaque jour, sans jamais tomber malade ni partir. Les chats de l'histoire sont à part.
- **Mémoire** : `chatter_sac_<ville>`. Istanbul, Stockholm, Perugia, Paraty, Suzhou, Onomichi et Wrocław n'ont pas de maison : on n'y vend pas de meubles.
- **Fabrication** : `atelier/chats.py` (modèle et sept robes, dont le roux de Misse), `atelier/achats.py` (objets, puis `cuire.py` et `ranger.py`), `atelier/magasin.py`, `epicerie.py`, `bazar.py` (intérieurs). Aucune voix, aucun crédit dépensé.
- **Essai** : `node nouveau/atelier/essais/magasins.js [ville] [niveau] [aide]`, environ 1 min 20 par ville ; `TOUT=1` achète tout.
