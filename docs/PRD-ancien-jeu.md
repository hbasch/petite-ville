# Chatterville : document maître (PRD)

> **Lecture obligatoire.** Toute personne ou toute IA (Claude, Gemini, Codex, autre) qui touche à ce dépôt lit ce fichier **en entier avant de commencer**, puis `CLAUDE.md`, `FICHE-REPRISE.md` et `CHANTIERS.md`.
> Ce document décrit **le jeu tel qu'il est** (mécaniques en place) et **les règles qui ne se discutent pas**. Il fait foi.
> En cas de contradiction : une décision **datée et plus récente** dans `FICHE-REPRISE.md` l'emporte, et on corrige ce fichier dans la même séance.
> Toute nouvelle mécanique, tout retrait et toute décision de l'utilisateur sont reportés ici **avant la fin de la séance**.

*Version du 6 décembre 2026. Base de code : la **v1**, à la racine du dépôt (voir § 9).*

---

## 1. Le produit en bref

- **Quoi** : un jeu web pour apprendre une langue en **vivant dans une petite ville en 3D** et en parlant à ses habitants, au toucher ou au micro.
- **Pour qui** : des débutants adultes (de A0 à B1), francophones d'abord.
- **Où** : dans le navigateur, **pensé pour le téléphone** (iPhone et Safari en priorité ; l'appareil de test est un iPhone 13 mini). Pas d'appli à installer pour l'instant.
- **Le ton** : pâte à modeler, chaleureux, caméra façon Animal Crossing. Côté récit, la référence est Kingdom Come: Deliverance : on part de rien, chaque action a un sens dans l'histoire, et on ne peut pas échouer.
- **Modèle économique** (décidé le 8/12) : pas d'abonnement, pas de publicité ; début de chaque ville gratuit, puis achat unique ; l'univers continue ensuite avec d'autres histoires vendues à part. Historique : Piste d'origine : freemium avec abonnement annuel d'environ 10 €. Piste étudiée le 8/12 : début gratuit, achat unique par ville, abonnement plus tard (voir `FICHE-REPRISE.md`).
- **En ligne** : https://hbasch.github.io/petite-ville/ (GitHub Pages, branche `main`).

## 2. Principes non négociables

1. **Chaque action raconte quelque chose.** Pas de corvée de collection sur le chemin de l'histoire. Les collections restent libres, à côté.
2. **On ne peut pas échouer.** Une erreur est reprise gentiment par le personnage (« Nie, nie. Rogalik! », « Sorry? »), puis on réessaie.
3. **Comprendre avant de parler.** On entend d'abord, on répond en touchant un geste, un objet ou une phrase, et le micro reste toujours facultatif.
4. **Pas de voix robot.** Une réplique sans enregistrement reste **muette** (décision du 4/12).
5. **Le niveau est un réglage, pas une étape** : la même histoire pour tous, seules les phrases changent.
6. **Fluide sur iPhone avant d'être beau sur PC.** On ne coupe pas le rendu à l'aveugle : on mesure d'abord (`?bench`, § 8).
7. **Valider avant de dépenser** (voix ElevenLabs, Meshy, longues générations) : les textes et l'angle sont validés par l'utilisateur, puis on fait **une seule prise**.

## 3. Langues, villes, histoires

| Langue apprise | Ville | Monnaie | Histoire | Interface | Méthode |
|---|---|---|---|---|---|
| Anglais (`t=en`) | **Édimbourg** | £ | « La maison d'Arthur » : héritage, faux document, enquête en 7 chapitres | français, polonais, espagnol, portugais, italien, allemand ou anglais (`i18n/`) | dialogues à choix, micro, traduction |
| Polonais (`t=pl`) | **Wrocław** | zł | « La valise perdue » : volontairement simple, une journée par épisode | **anglais** (traductions en anglais ou en français) | TPR/ALG : réponses par gestes et objets, polonais écrit caché par défaut |

- **Les mêmes personnages dans les deux villes** (mêmes modèles 3D) : Tom, Maya, Rosa, Leo, Mr Okafor, Mr Pemberton, Sam, PC Jones, Fiona, Mrs Brodie. Leur rôle change selon la ville.
- **Le résumé complet des deux histoires**, avec ce qui est fait et ce qui reste à écrire, est dans `HISTOIRES-RESUME.md`. Les scripts de référence sont dans `HISTOIRE-DOC.md` (Édimbourg), `HISTOIRE-POLONAIS.md` et `HISTOIRE-POLONAIS-JOUR2.md` (Wrocław).
- **État** :
  - Édimbourg : chapitres 1 et 2 jouables ; le 3 est écrit, les 4 à 7 sont en brouillon.
  - Wrocław : jours 1 et 2 jouables et voisés ; le jour 3 (l'adresse de Babcia, ul. Kuźnicza 7) est à écrire.
- **Place** : la rue courbe est la place par défaut ; une place ronde façon v2 existe à l'essai (`?place=ronde`), plus lourde à dessiner (voir `FICHE-REPRISE.md`, 6/12).
- Le choix de la ville se fait avec `?pays=gb|pl` ou selon la langue choisie au départ. Une ville « Petite Ville » neutre existe encore (`fr`).

## 4. La boucle de jeu

1. On arrive en ville (en train) et l'histoire du jour commence.
2. Un **objectif** s'affiche en haut de l'écran et un **repère** montre où aller.
3. On marche (joystick ou toucher au sol) jusqu'à un personnage ou un lieu, puis on touche son étiquette.
4. On **parle** : la réplique est lue avec sa voix si elle existe, et on choisit une réponse (en touchant ou au micro).
5. L'histoire avance : légendes, cartes de chapitre, nouveaux mots.
6. Le soir, l'écran des mots de la journée s'affiche, puis la nuit passe et l'épisode suivant commence.
7. Entre les épisodes, on se promène librement : chats, pièces, collection, boutique, cartes postales, quête du jour.

## 5. Les mécaniques en place (v1)

### 5.1 Se déplacer et regarder
- **Caméra à la troisième personne façon Animal Crossing** : angle et distance fixes, suivi doux. Le joueur ne bouge pas pendant un dialogue. La première personne est abandonnée (`?cam=fp` reste pour comparer).
- **Joystick** sur téléphone, flèches et ZQSD/WASD sur PC, toucher le sol pour s'y rendre. Toucher un personnage ou un lieu à distance y conduit le joueur, puis lance l'action.
- **La place** est une rue courbe, « déroulée » face à la caméra, avec ses boutiques autour. Chaque ville a son décor :
  - Édimbourg : cabine rouge, château, café, pharmacie, mairie ;
  - Wrocław : Rynek aux façades colorées, pavés de granit, fontaine au grand krasnal, ratusz et son horloge astronomique, lanternes à gaz, bar mleczny, Maluch.
- **Intérieur de la boulangerie** (service, s'asseoir à une table en touchant une chaise).
- **Heure réelle** : la lumière suit l'heure du téléphone (jour, soir, nuit, étoiles). On peut la changer au curseur dans le menu de l'heure.
- **Noël** : sapin et marché de Noël du 1er décembre au 6 janvier, automatiquement (`?noel` pour forcer).

### 5.2 Parler (dialogues)
- **Boîte de dialogue** : qui parle (nom avec une description qu'on retient, comme « Maya · l'étudiante au sweat vert »), la réplique, sa traduction, et 2 à 4 réponses.
- **Réécouter** la réplique ; **traduction** affichable, visible d'office en A0 et A1.
- **Micro** :
  - l'enregistrement part par la fonction Supabase `ecoute` vers la reconnaissance vocale d'ElevenLabs, qui garde la clé côté serveur ; repli sur la reconnaissance du navigateur ;
  - la comparaison est indulgente (terminaisons, petits mots, synonymes) ;
  - si la phrase n'est pas reconnue, le personnage dit « Sorry? » ;
  - un **mode sans micro** est proposé au premier lancement.
- **Prononciation d'un mot** : répéter le mot au micro donne un score.
- **Voix** (anglais aussi : le joueur = Steven, les mots = John, les passants = Jenny) : fichiers mp3 ElevenLabs indexés dans `audio/<langue>/index.json` (clé `qui|texte`). Une réplique sans fichier est muette.

### 5.3 L'histoire
- **Étapes** enregistrées dans la sauvegarde (`step`), avec un **objectif** affiché et un **repère** (étiquette « ! » de mission, « ? » de mot).
- **Scènes scriptées** : légendes en bas d'écran, gestes des personnages, déplacements, objets montrés en 3D (la valise, la photo de Maya, la carte postale de Babcia). On ne peut pas sortir pendant une scène.
- **Cartes de chapitre** (début et fin), la nuit entre deux chapitres et le réveil devant la boulangerie.
- **Reprise** : recharger la page reprend à l'étape en cours.
- **Recommencer** l'histoire ou tout le jeu depuis les réglages.

### 5.4 Les mécaniques de l'histoire d'Édimbourg (chapitres 1 et 2)
- **Le service chez Tom** : servir les clients au comptoir avec l'ardoise des prix, compter et rendre la monnaie, gagner un salaire. Tom propose de rejouer le service. (11/12) Les clients portent des modèles d'habitants recolorés (en attendant leurs propres modèles Meshy) ; la caisse en laiton est au bout du comptoir.
- **Passer un dialogue d'histoire** (11/12) : bouton « Passer / Skip » en haut de la bulle ; il prend la bonne réponse à chaque étape, sans voix, et l'histoire continue. Les dialogues hors histoire se ferment toujours avec ×.
- **Les démarches** :
  - déclarer le vol au policier (épeler son nom, décrire la valise) ;
  - acheter une brosse à dents à la pharmacie ;
  - appeler maman en PCV depuis la cabine rouge ;
  - enquêter (Maya et sa photo, Pemberton au café).
- **Chapitre 2** : nouveaux clients chez Tom (Mr Fraser, Mrs MacLeod, Ewan), coller trois affiches « Lost dog » pour Biscuit, la poste avec Mrs Brodie, et la chasse au double des clés (Tom, Rosa, puis Leo).
- **La carte postale** : prendre une photo, acheter la carte et le timbre, l'écrire en anglais (phrases à composer), la poster dans la boîte rouge. Le lendemain, on épelle son nom au guichet pour retirer la réponse de maman et un billet de 5 £.
- **Test de niveau** (A0 à B1) au début ; il règle la difficulté des phrases.

### 5.5 Les mécaniques de l'histoire de Wrocław (jours 1 et 2)
- **Suivre Maya** (« Chodź! ») d'un lieu à l'autre.
- **Choisir en touchant** : rogalik, chleb ou gâteau chez Tom ; les valises par taille (duża/mała) et par couleur (czerwona/niebieska) ; l'étiquette **3 · 1 · 2** reconnue à l'oreille.
- **Premier mot à dire** : « Dziękuję! » (au micro ou en touchant).
- **La carte postale de Babcia** trouvée dans la valise, puis le dîner au bar mleczny (« Smacznego! »).
- **Écran des mots** du soir : « Your first words » le jour 1, « Your new words » le jour 2, à écouter.
- La promenade libre hors histoire est **sans voix** (choix de l'utilisateur).

### 5.6 À côté de l'histoire
- **Argent** : pièces à ramasser par terre, salaire chez Tom, monnaie de la ville.
- **Boutique de souvenirs** (Fiona) : demander un prix, « I'll take it », « It's too expensive ».
- **Collection** : 5 licornes à trouver à Édimbourg, 5 krasnale (nains de bronze) à Wrocław.
- **Chats** de la place : les toucher, les nourrir, en adopter un.
- **Quête du jour** donnée par un habitant (par exemple « Have you seen my cat? »).
- **Passants** décoratifs (le promeneur au chien…), qu'on peut saluer.
- **Mode photo** : cadrer, régler l'heure, prendre la photo, la garder pour la carte postale.

### 5.7 Apprendre et progresser
- **Mots** : 60 mots avec une phrase d'exemple, découverts en jouant (onglet Mots) ; écouter (voix en anglais ; pas encore en polonais), répéter au micro, garder en carte.
- **Cartes à répétition espacée** : on révise les cartes du jour (« Je savais » ou « À revoir »), avec un badge du nombre de cartes à revoir.
- **Révision du jour** (« Hier à Chatterville… ») à l'ouverture.
- **Histoires à lire** dans l'onglet Histoires (5 en anglais, 2 en polonais), avec la phrase en cours surlignée. Elles n'ont pas encore de voix enregistrée, donc la lecture à voix haute est muette.
- **Progression** : XP, niveaux (paliers 0, 50, 150, 300, 500, 800, 1200, 1800), série de jours, objectif du jour (anneau), ligue de la semaine (classement du lundi au dimanche).
- **Le sac** 🎒 : ce qu'on porte et ce qu'on a gagné.
- **Plan de la ville** et menu des lieux (fermés, ouverts, « bientôt »).

### 5.8 Compte, réglages, outils
- **Compte Supabase** (e-mail et mot de passe), ou **invité** (sauvegarde locale, clé `pv_guest`). Le classement se fait dans la table `scores`.
- **Réglages** : langue de l'interface, musique, bruitages, mode performance, mode sans micro, recommencer.
- **Signaler un bug** : le rapport contient l'appareil, le GPU, les images par seconde, les saccades, les erreurs et le journal du micro.
- **Place en ligne à 2 joueurs** (`?enligne`, essai) : se voir, se saluer, phrases toutes faites ; rien n'est enregistré.

## 6. Personnages

| Personnage | Édimbourg | Wrocław | Voix enregistrée |
|---|---|---|---|
| Tom | boulanger, t'héberge et te fait travailler | boulanger, t'offre un lit | Pete (en) · Maciek (pl) |
| Maya | étudiante au sweat vert, photographe | ton guide depuis la gare | Piper Monroe (en) · Olenka (pl) |
| Rosa | fleuriste au chignon roux, carnet de commandes | guichet des objets trouvés | Anna (en) · Kinga (pl) |
| Leo | a le double des clés, perd ses lunettes | promenade libre | Sinclair (en) |
| Mr Okafor | pharmacien | contrôleur du train (pharmacien en promenade libre : incohérence connue) | Kris (pl) |
| Mr Pemberton | notaire, devant le café | promenade libre | aucune |
| PC Jones | policier, devant la mairie | promenade libre | aucune |
| Sam | marché, Maluch à Wrocław | promenade libre | Kev (en) |
| Fiona | boutique de souvenirs | boutique (Kasia en v2) | aucune |
| Mrs Brodie | la poste | aucun rôle | aucune |
| Finn, Mr Crane | voleur au ciré jaune, promoteur (chapitres 3 à 7) | aucun rôle | aucune |

- Les modèles 3D viennent de **Meshy**, et le squelette est fait par le jeu au chargement. Un personnage en code sert de secours s'il n'y a pas de modèle ou s'il n'a pas chargé.
- Les prompts et les règles sont dans `outils/meshy/`.
- **Attention aux voix anglaises** : celles qui existent ont été générées en offre gratuite, donc sans licence commerciale. **Tout est à régénérer avant de vendre.** L'histoire d'Arthur a ses voix (habitants, ch. 1-2, offre Starter, 10/12) ; restent muets : les réponses du joueur, Jack, le chapitre 3.

## 7. Technique

- **Pas de compilation** : HTML et JS, three.js r128 chargé depuis le CDN jsDelivr. Après chaque changement, **monter le `?v=`** du fichier modifié dans `index.html`, sinon l'iPhone garde l'ancien.
- **Les fichiers** :
  - `index.html` : la page ;
  - `app.js` : interface, dialogues, micro, sauvegarde, progression ;
  - `town.js` : la ville 3D, les personnages, la caméra, les performances ;
  - `clay.js` : la matière pâte à modeler ;
  - `scene.js` : l'intérieur de la boulangerie ;
  - `story.js` et `story-data.js` : l'histoire d'Édimbourg ;
  - `jour1-pl.js` : les jours 1 et 2 de Wrocław ;
  - `data.js` : mots, dialogues libres, textes d'interface, quêtes ;
  - `i18n/` ; `assets/` (modèles .glb, textures, sons) ; `audio/` (voix) ; `supabase/` (fonction `ecoute`) ; `config.js` (clé publique Supabase).
- **Paramètres d'adresse** :
  - `?local` : sans compte ;
  - `?debug` : compteurs, erreurs à l'écran, `window.PVDBG` ;
  - `?test` : `window.PVT` pour les tests ;
  - `?bench` : test de fluidité ;
  - `?fps60` : pas de repos à 30 im/s ; `?nobloom` : sans bloom (PC) ;
  - `?pays=gb|pl|fr` ; `?noel` ; `?enligne` ; `?cam=fp` ; `?palette=a|b|c|d` ; `?glb=0` (sans modèles Meshy).
- **Tests sans écran** (Playwright et Chrome swiftshader), à faire passer avant de pousser :
  - `outils/tests/chapitre1.py`, `chapitre2.py`, `interface.py`, `a_cote.py`, `jour1_pl.py`, `jour2_pl.py`, `reprise_pl.py` ;
  - mode d'emploi : `outils/tests/harnais/LISEZMOI.md`.
- **Secrets** : la clé ElevenLabs n'est que dans les secrets Supabase, posée par l'utilisateur. **Ne jamais taper une clé à sa place.**

## 8. Performances (le chantier en cours)

- **Problème** : la v1 rame et saccade sur iPhone 13 mini. Mesure du 5/12 sur PC : 156 appels de dessin et 453 000 triangles par image.
- **Déjà en place** :
  - qualité adaptative (résolution, ombres plus petites et moins souvent recalculées, passants retirés) ;
  - décor fixe regroupé (`bigBake`) ;
  - cadence calée sur l'écran ;
  - journal des saccades, qui note aussi ce qui s'est passé pendant l'image lente (modèle chargé, ombres refaites, résolution) : `window.PVEV`, joint au rapport de bug ;
  - **ombres (6/12)** : la carte reste à 1024 sur téléphone (le passage à 512 rendait les ombres floues et faisait un à-coup). Sur téléphone, elle n'est refaite que quand le soleil bouge d'au moins 0,5° ou qu'un objet apparaît, car les personnages y ont une ombre peinte. Sur ordinateur, elle est refaite une image sur deux (une sur six en qualité allégée) ;
  - **préchauffage (6/12)** : shaders et textures de toute la ville préparés au départ et après l'arrivée des modèles (`prewarm()`), pour qu'arriver dans une nouvelle zone ne fasse pas d'à-coup ; la boulangerie se dessine à la même résolution que la place ;
  - **chauffe sur PC (7/12)** : mesuré sans écran, la passe d'ombres coûte plus que l'image (environ +120 appels de dessin et +284 000 triangles, contre 78 appels et 241 000 triangles pour l'image). Elle n'est plus refaite 1 image sur 2 en permanence : vite (1 sur 2) seulement quand le joueur, un habitant (hors passants), un chat, le train ou un geste bouge, sinon environ 5 fois par seconde. Passants, pigeons et nuages ne projettent plus d'ombre dans la carte (ils gardent leur ombre peinte). Le canvas n'a plus son propre anticrénelage quand la chaîne d'effets (multi-échantillons) est active. **Repos** : immobile depuis 1,2 s (ni touche, ni joystick, ni trajet, ni scène), le jeu rend une image sur deux en plus (30 im/s sur écran 60 Hz) ; ces images lentes ne comptent pas dans la qualité adaptative. `?fps60` coupe ce repos, `?nobloom` coupe le bloom (pour comparer la chauffe).
  - **qualité retenue (6/12)** : le palier atteint (résolution, passants, ombres) est gardé pour la partie suivante (`pv_q_m` ou `pv_q_d` dans le stockage local), ce qui évite les à-coups de baisse en cours de jeu ; il est oublié après 30 s à plus de 55 images par seconde.
- **Essai raté, à ne pas refaire** : la « version légère » du 5/12 coupait l'aspect à l'aveugle ; elle était plus moche et pas plus rapide.
- **Méthode** :
  1. on mesure sur l'iPhone avec `?bench` (il coupe un élément à la fois et affiche les images par seconde et le temps du script) ;
  2. on allège seulement ce qui coûte, **sans changer le rendu** ;
  3. on remesure.

## 9. Ce qui est abandonné (ne pas relancer sans l'accord de l'utilisateur)

- **Le prototype v2** (`v2/`, three 0.170), essayé les 5 et 6/12 : jugé « beaucoup moins bien » que la v1. Il reste en ligne sur `/v2/`, mais **on n'y travaille plus**. La v1 est la base.
- La vue à la première personne ; la « version légère » ; la voix robot du navigateur ; la boulangerie Meshy.
- La chasse aux 3 krasnale au jour 1 de Wrocław : les krasnale restent une collection libre.

## 10. Règles de travail (rappel de `CLAUDE.md`)

- Répondre en français, en tutoyant, de façon courte et directe.
- **Un chantier par conversation.** Les autres idées vont dans `CHANTIERS.md`.
- Valider l'angle avant toute dépense, puis une seule prise.
- Vérifier par le code et par des tests sans écran, avec peu de captures.
- Pousser souvent, par petites étapes, en montant les `?v=`.
- Ne rien publier sur les réseaux sociaux sans accord.
- **À la fin de chaque séance**, mettre à jour : `FICHE-REPRISE.md` (dépôt et copie sur le PC), `CHANTIERS.md`, **ce fichier** si une mécanique ou une décision a changé, et le tableau blanc.

## 11. Questions ouvertes

- Wrocław, jour 3 : qui est Babcia, et que trouve-t-on à ul. Kuźnicza 7 ? À écrire, puis à faire valider avant les voix.
- Édimbourg, chapitre 3 « La fête d'Arthur » (version choisie le 7/12, script dans `SCRIPTS-A-VALIDER.md`) : répliques à valider, puis à fabriquer.
- Les voix de l'histoire d'Arthur, et la régénération de toutes les voix en offre payante avant la vente.
- Le polonais n'a pas été relu par un natif.
- Incohérences connues :
  - Okafor contrôleur ou pharmacien ;
  - la valise « grande » est petite en 3D.
- Le nom du dépôt (`chatterville`) et le domaine chatterville.com : c'est à l'utilisateur de s'en occuper.

## (7/12) Jour 1 polonais : gestes + polonais à dire
- Chaque réponse-geste (👍, 👋, 🧳…) affiche aussi une phrase polonaise très courte (« Okej! », « Tak, moja walizka. », « Jeszcze raz. »), avec son haut-parleur ; elle se dit au micro (`o.say`, reconnue par `bestOpt`). Toucher le geste sans parler reste possible.
- Wrocław : Maya, Rosa et Mr Okafor ont la peau éclaircie dans le jeu (`PL_LIGHT`, `skinTo`), sans nouveau modèle.

## Ajouts du 7/12 au soir

- **Wrocław, jour 3 « Babcia »** : en jeu, en texte (voix à enregistrer). On écoute les directions (prosto, w lewo, w prawo, stop), on achète des fleurs, on reconnaît la porte n° 7 à l'oreille, la voisine, les retrouvailles, le thé. Babcia devient la source du polonais des jours suivants (jour 4 : les pierogi).
- **Essai « espagnol à Coyoacán »** : caché derrière `?mexico`. Jour 1 « La fonda » seulement. Ce n'est pas encore une langue proposée aux joueurs.
- **Édimbourg, chapitre 3** : la preuve de Crane est simplifiée (une date et une signature, pas de vocabulaire juridique).

## Ajout du 8/12

- **Édimbourg, chapitre 3 « La fête d'Arthur »** : en jeu, en texte (voix à enregistrer). Nouvelles mécaniques : le **calendrier** (barrer les jours où un habitant n'est pas libre, d'après ce qu'il vient de dire) et l'**invitation** à remettre dans l'ordre. Les habitants se consultent dans l'ordre qu'on veut. Mr Crane est un personnage en code.
- **Site de présentation** dans `site/` (en anglais), en ligne à hbasch.github.io/petite-ville/site/.
- **Plus de passants** sur la place (8/12). **Révision** des mots de la veille au matin de chaque jour. **Onde de voix** quand un personnage parle. **Proposition de compte** en fin de jour pour les invités.

## Ajout du 8/12 (soir) : Italie, « Il registro »

- **Prototype caché derrière `?italia`** : chapitre 1 « La bottega » à Florence (Oltrarno), niveau intermédiaire. Script : `SCRIPTS-A-VALIDER.md` partie 5.
- Décisions de l'utilisateur (8/12) : événements réels (œuvres cachées dans le Chianti en 1944, crue de 1966), personnages **inventés « inspirés de »**, **sans violence**, voix ElevenLabs avec accents (toscan) une fois le texte relu par un natif.
- Mécaniques propres au niveau intermédiaire : texte affiché et traduction à la demande ; réponses en phrases entières avec nuances (Lei / tu) qui changent la réaction ; **lecture de vrais documents** (toucher une ligne = lue et traduite, questions qui renvoient à la ligne en cas d'erreur) ; le carnet d'Ines comme une nouvelle en italien, un chapitre par fin de chapitre.
- **Style graphique propre à l'épisode : « carnet d'aquarelle »** (proposé par Claude) : couleurs lavées et chaudes (ocres, terre de Sienne, crème, vert sauge), persiennes vertes, cyprès, grain de papier et bords assombris par-dessus la scène, typographie à empattements. Version prototype = filtre et papier en CSS (pas de calcul en plus côté 3D). `?nopapier` le retire pour comparer.
- **Rendu aquarelle (8/12, brouillon)** : vraie passe de rendu dans `town.js` (`AQUA`, `makeAqua`) : la scène est dessinée hors écran avec sa profondeur, puis repeinte en une passe (trait tremblé, lavis, aplats de valeurs, bords mouillés, grain et auréoles du papier, trait d'encre sépia depuis la profondeur et les contrastes, bords de l'écran laissés en papier). Mêmes personnages et mêmes décors. `?noaqua` pour comparer ; coupée d'office au dernier palier de performance. À mesurer sur iPhone.
- **Pistes graphiques (9/12, rien de décidé)** : `?rendu=aqua|bd|affiche|pixel|non` change le rendu du décor dans n'importe quelle ville (une passe plein écran). Maquettes d'interface associées : https://claude.ai/artifact/UXMtPwGCmzZToG1LqGGWRQ. L'interface actuelle reste en place tant que l'utilisateur n'a pas choisi.
- **Pixel art (9/12)** : `?rendu=pixel` rend le monde en basse définition avec une palette fixe de 32 couleurs, un tramage et un contour sombre ; résolution figée, jamais coupé pour la performance (c'est le plus léger).
- **Décision du 9/12 : style « Pop-up papier »** (tranche le chantier 17). La ville est une maquette de cartes imprimées posées debout sur une table, éclairée par un projecteur. Ce n'est pas une passe plein écran : le décor lui-même est remplacé. Moteur « Cozy » (`moteur/cozy.js`, démo `moteur/#popup`) : une seule matière, un atlas canvas 2048, décor fusionné en un objet, ombres aplaties au sol avec pochoir, aucun effet après coup.
  - Dans le jeu : **`?rendu=popup`** (`popup.js`). La ville en pâte reste construite (positions, collisions, toucher, histoires, `app.js` inchangés) mais sur le calque 0, que la caméra ne voit plus ; les cartes sont sur le calque 1 et suivent les objets invisibles. Mesuré sans écran (téléphone simulé) : 13 à 27 appels de dessin, 6 000 triangles, contre ~150 et 450 000 en pâte.
  - Règles : tout est dessiné au canvas (aucun fichier image) ; personnages = cartes plates sur socle (les modèles Meshy ne servent plus, illustrations Gemini à venir, bouches de rechange) ; arbres et lanternes effacés entre la caméra et le joueur ; la nuit, table sombre, teinte bleue, fenêtres allumées.
  - Pas encore en cartes : intérieurs (boulangerie, bar mleczny), chats et personnages en illustration, cabine, décor de Noël. Question ouverte : toutes les villes en pop-up, ou Florence garde l'aquarelle (à trancher après essai de Wrocław).
- **Piste « Lumière d'hiver » (10/12, essai, rien de décidé ; le pop-up reste la décision en cours)** : `?rendu=hiver&pays=pl` (`hiver.js`). Inspirée de la démarche de *T'es où ?* (décor fait dans Blender) : le Rynek de Wrocław est modélisé dans Blender par script (`outils/blender/rynek_hiver.py`, kit de kamienica, ratusz, pręgierz, marché de Noël, halte, tour Sainte-Élisabeth au fond), sur la disposition relevée dans le jeu (`outils/blender/releve.py`). La lumière d'un après-midi de décembre (soleil à 11°, ciel froid, neige sur les rebords, lanternes allumées) est calculée une fois par Cycles et **cuite** dans 3 images (`assets/hiver/decor.jpg`, `sol.jpg`, `fond.jpg`) + `rynek.glb`. Dans le jeu : décor en matériau sans éclairage, 4 objets ; la ville en pâte reste construite et touchable (ses objets fixes reçoivent un matériau invisible), les vivants (habitants, joueur, chats, pigeons, krasnale, train, voiture, kiosque, vélo) restent en pâte ou Meshy, avec une ombre de contact ; pas de carte d'ombres ni d'effets plein écran ; le soir et la nuit = teinte bleue, fenêtres et lanternes allumées. Direction artistique et références : `outils/blender/DIRECTION.md`. Seulement Wrocław pour l'instant.
