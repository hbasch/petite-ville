# Chatterville : fiche de reprise (à jour au 26 décembre 2026)

À lire au début de chaque conversation (nouveau compte Claude : lire d’abord `TRANSMISSION.md`), avec `CLAUDE.md` (règles de travail) et `CHANTIERS.md` (le chantier en cours).
Claude est garant de cette fiche : il la met à jour à la fin de chaque séance, dans le dépôt **et** dans `Documents\Chatterville - reprise\FICHE-REPRISE.md`.
Règle : tout ce qui doit survivre va dans le dépôt GitHub ou dans les Docs, jamais seulement dans l'espace de travail d'une session.

Nom du jeu : **Chatterville** (logo fait le 28/11). Nom de code dans le code : « Petite Ville ». **La ville de l'histoire : Édimbourg** (décidé le 28/11).

## 26/12, midi : le sol ne scintille plus (`nouveau/`)

- Demande de l'utilisateur (11 h 14, avec une capture d'Onomichi) : « les tuiles shimmer aussi ». Lu comme : les dalles du sol.
- **Cause** : au loin, les joints étaient plus fins qu'un point de l'écran. **Fait** : chaque dalle est une seule pièce et le jeu dessine son joint avec une largeur stable. Dans les dix villes et les deux quartiers d'Édimbourg.
- **Mesuré** (calcul sans écran, format téléphone) : entre 1,7 et 8 fois moins de points du sol qui sautent selon la ville ; 4 à 35 % de triangles en moins. Coyoacán reste la ville où il en reste le plus.
- Pas essayé : un vrai iPhone. Reste un léger tremblement des feuillages et des objets fins, jamais traité.
- Mode d'emploi : `nouveau/LISEZMOI.md`, « Le sol sans scintillement ». Après un décor recuit ailleurs, relancer `atelier/dalles.py`.

## 26/12, midi : Édimbourg a ses propres habitants (PR 94, en ligne)

- Demandes de l'utilisateur (11 h 14 et 11 h 19) : « faire des persos différents en fonction des langues », puis « montre le résultat pour les persos avant de les lancer ».
- **Fait** : 26 modèles (25 personnes, Finn a deux tenues), modelés par script sans dépense. Mode d'emploi : `nouveau/LISEZMOI.md`, « Une troupe par ville ». Maya et le joueur ne changent pas.
- **Essayé** : les trois chapitres, les magasins, l'écran d'un téléphone simulé. Pas essayé : un vrai iPhone.
- **12 h 03 : l'utilisateur a vu les images et choisi « Oui, mets-les en ligne ».** Ensuite : les autres villes, images à lui montrer d'abord.

## 26/12, midi : Édimbourg plus vivante (essai, `nouveau/`)

- Demande de l'utilisateur (11 h 14) : activités plus variées (dont continuer à vendre à la boulangerie), lieu qui s'agrandit, vrais stands dehors. Essai sur Édimbourg d'abord, les autres villes après son avis.
- **Fait** : huit stands sur la place ; Dean Village (rivière) et les Meadows (parc), qui s'ouvrent au fil de la partie ; cinq activités sur trois niveaux (vendre, livrer, pêcher, compter, cueillir) ; neuf habitants en plus.
- **Essayé** : les activités de bout en bout, sur ordinateur et trois formats de téléphone ; les trois chapitres, les magasins et les chats rejoués sans blocage. Pas essayé : un vrai iPhone.
- Les neuf nouveaux habitants ont leurs propres modèles depuis la PR 94.
- **Sans voix** : les textes des activités sont muets. Détails : `nouveau/LISEZMOI.md`, « Les stands, les quartiers et les activités ».

## 26/12, matin : marcher sans à-coup au téléphone (`nouveau/`)

- Demande de l'utilisateur (11 h 14) : « la navigation sur mobile n'est pas fluide ». Il n'a pas dit si c'était l'image ou les commandes : les deux sont faits.
- **Commandes** : on glisse le doigt pour marcher en continu (avant, il fallait toucher le sol à chaque fois) ; appui court et zoom à deux doigts gardés ; on longe les murs au lieu de s'y coincer.
- **À-coups retirés** : tout est chargé avant d'entrer en ville ; le calcul d'un chemin est environ sept fois plus court au pire ; plus d'image vide quand la finesse change ; carte d'ombre bien plus légère sur téléphone.
- Essayé dans les dix villes au format iPhone, sans écran ; sur ordinateur, l'image est la même qu'avant. Pas essayé : un vrai iPhone. Détails dans `nouveau/LISEZMOI.md`, « La fluidité au téléphone ».

## 26/12, nuit : Onomichi, le japonais avec romaji (`nouveau/`)

- Demande de l'utilisateur (26/12, 1 h 13) : « ok japonais ca fera dix comme ça ». Dixième ville, avec le polonais.
- **La ville** : Onomichi (`villes/onomichi`, `atelier/onomichi.py`), choisie par Claude plutôt que Kanazawa : port, passage à niveau, escalier du temple, chats.
- **Chapitre 1, « Le parapluie rouge »** : 13 missions, gratuit, https://hadrienbasch.com/chatterville/play/#onomichi-affiche-jour . Romaji partout, mot à mot, deux magasins, trois chats, micro.
- **Chapitres 2 et 3 : payants**, donc hors du dépôt : `/mnt/project-files/chapitres-prives/onomichi/` (voir son LISEZMOI).
- **Menu d'accueil** resserré pour dix langues : ordinateur, téléphone debout et couché.
- **Aussi corrigé** : à Suzhou, l'astuce sur la prononciation parlait de syllabes en majuscules (c'est du suédois) ; elle parle maintenant des tons.
- **Pas fait** : voix, maison, vrai iPhone, micro avec une vraie voix japonaise, relecture par une personne japonaise (choix de l'utilisateur du 22/12).

## 26/12, nuit : le polonais de retour, Wrocław dans le nouveau jeu

- Demande de l'utilisateur (26/12, 1 h 09) : « remet aussi le polonais et l'italien dans le site en faisant attention au menu ».
- **Italien** : Perugia était déjà dans le menu ; vérifié, elle se choisit sur ordinateur et téléphone.
- **Polonais** : ville neuve (`atelier/wroclaw.py`, `villes/wroclaw`), histoire « La valise rouge » en un seul chapitre complet (`histoires/wroclaw-1.md`), tirée des trois jours de l'ancien jeu. Lien : https://hadrienbasch.com/chatterville/play/#wroclaw-maquette-jour
- **Menu** : neuf langues ; rien ne dépasse à 390×664, 375×553, 750×342 et 1440×900.
- **Voix** : 38 répliques gardent leur ancienne voix ; les autres sont muettes, à faire avec Gemini. Aucun crédit dépensé.
- **Pas en vente** : l'histoire est complète, il n'y a pas de chapitre payant pour cette ville.
- Pas essayé : vrai iPhone, micro avec une vraie voix polonaise, relecture par un natif (il n'en veut pas).

## 26/12, nuit : toutes les histoires et toutes les traductions retestées

- Demande de l'utilisateur (26/12, 1 h 09) : « reteste toutes les histoires, toutes les traductions etc ».
- **Fait** : les 22 chapitres des huit villes joués en entier dans chaque niveau et chaque langue d'aide (79 parties, joueur automatique) ; toutes les répliques, narrations, bavardages, menus, boutiques et maisons relus par Claude dans toutes les langues d'aide.
- **Corrigé** : tutoiement et vouvoiement qui changeaient (Édimbourg 1 et 3, Paraty 3), mots qui changeaient d'un chapitre à l'autre (Coyoacán, Montmartre en espagnol), accords (« les tomates… rouges »), quelques menus en espagnol et en turc. Trois répliques parlées ont changé, aucune n'avait de voix : Mrs Patel (« My sister loved the bread… »), Brunella et le joueur à Perugia (« Non ci parliamo… », « si parlano »).
- Le bouton d'essai « passer au lendemain » de la maison ne se voit plus sur le site public ; il reste avec « ?complet » et en local.
- Pas essayé : un vrai iPhone, Safari, l'écoute des voix. Aucun de ces textes n'a été relu par une personne dont c'est la langue (choix de l'utilisateur, 22/12).

## 25/12, nuit : la boutique, sur son propre site, en mode test (`boutique/`)

- Demande de l'utilisateur (23 h 05) : « oui construis la boutique sur un autre site comme on avait fait pour dumbphones.Fr ». Prix décidé par lui : 7,99 € la ville.
- **Fait** : une page en trois langues avec les huit villes, le bouton d'achat à la fin du chapitre 1, le retour au chapitre 2, l'achat relié au code de la partie. Adresse d'essai : https://hadrienbasch.com/petite-ville/boutique/ ; jeu avec le bouton : https://hadrienbasch.com/chatterville/play/?boutique . Un joueur ordinaire ne voit rien.
- **Essayé** avec un faux Stripe et un PostgreSQL d'essai (33 contrôles) et dans un navigateur (17). Pas essayé : le vrai Stripe, la fonction dans Supabase, un vrai iPhone.
- **À lui** : brancher Stripe en test (`supabase/LISEZMOI.md`, « La boutique »), installer l'adresse qu'il a choisie à 23 h 24, **boutique.hadrienbasch.com** (Cloudflare Pages, étapes dans `boutique/LISEZMOI.md`). Puis Claude passe `service` à `true` dans les deux `config.js`.
- **26/12, 0 h 48 (utilisateur)** : pas de remboursement si on change d'avis (24 h en repli). Case à cocher avant le paiement ; règles dans `boutique/LISEZMOI.md`.
- **26/12, 1 h (« continue »)** : protection des chapitres 2 et 3 prête et essayée, rien de retiré ni de rendu privé (`outils/site/LISEZMOI.md`, réglage `prives`). Brouillon des mentions et conditions de vente dans `boutique/mentions.html`. L'ancien jeu raconte une bonne part du chapitre 2 d'Édimbourg : il ne sera plus publié à la vente. **1 h 07 : l'utilisateur est d'accord** (dépôt privé, ancien jeu retiré), à lancer une fois Stripe branché en test.
- **26/12, 1 h 09 (utilisateur)** : « Garde la démo sur le site et dis que le reste est payant ». Fait : chapitre 1 gratuit, suite payante bientôt, dit à l'accueil, à la fin du chapitre et sur la page de présentation. Le polonais revient dans le nouveau jeu par un autre fil : l'ancien jeu ne quitte le site qu'après.
- **Avant de vendre** : liste dans `boutique/LISEZMOI.md` (hébergeur, chapitres 2 et 3 hors du dépôt public, mentions légales, voix, licences).
- Le tableau blanc n'est pas à jour : pas accessible depuis ce compte.

## 25/12, soir : la partie sauvegardée en ligne (`nouveau/`)

- Demande de l'utilisateur (21 h 35) : « oui sauvegarde », avant la vente. Safari peut effacer la partie après sept jours sans visite.
- Choix de Claude : un code de 12 signes et un lien, sans e-mail ni compte. `nouveau/moteur/sauvegarde.js`, `supabase/sql/parties.sql` ; règles dans `nouveau/LISEZMOI.md` et `supabase/LISEZMOI.md`.
- Essayé avec deux navigateurs et un PostgreSQL d'essai (19 contrôles). **En ligne le 25/12 à 23 h** : il a collé le SQL dans Supabase, puis essai complet sur le site avec le vrai service (sauvegarder, rouvrir par le lien, effacer). Pas essayé sur un vrai iPhone.

## 25/12, soir : les voix muettes avec Gemini

- Demandes de l'utilisateur (20 h 51 à 21 h 22) : « je veux que toutes les voix soient faites », avec Gemini ; « pas besoin de refaire les voix deja faites » ; choix « Gratuit, par ton Chrome » (ni clé ni paiement).
- **Fait** : 257 répliques. En ligne, chapitres 1 : 122 à Coyoacán (Lupita, Don Leo, Juárez, Doña Meche, Sam, Rosa, Tom, une partie de Maya) et 46 à Istanbul (Belkıs, Levent). Chaque réplique est retrouvée par reconnaissance vocale ; personne n'a encore jugé l'accent dans le jeu.
- **26/12** : avec son compte Pro (hadrienbasch, choisi par lui), une cinquantaine de prises dans la journée, puis la limite. Tous les chapitres 1 ont leurs voix, Onomichi et Wrocław compris. Restent 27 prises : chapitres 2 et 3 d'Onomichi, Istanbul, Coyoacán, Montmartre et Édimbourg, et Xiao Long à Suzhou. Liste : dossier du projet, `voix/reste-a-enregistrer.md`.
- Les voix des chapitres 2 et 3 restent hors du dépôt public, à cause de la vente (dossier du projet, `voix/chapitres-2-3/`).

## 25/12, soir : préparer itch.io

- Demande de l'utilisateur (20 h 02) : « ok go pour itch […] explique plutôt le principe global pour itch que une ville et après fait la liste des villes et des exemples de missions ». Il garde son compte itch.io actuel.
- Prêts : texte de la page, images, démo pour le navigateur (chapitre 1 de chaque ville), essai de version Windows (Édimbourg entier). Outil et règles : `outils/itch/LISEZMOI.md`. Fichiers dans le dossier du projet, `itch/`.
- **Rien n'est publié ni en vente.** À confirmer par lui : prix, licence Suno et Meshy.
- Correction : les bruits du jeu viennent bien de l'offre payante d'ElevenLabs, contrairement à ce que disaient plusieurs notes.
- Pas essayé : la version Windows sur un vrai PC, la démo dans une vraie page itch.io.
- 20 h 37 : il demande aussi la vente sur une page internet, et à plusieurs endroits. Montage conseillé dans `PRD.md` (Stripe Managed Payments, Cloudflare), pas encore validé.
- 20 h 41 (utilisateur) : commencer par itch.io, y dire que c'est moins cher sur sa page, retirer les chapitres 2 et 3, envoyer les fichiers à sa place. Il a une micro-entreprise.
- **Fait le soir même** : démo envoyée et essayée dans la vraie page itch.io (brouillon) ; page de Montmartre créée en brouillon ; le site public ne propose plus que le chapitre 1 (`?complet` rend les autres, voir `nouveau/LISEZMOI.md`). Les fichiers des chapitres 2 et 3 restent dans ce dépôt public : le rendre privé demande de quitter GitHub Pages d'abord.
- **21 h 30 : page itch.io publique** (son accord, 21 h 29) : https://hadrienbasch.itch.io/chatterville, chapitre 1 des huit villes gratuit. La phrase « moins cher sur notre page » y est au futur tant que la boutique n'existe pas. La page de vente de Montmartre reste privée.
- **Prix (son accord)** : 7,99 € la ville sur sa page, 9,99 $ sur itch.io (21 h 35). Proposé, sans réponse : 19,99 € toutes les villes. Finir les voix avant de vendre.
- **Version Mac (sa demande, 21 h 35)** : Montmartre fabriqué pour puces Apple et Intel, signature acceptée par macOS. Les trois chapitres joués jusqu'au bout sur un Mac à puce Apple de test ; sur le Mac Intel de test, le jeu s'ouvre, mais la machine n'a pas de 3D. Micro pas essayé. Fichiers envoyés sur la page privée de Montmartre à 22 h 17, avec le texte à jour (premier lancement sur Mac). Détail : `outils/itch/LISEZMOI.md`.
- **Versions légères et une page par langue (sa demande, 23 h 05)** : le navigateur embarqué (Electron) est remplacé par Neutralinojs, qui se sert de celui de l'ordinateur. Montmartre passe de 162 à 20 Mo sur Windows, de 137 et 142 à 22 Mo sur Mac (un seul fichier pour toutes les puces) ; les huit villes font de 16 à 25 Mo. Trois chapitres joués jusqu'au bout sur un Windows et sur un Mac à puce Apple de test. Huit pages de vente privées, sans paiement : `chatterville-montmartre`, `-edinburgh`, `-coyoacan`, `-istanbul`, `-stockholm`, `-perugia`, `-paraty`, `-suzhou` sur hadrienbasch.itch.io. Les seize fichiers (version 0.2.0) y sont depuis 23 h 30. Pas essayé : micro et voix dans ces versions, la ville sur un Mac Intel.

## 25/12 : accueil, toutes les langues visibles d'un coup

- Capture de l'utilisateur (25/12, 20 h 51) : avec sept langues à apprendre, la rangée débordait du panneau (noms coupés, pastilles sur les mots, barre de défilement).
- **Fait** (`nouveau/style.css`, `nouveau/telephone.css`) : les langues se rangent sur autant de lignes qu'il faut (quatre par ligne sur ordinateur, trois sur téléphone debout), la pastille « partie commencée » est sur le coin du bouton, plus de défilement de côté. Sur un très petit écran, la carte défile de haut en bas et « Commencer » reste en vue. Vérifié sans écran à six tailles, avec sept puis douze langues.

## 25/12, soir : Suzhou, le chinois avec pinyin en trois chapitres (`nouveau/`)

- Demande de l'utilisateur (25/12, 19 h 43) : « et le chinois avec une transcription lettres européennes ».
- **La ville** : Suzhou (`villes/suzhou`, `atelier/suzhou.py`), choisie par Claude. Canal, pont de pierre, barque, pagode, saules, lanternes rouges.
- **L'histoire** : (1) quatre vieilles lanternes demandent 你在哪里, « Où es-tu ? » ; un enfant les envoyait à sa mère. (2) Une lettre jamais donnée a séparé Li nainai et A Yue pendant cinquante-cinq ans ; A Yue arrive samedi à trois heures, et Li nainai part à la même minute. (3) Cent lanternes répondent 我在这里, « Je suis ici » ; tout le monde se retrouve. Tous les mystères ont leur réponse.
- **Pour apprendre** : débutant, un seul niveau, aides en français, anglais et espagnol. Pinyin avec les tons sous les phrases, les réponses et les mots à toucher, mot à mot de chaque phrase (`histoires/suzhou-mots.md`), dernières scènes sans traduction mais toujours avec le pinyin.
- **Magasins et chats** : 小卖部 (陈阿姨) et 灯笼店 (小梅), prix en yuans, trois chats errants, et Tangyuan, le chat blanc de l'histoire.
- **Vérifié sans écran** : les trois chapitres joués jusqu'au bout, 1 603 mots touchés, magasins, chats, écran de téléphone, surfaces qui clignotent (42 points le jour, 10 le soir sur neuf vues).
- **Aucun crédit dépensé** : pas de voix, aucun accord pour en enregistrer.
- **Pas fait** : maison à meubler, vrai iPhone, micro avec une vraie voix chinoise.

## 25/12, soir : Paraty, le portugais du Brésil en trois chapitres (`nouveau/`)

- Demande de l'utilisateur (25/12, 19 h 43) : « fais le en brésilien portugais ». Le chinois a son propre fil.
- **La ville** : Paraty (`villes/paraty`, `atelier/paraty.py`), choisie par Claude. Quai colonial, église, barques, île à la petite lampe, forêt, enseigne HOTEL.
- **L'histoire, « A luz na ilha »** : (1) un billet de bateau, une hélice disparue et trois éclairs chaque nuit sur l'île, que chacun explique mal ; la dernière nuit, deux éclairs, « à l'aide ». (2) Rosa avait caché l'hélice pour protéger son frère Leo, qui voit mal ; on ramène Bia et 112 œufs de tortue avant la grande marée. (3) Il faut éteindre toute la ville le soir de la fête pour que les petites tortues trouvent la mer. Tous les mystères ont leur réponse.
- **Pour apprendre** : débutant, un seul niveau, aides en français, anglais et espagnol, mot à mot de chaque phrase (`histoires/paraty-mots.md`), dernières scènes sans aide.
- **Magasins et chats** : Mercadinho (Dona Neide) et Ateliê da Flora, prix en réaux (dix fois les autres villes), trois chats errants (Paçoca, Jabuticaba, Pipoca).
- **Nouveau dans le moteur** : `noir`, `signal` et la pleine lune ; mode d'emploi dans `nouveau/LISEZMOI.md`, « Paraty ».
- **Aucun crédit dépensé** : pas de voix, aucun accord pour en enregistrer.
- **Pas fait** : maison à meubler, vrai iPhone, micro avec une vraie voix brésilienne.

## 25/12, soir : le micro ne répondait plus, et la suite de l'écoute

- Message de l'utilisateur (19 h 39, avec capture) : « cant acess service at some point / check combien de credit a la fin ». Le compte ElevenLabs était à **30 534 crédits utilisés sur 30 534**, remise à zéro le **29/12 vers 19 h**. Un appel réel à `ecoute` a répondu 502, avec un refus 401 d'ElevenLabs.
- Où sont partis les crédits : environ 13 000 notés pour les voix de Chatterville depuis le 29/11 (Arthur 7 550, chapitres 1 3 700, polonais environ 1 400, Stockholm 906), au plus 1 000 pour le micro (plafond de sa clé), le reste sans doute pour les autres projets du même compte (Sabotage, Maquis, doublage roumain, T'es où, Double fond).
- **En ligne** : quand le service refuse, le navigateur du joueur prend la suite tout seul ; sur Brave et Firefox, le bouton du micro se cache le temps de la panne. Détail : `nouveau/LISEZMOI.md`, « Le micro ».
- **En ligne** : `index.html` fait vérifier les modules à chaque chargement, une correction n'attend plus dix minutes.
- **Décisions de l'utilisateur (25/12)** : 19 h 47, un deuxième compte ElevenLabs ; 19 h 51, finalement Google AI Studio à la place ; 19 h 54, « 1000 crédits ca va mais a long terme faudrait trouver une solution quasi gratuite et locale ».
- La nouvelle fonction `ecoute` (Cloudflare, Google, ElevenLabs) n'est **pas encore posée sur Supabase** : étapes dans `supabase/LISEZMOI.md`, à faire par lui (jamais de clé dans une conversation).
- **Comparaison des écoutes** : `docs/ecoute-du-micro.md`. Recommandation de Claude : Cloudflare Workers AI, gratuit jusqu'à environ 2 500 phrases par jour, avec le navigateur en secours. Un petit modèle dans la page rate environ une phrase d'apprenant sur quatre. **Choix de l'utilisateur (25/12, 20 h 36) : « ok go cloudflare alors ».** La fonction est prête, Cloudflare en premier et ElevenLabs en secours ; la clé et le nouveau code sont à poser par lui (`supabase/LISEZMOI.md`). Reste à mesurer la rapidité : un banc extérieur donne 3 à 5 s, contre 1 s pour ElevenLabs.
- Aucun accord donné pour enregistrer de nouvelles voix.
- Vérifié par script (faux services, faux navigateur, format téléphone). **Pas essayé** : vrai iPhone, vraie reconnaissance d'un navigateur avec une vraie voix, Google avec une vraie clé.

## 25/12, soir : adopter un chat dans toutes les villes (`nouveau/`)

- Demande de l'utilisateur (19 h 23) : « ajoute adoption chat ds toutes les versions + nourriture et nom et apres il nous suit ».
- L'adoption existait déjà dans les six villes, mais rien ne la montrait. Ajouté : un cœur au-dessus des chats errants, un conseil une fois par ville, trois paquets de croquettes déjà dans le sac, « Nourrir ce chat » puis « Adopter ce chat » en s'approchant.
- **Un chat adopté** porte son nom au-dessus de lui et suit le joueur sur la place et dans les magasins.
- Essai par script des seize chapitres des six villes : `nouveau/atelier/essais/chats.js`. Pas sur un vrai iPhone. À juger par lui.

## 25/12, soir : les objets en 3D (`nouveau/`)

- Demande de l'utilisateur (25/12, 17 h 12) : « améliore les objets 3D fait passser un agent ». Un agent a jugé environ 180 objets photographiés de près avec la vraie peinture du jeu : 25 familles à refaire, une quinzaine de vrais défauts.
- **La cause de la moitié des défauts était dans les outils** : tubes pincés dans les virages, arêtes fondues, feuillages en boules lisses. `kit.py` est réparé, donc tout ce qui l'utilise y gagne.
- **La rue** : fontaine au chardon, cabine, boîtes aux lettres de chaque pays, kiosque, cactus, fontaine Wallace, colonne Morris, chevalet, fontaine ottomane, comptoir à thé, charrette à simit, puits de Stockholm, bancs, réverbères, vélos, arbres (une silhouette par ville), vraies fleurs, étals avec les produits du pays.
- **Meubles et achats** : lit, matelas, plante, théière, paniers, tableaux, guitare, cornemuse, gramophone, plantes du potager, écharpe, bonnet, sac à dos, globe, pelote, arbre à chat.
- **Maisons et magasins** recalculés avec les mêmes outils ; vraies dalles devant les magasins, cactus et citerne sur le toit de Coyoacán.
- **Trottoirs** : les dalles manquantes devant les boutiques (trous noirs, dont Montmartre) sont revenues ; la cuisson les retirait à tort (`cuire.py`).
- Aucune règle du jeu, aucune histoire ni aucun crédit n'a changé. Mode d'emploi : `nouveau/LISEZMOI.md`, « Les objets ».
- Vérifié : onze chapitres rejoués par script dans les cinq villes, clignotement aussi bas qu'avant, 0 à 10 % de calcul en plus par image selon la ville (rendu logiciel). Avant et après en image : `graphismes/objets-3d-avant-apres-25-12.jpg` dans les fichiers du projet.
- Perugia a été cuite par son propre fil avec le nouveau kit.
- **Pas essayé** : vrai iPhone, images par seconde. À juger par lui.

## 25/12, soir : Perugia, l'italien en trois chapitres (`nouveau/`)

- Demande de l'utilisateur (25/12, 17 h 55) : « fais une version italienne avec 3 chapitres et une ville genre Perugia, petite ville ». Rappels du 24/12 : une histoire qui se suit, bonne et cohérente, des magasins, des chats, « non pas eleven labs ».
- **La ville** : Borgo Sant'Angelo (`villes/perouse`, `atelier/perouse.py`), en octobre, style gouache. Fontaine, palais au griffon, marches en éventail, arc étrusque, tour de l'horloge, collines et cyprès.
- **L'histoire** : (1) une lettre sans nom promet un travail dans une chocolaterie fermée ; le cachet d'un dimanche trahit Brunella, sœur de Rosa. (2) Les deux moitiés d'une recette, une casserole disparue il y a dix ans, et le « din, din, din » des nuits de pluie, entendu dès le chapitre 1, qui mène à Leo. (3) Le secret de la mère : demander « Come stai? » et écouter. Tous les mystères ont leur réponse à la fin du chapitre 3.
- **Pour apprendre** : débutant, un seul niveau, aides en français, anglais et espagnol, 457 mots et expressions, au sens de chaque phrase (`histoires/perouse-mots.md`), 37 phrases à retrouver, dernières scènes sans aide.
- **Magasins et chats** : Alimentari (Signora Pina) et Cartoleria (Fiamma), trois chats errants (Biscotto, Nerina, Fagiolo) ; Cacao, le chat noir, est un personnage.
- **Aucun crédit dépensé** : pas de voix. Les enregistrer un jour : seulement sur sa demande.
- Nouveau pas d'histoire : `{fuit, vers, ouvert: 1}`, quelqu'un s'en va et la conversation continue avec les autres. Au micro, une phrase dite mot pour mot est toujours reconnue, même si une autre a les mêmes mots dans un autre ordre.
- **Pas fait** : maison à meubler, vrai iPhone, micro avec une vraie voix italienne.

## 25/12, soir : les sens faux du mot à mot (`nouveau/`)

- Erreur vue par l'utilisateur à Édimbourg (25/12, 18 h 01) : « erreur till c'est caisse ». L'aide disait « till = jusqu'à » dans « you're on the till ».
- Corrigé, puis tous les mots d'Édimbourg, de Coyoacán et de Montmartre relus dans leurs phrases, dans toutes les langues d'aide : environ 730 sens corrigés ou précisés, dont beaucoup d'expressions (« used to », « hay que », « ça fait »). Aucune réplique ni aucune voix n'a changé.
- **Nouveau** : un mot peut avoir un sens selon la phrase (tableau « Selon la phrase » de `histoires/<ville>-mots.md`), et `nouveau/atelier/essais/sens.py <ville>` relit les sens. Règle dans `nouveau/LISEZMOI.md`, « Retenir ce qu'on entend » : pour chaque chapitre nouveau, donner le sens de la phrase, pas celui du dictionnaire.
- **Stockholm relu aussi, le soir même** : les 138 mots dans les 222 phrases des deux chapitres. « är », « det », « till », « vad », « en », « kan » changent de sens d'une phrase à l'autre ; 67 lignes « Selon la phrase » montrent un seul sens à la fois (« jag är » : suis, « det är kallt » : il fait, « till tio » : jusqu'à). Istanbul l'a été aussi, par son thread (PR 61) : les cinq villes sont relues.
- **L'aide sortait de l'écran au téléphone** : dans toutes les villes, environ un mot sur dix à Stockholm ouvrait une bulle coupée au bord gauche. Corrigé (`nouveau/apprendre.css`), et `nouveau/atelier/essais/mots.js [ville]` touche chaque mot de chaque réplique pour le vérifier : 18 458 mots touchés dans les treize chapitres, aucune bulle coupée.

## 25/12, matin : Stockholm, chapitre 2 « Le paquet sans nom » (`nouveau/`)

- Demandes de l'utilisateur : « continue à faire des nouveaux chapitres, toujours en faisant attention d'avoir une histoire qui se suive et que les gens puissent suivre » (24/12, 19 h 03) et « Continue à améliorer globalement » (25/12, 8 h 26). Lu par Claude, pour Stockholm, comme : écrire la suite du chapitre 1.
- **L'histoire** : le matin de Noël, le dernier paquet de Birgitta n'a plus de nom. On demande à toute la place « Är det till dig? » (« C'est pour toi ? »). Tous disent non et tous parlent de trois heures ; Misse vole le paquet et le rend contre une brioche ; Leo est seul, on l'invite. À trois heures, la table de six devient une table de sept, et le paquet est pour le joueur : des moufles rouges, parce qu'il habite la place. Deux dernières scènes sans aide.
- **Ce qu'on apprend** : une trentaine de mots, compter jusqu'à dix, l'heure, à qui et de qui, où on habite, inviter, froid et chaud. Dix phrases à retrouver, 34 phrases aux bougies.
- **Nouveau dans le jeu** : Misse est un vrai chat roux animé, dans les deux chapitres ; le paquet et les moufles se voient dans les mains ; pendant un dialogue, la caméra évite les sapins, les étals et le puits, dans toutes les villes.
- **La table de fête** : le soir, une vraie table devant le café, six chaises et six bougies allumées ; la septième chaise, bleue, et la septième bougie arrivent quand on invite Leo ; le paquet attend au milieu, puis on le retrouve en moufles. Elle peut servir aux dîners des autres villes (`nouveau/LISEZMOI.md`, « La tablée »). On s'approche au plus près d'un habitant assis derrière.
- **Voix** : aucun crédit. 28 phrases reprennent un enregistrement du chapitre 1 (7 découpées dans une phrase plus longue), 53 restent muettes. Les enregistrer coûterait environ 650 crédits : à lui de le dire.
- Vérifié : les deux chapitres joués en entier par script, chaque dialogue du chapitre 2 regardé sur ordinateur et au format téléphone. **Pas essayé** : vrai iPhone, micro avec une vraie voix suédoise.
- Pour la suite, idée de Claude, pas encore proposée : l'horloge de la place s'est arrêtée à trois heures ; la réparer avant le Nouvel An ferait le chapitre 3.

## 25/12, matin : apprendre, premiers pas, rythme et musique dans les trois villes (`nouveau/`)

- Demande de l'utilisateur (25/12, 8 h 26) : « Continue à améliorer globalement ». Choix de Claude, après avoir joué comme un nouveau joueur : ce qui était le plus faible, c'est qu'on finissait un chapitre d'Édimbourg, de Coyoacán ou de Montmartre en touchant presque toujours la seule réponse proposée, avec la traduction toujours sous les yeux.
- **Les aides de Stockholm servent aux trois villes** : toucher un mot pour son sens (3 000 mots, `histoires/<ville>-mots.md`), 123 phrases à remettre dans l'ordre, traduction qui s'efface, réécoute lente. La carte de fin dit d'abord « Tu sais maintenant… ». Réglage pour couper les phrases à retrouver.
- **Premiers pas** : au téléphone, le jeu dit enfin comment marcher ; toucher le « ! » jaune emmène le joueur à la bonne personne ; toucher la bulle fait avancer le dialogue.
- **La musique et les bruits du jeu d'origine reviennent** (`moteur/ambiance.js`), avec un réglage « Musique ». Rien de nouveau n'a été généré. Avant une vente : bruits de l'offre gratuite à refaire, licence Suno à vérifier.
- L'image ne devient plus floue pour rien sur un appareil limité à 30 images par seconde.
- Aucune histoire ni aucune réplique n'a changé. Les neuf chapitres rejoués par script ; ni vrai iPhone, ni écoute du son. À juger par lui.
- Règle pour la suite : toute réplique nouvelle de ces villes doit avoir ses mots dans `<ville>-mots.md` (avec le turc pour Montmartre), sinon `chapitres.py` s'arrête.

## 25/12, matin : plus de surfaces qui clignotent, et graphismes, troisième passage (`nouveau/`)

- Demande de l'utilisateur (8 h 28) : « continue à améliorer les graphismes et le z fighting ». Fait sans crédit et sans recuire.
- **Clignotement** : des faces posées exactement l'une sur l'autre (neige et pavés de Stockholm, étiquettes, dalles, murs, lointain écrasé à 40 m) sautaient d'une couleur à l'autre quand la caméra bougeait. `atelier/decoller.py` les écarte de quelques millimètres dans les 13 `decor.bin` ; `ranger.py` l'appelle désormais tout seul après une cuisson. En plus : profondeur plus précise au loin (`placer`), ombres au sol qui passent un cheveu devant (`coller`), traits à l'encre de Coyoacán adoucis.
- **Mesure** : `atelier/essais/clignote.js` compte ce qui saute vraiment. Points « en plaques », avant puis après : Stockholm 658 puis 0, maison de Montmartre 454 puis 16 (au loin, 8 points de large), maison d'Édimbourg 80 puis 0, place d'Édimbourg 21 puis 0. À Coyoacán il ne reste que le tremblement d'un point des traits à l'encre, réduit d'environ un tiers.
- **Graphismes** : verre devant les vitrines (reflets qui glissent quand on marche) et sur les portes, fond des vitrines éclairé d'en haut, pétales et feuilles tombés au pied des arbres, sol plus calme au loin. Un arbre placé devant le joueur s'éclaircit feuille par feuille, sans nuage de points.
- **Réparé** : les enseignes « Tom's Bakery » et « Fonda Lupita » sous les maisons avaient des lettres trouées, visibles au téléphone tenu debout (`atelier/enseigne.py`).
- Vérifié : jour et soir, cinq villes, trois maisons, trois magasins, trois chapitres joués jusqu'au bout (Édimbourg 1, Montmartre 1, Istanbul 2). Coût par image en rendu logiciel : Édimbourg et Montmartre pareils à 5 % près, Coyoacán 15 % de plus. **Jamais mesuré sur un vrai téléphone.**

## 25/12 : une adresse propre, hadrienbasch.com/chatterville/play/

- Demande de l'utilisateur : « met tout le projet sur un lien plus clean ».
- **Présentation : https://hadrienbasch.com/chatterville/ ; jeu : https://hadrienbasch.com/chatterville/play/.** Les boutons « Jouer » du site mènent à la nouvelle adresse, et l'ancien lien `/petite-ville/nouveau/` aussi. Même domaine, donc les parties enregistrées et le micro sont gardés.
- Les fichiers restent dans `nouveau/` ; l'adresse est une page du dépôt `hbasch.github.io`. Détail : `nouveau/LISEZMOI.md`, « Mettre en ligne ».
- Le jeu d'origine reste à https://hadrienbasch.com/petite-ville/.

## 25/12 : Istanbul, chapitre 2 « La boîte fermée à clé » (`nouveau/`)

- Demande de l'utilisateur (25/12, 8 h 26) : « continue à améliorer globalement ». Lu comme : écrire la suite d'Istanbul. Histoire choisie par Claude, **à juger par lui**.
- 17 missions, 185 répliques, 12 habitants bavards, même niveau intermédiaire, sans voix (sa décision du 24/12). Eleni arrive avec son petit-fils Niko, mais lui reproche ses lettres sans réponse ; le père de Belkıs, Hikmet, les avait cachées et gardait la moitié du jardin pour la famille d'Eleni. La clé de sa boîte est le robinet du samovar.
- Ce qu'on apprend : rapporter les paroles d'un autre au mot près (-diğini söylüyor, -mesini istiyor, -diğini sanmak). Une réplique mal transmise relance le malentendu.
- **Fil du chapitre 3** : une lettre de Levent à Belkıs, de 1986, jamais ouverte, que le joueur garde. À expliquer alors : pourquoi Hikmet l'a gardée aussi.
- Le même jour, les deux chapitres ont reçu les aides pour retenir : un sens et parfois une remarque pour chaque mot (`histoires/istanbul-mots.md`, 1 400 formes environ), 25 phrases à retrouver, la traduction qui s'efface et un bilan de fin de chapitre. Sens écrits par Claude, **à juger par lui**.
- Lien : `nouveau/#istanbul-gouache-jour-ch2`. Joué par script avec les deux aides ; pas sur un vrai iPhone.

## 25/12 : relecture de toutes les histoires, et accord avec les magasins et les maisons (`nouveau/`)

- Demande de l'utilisateur (25/12, 7 h 46) : « continue sur raffiner les histoires et vérifier la cohérence globale de tout ».
- Relu à la suite, aux deux niveaux, avec les bavardages : les neuf chapitres, Stockholm et Istanbul (rien à y corriger), l'aide en turc de Montmartre, les textes des maisons et des magasins.
- **Aucune mission, aucun rebondissement ni aucune fin n'a changé.** Une trentaine de détails corrigés dans les textes sans voix. Les principaux : Leo va chercher de la gelée quand Mr Crane passe à l'hôpital (sinon il l'aurait vu) ; Finn explique pourquoi il attend samedi ; Don Ernesto était facteur à Veracruz quand il a perdu la lettre ; le cahier de recettes vient de Carmen, pas d'une sœur ; Edmond a le tableau depuis un an, pas dix ; Sacha a payé avant l'arrestation de Mme Delage ; Basile dit pourquoi il posait des questions sur la loge.
- **La bourse suit l'histoire** : la paie de Tom à Montmartre (20 €), le colis de la mère (20 £), la première paie de Lupita (200 pesos) et les 400 € rendus par Mme Delage arrivent vraiment dans la bourse (`PRIMES`, `moteur/achats.js`). Au chapitre 2 de Coyoacán, Lupita refuse les économies du joueur : cela explique la dette.
- **La maison suit l'histoire** : Rosa tutoie le joueur dans la loge après le chapitre 2, et le chat de Montmartre s'y installe ; Tom ne parle plus de « chambre » dans la maison d'Arthur.
- Deux répliques gardées telles quelles car elles ont une voix : « the only set » (Mr Pemberton) et « Mañana… tú » (Lupita).
- Rejoué par script ; pas sur un vrai iPhone. À juger par lui.
- Règle pour la suite : un personnage qui donne de l'argent, un chat ou un « tu » dans l'histoire doit le faire aussi dans la bourse et dans la maison.

## 24/12 : test complet du nouveau jeu et corrections, surtout au téléphone (`nouveau/`)

- Demandes de l'utilisateur (24/12) : « teste tout le site et repère ce qui ne fonctionne pas », puis « teste l'opti et le fonctionnement sur mobile ».
- Testé : 11 parties entières (5 villes, chapitre 2 d'Édimbourg), sans blocage ; maisons, potager, micro avec un faux service.
- Corrigé : dialogue hors de l'écran au téléphone couché, croix pour quitter un dialogue (`#quitter`), boutons de fin de chapitre toujours en vue, réglages utilisables pendant une narration (elle change de langue tout de suite), accueil au téléphone couché. Mise en page dans `telephone.css`.
- L'espagnol n'est plus proposé pour apprendre le turc : Istanbul n'a que l'aide en anglais et en français (`POUR` dans `jeu.js`).
- Poids réel à la première ouverture : 10 à 12 Mo selon la ville. Pas fait : vrai iPhone, Safari, images par seconde.

## 24/12, soir : magasins, argent et chats à adopter (`nouveau/`)

- Demande de l'utilisateur (19 h 30) : « qu'il y ait des magasins avec des objets à acheter et des chats qu'on peut adopter et nourrir, non pas eleven labs ». Fait sans voix et sans crédit.
- **Deux magasins par ville**, dans les cinq villes : affaires de chat, et bazar (habits qu'on porte, objets pour la maison). Demander le prix, choisir la couleur, compter les pièces, tout dans la langue apprise.
- **Argent** : on arrive sans rien ; 5 par mission, et on peut aider au magasin (servir quatre clients).
- **Chats errants** à nourrir et à adopter : on leur donne un nom, ils suivent le joueur et vivent dans la maison.
- Détail, noms des vendeurs et fichiers : `nouveau/LISEZMOI.md`, « Les magasins, l'argent et les chats ». Joué par script dans les cinq villes ; pas sur un vrai iPhone. À juger par lui (prix, textes, chats).
- Textes écrits par Claude, sans relecture par un natif (sa décision du 22/12).

## 24/12, soir : chapitres 2 de Coyoacán et de Montmartre, résumé et journal (`nouveau/`)

- Demandes de l'utilisateur : « continue à faire des nouveaux chapitres », avec une histoire qui se suit (19 h 03) ; « sois sûr que l'histoire est bonne et cohérente », et **pas de nouvelles voix ElevenLabs** (19 h 30).
- **Coyoacán 2 « Los vecinos del mercado »**, 17 missions : la dette de Don Beto, les excuses à Doña Meche, la recette du mole de Carmen déchirée en trois, la fête, le chapeau de Leo qui paie ses quarante repas. La photo de Carmen porte la moitié d'une chanson : c'est le fil du chapitre 3.
- **Montmartre 2 « Les gens de l'escalier »**, 18 missions, avec l'aide en turc : la loge est à vendre, tous les voisins doivent dire non à Mme Delage ; fuite, clés perdues, bruit du quatrième. L'annonce de la loge utilise la même photo de mer que la fausse annonce du chapitre 1 : c'est le fil du chapitre 3.
- **Pour suivre l'histoire** : « L'histoire jusqu'ici » au début de chaque chapitre, et un journal des missions en touchant l'objectif.
- Bavardages ajoutés aux chapitres 1 (six habitants qui n'avaient rien à dire). Onze meubles gagnés dans ces chapitres ; sept autres sont prêts pour les chapitres 3.
- Liens : `nouveau/#coyoacan-affiche-jour-ch2`, `nouveau/#paris-gouache-jour-ch2`. Joués par script du début à la fin aux deux niveaux ; muets ; pas sur un vrai iPhone. À juger par lui.
- Suite faite le même soir : les chapitres 3, ci-dessous.

### Les trois chapitres 3 : chaque histoire a sa fin

- **Édimbourg 3 « La fête d'Arthur »**, 19 missions : le calendrier à barrer pour trouver le soir libre, les souvenirs qui prouvent qu'Arthur était à l'hôpital, son journal sous les roses, Finn qui témoigne contre Mr Crane, la cassette enfin comprise. Fin : Finn tient la place du joueur chez Tom et lui pose la première question du jeu.
- **Coyoacán 3 « L'ofrenda »**, 16 missions : le Jour des morts, les souvenirs sur Carmen, Diego (l'homme en jaune) et sa bande de radio, la lettre de Carmen perdue par Don Ernesto depuis cinquante ans. Tout se tient : « lo de siempre », la page arrachée, la demi-chanson, la dureté de Don Beto. Fin : le tablier pour de bon, « Mañana… tú ».
- **Montmartre 3 « Les vendanges »**, 17 missions, avec l'aide en turc : Basile (l'homme en ciré jaune) est un vrai chauffagiste, toujours en retard ; son bon de commande est signé C. Delage. L'ascenseur promis fait hésiter les voisins. Fin : « Toujours. Pas moins. », le tableau de la mer sur le mur de la loge, et le joueur accueille un nouveau venu avec les mots de Maya.
- **Les trois hommes en jaune sont trois personnes différentes** (Finn, Diego, Basile), sans lien entre les villes : le ciré commun reste un clin d'œil.
- Huit objets de plus pour les maisons. Le niveau « Je me débrouille » a retrouvé des phrases plus riches dans les chapitres 2 (Coyoacán, Montmartre) et 3 : environ 160 répliques.
- Liens : `nouveau/#edimbourg-maquette-jour-ch3`, `nouveau/#coyoacan-affiche-jour-ch3`, `nouveau/#paris-gouache-jour-ch3`. Joués par script du début à la fin aux deux niveaux ; muets (sa décision) ; pas sur un vrai iPhone. **À juger par lui.**
- **Relecture des neuf chapitres à la suite (24/12 au soir)**, trous bouchés : Tom donne la cassette d'Arthur dès le premier soir, et tous les mots reconnus en route se retrouvent dans l'écoute de la fin ; la salsa qui fâche doña Meche vient d'une erreur de pot de Lupita ; Carmen nourrissait don Beto au marché (sinon il aurait reconnu la fonda) ; l'eau descend du troisième par le vieux tuyau ; l'agent Morel emmène Mme Delage.
- Maison : quand le mur est plein, un tableau gagné prend sa place prévue et les autres se décalent (`pousser` dans `moteur/maison.js`).
- Suite possible : écouter ses retours, puis Stockholm (chapitre 1 seulement) et Istanbul (chapitre 3).

## 24/12 : chapitre 2 d'Édimbourg « Le double des clés » et maison d'Arthur (`nouveau/`)

- Demande de l'utilisateur (24/12, 17 h 34) : « améliore et prolonge chatterville ». Il a choisi de mettre les chapitres 2 **en ligne sur le site** : « on fait pas payant pour l'instant ».
- **Chapitre 2** : 16 étapes (service chez Tom, chien perdu, trois affiches, chasse au double des clés, le voleur Finn et son choix, la clé de Leo, l'entrée dans la maison, le bilan sans aide). Histoire reprise du jeu d'origine et resserrée, deux niveaux, aide en français et en espagnol. Textes : `histoires/edimbourg-2*.md`. Déroulé : `nouveau/histoires/edimbourg-2.json`. À juger par lui.
- **Voix** : 52 répliques resservent (texte repris mot pour mot) ; le reste est muet. **Aucune voix nouvelle sans son accord.**
- **Plusieurs chapitres par ville** : choix sur l'accueil, bouton à la fin d'un chapitre. Lien direct : `nouveau/#edimbourg-maquette-jour-ch2`. Voir `nouveau/LISEZMOI.md`, « Les chapitres ».
- **La maison d'Arthur** remplace le grenier de Tom à la fin du chapitre 2 (`atelier/arthur.py`, `maisons/arthur/`) : on y entre par l'escalier de la place, les meubles suivent. Six nouveaux meubles, Marmalade y habite. Rien n'a coûté de crédit.
- Nouveaux personnages sans crédit : Mr Fraser, Mrs MacLeod, Marmalade (modèles recolorés) et le chien Biscuit (`atelier/chien.py`).
- Suite : chapitres 2 de Coyoacán et de Montmartre (avec l'aide en turc pour Montmartre). Le ciré jaune commun aux trois villes reste une idée de Claude, à confirmer avant de s'en servir ailleurs qu'à Édimbourg.
- Vérifié par script et en images, ordinateur et téléphone simulé ; pas sur un vrai iPhone.

## 24/12 : les graphismes du nouveau jeu, deuxième passage (`nouveau/`)

- **Demande de l'utilisateur** : « améliore aussi le style graphique ». Il n'a pas dit ce qui le gênait : les choix sont de Claude, relus par Fable 5.2 (son accord), à juger par lui.
- Rien n'a été recuit : tout se passe au chargement et dans les shaders, donc les cinq villes en profitent et une nouvelle ville aussi.
- **Sol** : pavés plus calmes au loin, nappes claires et sombres, mousse dans les joints ; touffes d'herbe fleuries au pied des murs, arbres et bancs (pas sous la neige). **Vie** : vent dans les feuilles et les fanions, eau qui bouge, ombres de nuages, nuages qui dérivent. **Soir** : flaques de lumière sous les réverbères, vitrines ambrées qui se reflètent sur les pavés, lune et étoiles. **Coyoacán** : ciel d'affiche en anneaux. **Montmartre** : un peu moins de flou.
- Corrigé : l'ombre des habitants disparaissait sous les dalles des fontaines et sur les trottoirs ; la page transparaissait derrière la maquette ; deux réverbères de Montmartre éclairaient au milieu de l'escalier.
- Coût mesuré en rendu logiciel : 4 à 20 % de calcul en plus par image selon la ville. **À lire sur un vrai téléphone.**
- Réglages par ville : `ambiance` dans `ville.json` (voir `nouveau/LISEZMOI.md`).

## 24/12 : une version suédoise pour grand débutant (`nouveau/`)

- Demande de l'utilisateur : « ajoute aussi une version suédoise, je veux tester pour moi pour voir si je peux apprendre, j'ai aucune connaissance ». Fait : **Stockholm**, place Stortorget sous la neige, chapitre 1 « Vem tog bullen? » (11 scènes, 109 répliques, 12 mots au carnet). Lien direct : `nouveau/#stockholm-maquette-jour`. **À juger par lui.**
- Pour un débutant complet : prononciation écrite sous chaque phrase (aide en français seulement), bouton pour réécouter lentement, un seul niveau, dernière scène sans traduction.
- **Deuxième demande (24/12, 18 h 37) : « améliore encore »**, sans autre précision. Lu comme : Stockholm et l'apprentissage. Fait, sans aucun crédit :
  - la place : vrais sapins à la place des arbres ronds, étals de Noël, chèvre de paille, luge, neige tassée ; plus rien ne cache un habitant pendant qu'on lui parle ;
  - le mot à mot (108 mots, 30 remarques : `histoires/stockholm-mots.md`), dix-neuf phrases à retrouver soi-même, la traduction qui s'efface quand on connaît les mots, et les sept bougies, une révision espacée. Mode d'emploi : `nouveau/LISEZMOI.md`, « Retenir ce qu'on entend ».
  - Sa partie commencée est gardée. « Rejouer le chapitre », sur la carte de fin et maintenant dans les réglages (dans toutes les villes), montre les exercices depuis le début.
- **Voix** : seulement les habitants (sa décision du 24/12), 79 répliques, environ 906 crédits. Les phrases du joueur restent écrites. Voix et méthode : `outils/voix/CASTING.md`.
- Textes : `histoires/stockholm-1.md` et `stockholm-1-bavardages.md`, écrits par Claude, sans relecture par un Suédois.
- Pas fait : maison à meubler à Stockholm, essai sur un vrai iPhone, micro en suédois avec une vraie voix.

## 24/12 : le français pour un joueur turc

- **Demande de l'utilisateur** : « fais aussi une version pour un turc qui veut apprendre le français ». Lu comme : Montmartre avec l'aide et l'interface en turc.
- À l'accueil, « Merhaba! Türkçe » ne propose que le français. Traduits : les 163 répliques aux deux niveaux, les bavardages, les objectifs et récits, la loge et son potager, les menus et le micro. Les voix françaises déjà enregistrées servent telles quelles, sans dépense.
- Traduction écrite par Claude, pas relue par une personne turque. Mode d'emploi : `nouveau/LISEZMOI.md`, « Une langue du joueur de plus ».
- Corrigé au passage : changer « Je parle » à l'accueil charge maintenant la bonne ville quand la langue à apprendre change aussi.

## 24/12 : Istanbul, une version turque de niveau intermédiaire

- **Demande de l'utilisateur** : « une version turque, je sais déjà avoir une conversation intermédiaire ». Pour lui, à essayer. La ville, le quartier et l'histoire sont des choix de Claude, à juger par lui.
- **Dans `nouveau/`** : Kuzguncuk, maisons de bois, platane, Bosphore et pont (`atelier/istanbul.py`). Chapitre 1, « Le secret du samovar », 14 étapes : `histoires/istanbul-1.md` (texte), `nouveau/histoires/istanbul-1.json` (déroulé). Fil : ce qu'on a vu (-di) et ce qu'on a entendu dire (-miş).
- Un seul niveau. Aide en anglais et en français (en anglais si l'aide est réglée sur l'espagnol). Micro prêt pour le turc.
- **Pas encore de voix** (dépense à valider), ni de maison à meubler.

## 24/12 : deux vidéos TikTok du nouveau jeu

- « La salsa » (Lupita, Coyoacán) et « Choisis ta ville » (Coyoacán, Montmartre, Édimbourg), montées et vérifiées. Fichiers et légendes : `tiktok/nouveau-jeu/` dans les fichiers du projet. Publiées sur @chatterville.game le 24/12 vers 16 h 40, examen passé, visibles par tout le monde.
- « La cliente » et « la valise » (ancien jeu) **ne sont pas à publier** : il veut le nouveau jeu dans les vidéos.
- Tournage par Claude, avec son accord pour ces vidéos : `outils/tiktok/tournage/film.js` (image par image, un fichier `.json` par scène : trajet, dialogue, qui parle quand). Montage : composition Remotion `Histoire`, `plans-salsa.json` et `plans-villes.json`.

## 22/12 : nouveau départ

- **Nouveau PRD validé par l'utilisateur** : une ville par langue (Édimbourg, Coyoacán, Montmartre), trois chapitres chacune, maison et potager, aide en anglais, français ou espagnol, chapitre 1 gratuit puis achat unique. Voir `PRD.md` ; l'ancien est dans `docs/PRD-ancien-jeu.md`.
- **Répliques des chapitres 1** dans `histoires/` : Coyoacán, Montmartre, et quatre scènes ajoutées à Édimbourg. Niveau « Je débute » **validé par l'utilisateur**. Niveau « Je me débrouille » (`*-niveau2.md`) et bavardages des habitants (`*-bavardages.md`) écrits et **validés le 22/12**. Pas de relecture par un natif (sa décision). **Mis en jeu sans voix le 22/12** (voir juste dessous). Reste : les voix en une prise, avec son accord.
- Le style graphique et le test jouable se préparent à part. Polonais en pause.

## 22/12 : les trois maisons à meubler, meubles gagnés en mission (`nouveau/`)

- Demande de l'utilisateur (22/12, 18 h 23) : « l'idée est de récupérer les meubles au fur et à mesure des missions ». Les trois maisons existent : **le grenier de Tom** (Édimbourg), **la chambre sur le toit de la fonda** (Coyoacán), **la loge et sa cour** (Montmartre). Aucun crédit dépensé, aucune voix (à générer avec son accord). À juger par lui.
- **On y entre** par le bouton « Ma maison » ou sa porte sur la place, à partir du moment où l'histoire nous loge (étape `ouvre` de `MAISONS`). Une pastille compte les meubles gagnés à placer. Liens directs : `nouveau/#edimbourg-maquette-jour-maison`, `#coyoacan-affiche-jour-maison`, `#paris-gouache-jour-maison`.
- **Meubler** : chaque mission donne un objet, qui se pose de lui-même là où il va bien, puis se glisse, se tourne, se repeint, se range. L'album « Mes meubles » montre tout ce qu'on peut avoir ; ce qui manque est en ombre, avec la mission qui le donne. Toucher un objet redit son nom, la mission, la phrase dite et de qui il vient. La réserve de Tom n'existe plus ; Tom, Lupita et Rosa rappellent où gagner des meubles et échangent les récoltes contre un objet. Maya fait nommer les objets et donne un miroir.
- **Potager** : quatre bacs, trois plantes par ville (carottes, poireaux, roses ; tomates, piments, cempasúchil ; radis, haricots, vigne). Arroser = retrouver quatre mots, le jour même puis 1, 3, 7 et 14 jours après le semis. Rien ne meurt. Pour essayer sans attendre : Réglages, « Essai : passer au lendemain » (à retirer avant la sortie).
- Vérifié en images sur ordinateur et téléphone simulé, et par script (gain, pose, sortie, retour, récolte) ; pas sur un vrai iPhone.
- Fichiers : `moteur/maison.js`, `maison.css`, `langues/maison/`, `maisons/<ville>/plan.json`, `atelier/grenier.py`, `azotea.py`, `loge.py`, `meubles.py`. Détail dans `nouveau/LISEZMOI.md`, « La maison ».

## 22/12 : les missions du jeu d'origine reviennent (demande de l'utilisateur)

- « Il faut reprendre les scénarios, les missions, comme c'était dans le test 1 » : le test 1 est bien le jeu d'origine (confirmé à 15 h 55), et il veut le même genre de missions, inspirées de KCD2, dans les autres villes.
- **Édimbourg fait** : 14 étapes. Vol de la valise, Tom, matinée au comptoir (commandes et prix sur l'ardoise), déclaration à PC Jones (épeler son prénom, numéro 247), brosse à dents, cabine rouge, photo de Maya, mensonge de Mr Pemberton, puis les quatre scènes du 22/12 et la carte postale pour maman. Anglais repris mot pour mot : 96 voix existantes resservent, aucun crédit dépensé. Au bilan, la cliente est maintenant Fiona (Mrs Patel a déjà été servie le premier matin).
- **Montmartre fait** (18 étapes, 78 répliques ajoutées) : plainte à l'agent Morel (épeler son prénom, numéro 572), matinée au comptoir de Tom (prix en euros), photo de l'annonce (la mer est un tableau), galerie de Fiona (payer, aider ou convaincre), mensonge de M. Pemberton, fuite du ciré jaune, carte postale.
- **Coyoacán fait** (20 étapes, 68 répliques ajoutées) : cahier de recettes disparu, déclaration à l'agent Juárez (décrire l'objet, numéro 831), pommade à la pharmacie, photo de Maya, mensonge de don Leo (pardonner, le faire travailler ou tout dire : la suite change), fuite du ciré jaune, carte postale.
- Les scènes ajoutées sont à la fin de `histoires/montmartre-1*.md` et `coyoacan-1*.md`, sans voix, pas encore lues par l'utilisateur. Le ciré jaune revient dans les trois villes : idée de Claude, à confirmer avant les chapitres 2.
- **Les meubles se gagnent au fil des missions** (sa demande du 22/12) : pas `{maison, nom, recit}` dans `nouveau/histoires/*-1.json`, 16 objets à Édimbourg, 14 à Montmartre, 13 à Coyoacán. Une partie déjà avancée reçoit les meubles des missions passées. Les répliques ne changent pas : aucune voix à refaire à cause des meubles. L'essai `atelier/essais/chapitres.js` vérifie que tous sont bien reçus. La réserve de Tom et les maisons de Coyoacán et Montmartre sont faites par le fil des décors.
- Histoires de Montmartre et Coyoacán : « ok » de l'utilisateur le 22/12 à 18 h 38. Voix : accord donné le 22/12 à 19 h 35, voir ci-dessous.
- **Voix du niveau « Je débute » enregistrées le 22/12** : Montmartre au complet (111 phrases, `audio/fr/`), Édimbourg (35 nouvelles, mêmes voix que l'ancien jeu, en plus des 96 reprises), et à Coyoacán Lupita, Maya et Meche (47, `audio/es/`). **Restent muets** : les six autres habitants de Coyoacán (Okafor, Sam, Rosa, Leo, Juárez, Ernesto ; décision de l'utilisateur : attendre le 29/12 pour ne pas dépasser le budget), Mrs Patel à Édimbourg (3 phrases, ElevenLabs a refusé), et tout le niveau « Je me débrouille » (accord donné pour après le 29/12). Méthode et voix : `outils/voix/CASTING.md`.
- Pas repris : test de niveau (remplacé par le choix du niveau), boutique de souvenirs, pièces par terre, chat à adopter, appareil photo, chapitres 2 et 3.
- Moteur : personnages cachés, qui s'enfuient, recolorés (Jack, Mrs Patel), lieu à qui parler (la cabine), ardoise de prix, réaction à chaque mauvaise réponse, voix. Voir l'en-tête de `moteur/chapitre.js`.
- La version d'avant (4 scènes) est dans l'historique : commit 7ae197e.

## 22/12 après-midi : défauts vus par l'utilisateur sur le site, corrigés (dossier `nouveau/`)

- Ses retours : « les squelettes ils marchent pas » (capture de Maya), puis « toujours beaucoup de défauts » (capture de Montmartre le soir).
- **Personnages** : poids des bras recalculés par Blender (`atelier/visages.py`), coudes et vraies mains, images nettoyées ; éclairés par les réverbères le soir ; pieds posés sur le trottoir (champ `trottoir` de `ville.json`), ombre de contact visible. Nouveaux modèles : `pemberton`, `brodie`, `jones`, `thief`.
- **Décors des trois villes** (`atelier/kit.py`) : escalier avec murets et rampes continues, réverbères sur des piles de chaque côté des marches, trottoirs à coins nets et bordés jusqu'au bout, dalles de la place taillées en coin, vélo redessiné, vitrines avec de vrais objets par commerce (`etal=`).
- **Lumière** : les grandes faces dont les coins étaient cachés disparaissaient (panneaux d'enseigne, vitres de fenêtres) ; elles sont découpées et réparées à la cuisson. Bruit du soir lissé entre pierres voisines, points blancs entre les pavés supprimés, vitrines du soir moins blanches (`ranger.py`).
- **Caméra** : pendant un dialogue, ce qui passe devant les visages disparaît entièrement. **Fluidité** : le nombre de points calculés est plafonné sur grand écran (il lisait 49 images/s) ; à relire sur son PC.
- 14 h 40, nouvelle capture : « gros prb de 3D » (toits transparents de Montmartre). Même cause que les enseignes. `cuire.py` lance maintenant des rayons depuis toutes les places de la caméra : une face visible n’est plus jamais retirée (environ 700 par ville l’auraient été).
- Pas encore jugé par l'utilisateur, ni essayé sur iPhone.

## 22/12 : chapitres 1 jouables dans `nouveau/`, sans voix

- Coyoacán (14 étapes), Montmartre (12) et les quatre scènes ajoutées d'Édimbourg (5 étapes), chacun en deux niveaux, choisis à l'accueil. Objets à toucher, commandes à préparer, ordre à trouver, nom et pays du joueur, bilan sans aide, bavardages, partie gardée dans le navigateur, bouton Rejouer. Mode d'emploi : « Les chapitres » dans `nouveau/LISEZMOI.md`.
- Vérifié : les six parties vont au bout sans écran (`nouveau/atelier/essais/chapitres.js`), le micro marche avec un faux serveur, rendu regardé en format PC et téléphone. Pas essayé sur un vrai iPhone ni jugé par l'utilisateur.
- Limites : pas d'intérieurs ni de maison à meubler (scènes racontées sur la place), pas d'arrosage quotidien, commandes fixes ; l'ancien chapitre 1 d'Édimbourg n'est pas repris ; environ 85 répliques par niveau pour 200 à 250 visées. Dans certaines vues, un arbre ou un parasol passe en pointillé devant l'habitant (surtout Sam à Coyoacán, sur téléphone).
- Les neuf voix anglaises de l'ancien essai du petit-déjeuner ne servent plus.

## 22/12 : interface du nouveau jeu refaite (demande : « améliore l'UI au max », esprit Animal Crossing)

- Demande de l'utilisateur (22/12, 14 h 48) : améliorer l'interface au maximum en s'inspirant de ce qui existe, notamment Animal Crossing (l'esprit, pas ses éléments graphiques). Il joue sur un grand écran de PC (2560×1050) et voulait une interface plus grosse. Il peut faire des images avec Gemini (Nano Banana) si besoin : aucune n'a été nécessaire.
- **Fait** dans `nouveau/` : `style.css` et `index.html` réécrits, nouveau module `moteur/interface.js`, textes dans `langues/interface.json` (clé `iu`, en trois langues). Dans `jeu.js`, seulement six petits crochets (`IU.ecrire`, `IU.attendre`, `IU.voix`, `IU.invite`).
- Ce qui change : toutes les tailles suivent l'écran (en `rem`) ; accueil avec grand titre et deux questions en grosses tuiles ; objectif « À faire » en haut à gauche, qui tinte quand il change ; nom du lieu et trois boutons ronds en haut à droite (jour ou soir, vue large, réglages) ; les choix de test (style, langues, sons, images par seconde) sont rangés derrière la roue ; bulle avec étiquette du nom, texte qui s'écrit lettre à lettre (clic, Espace ou Entrée pour l'afficher d'un coup) ; réponses numérotées 1 à 4, à droite de la bulle sur écran large ; invitation « E · Parler à Maya » au-dessus de l'habitant proche ; petits sons fabriqués sur place (aucun fichier, aucun crédit), à couper dans les réglages ; écran de fin en ruban.
- **Menu principal (demande du 22/12, 15 h 40)** : bouton « Menu » en haut à droite, qui ramène à l'accueil pour changer de langue ou de niveau. La partie de chaque ville reste gardée (`chatter_ch1_<ville>`) : le bouton devient « Continuer » et la ville en cours porte une pastille. Le choix « J'apprends » a quitté les réglages : il se fait au menu.
- Vérifié sans écran en 2560×1050 et 390×760, dans les trois styles ; `atelier/essais/micro.js` passe. **Pas encore jugé par l'utilisateur**, ni essayé sur un vrai iPhone.
- Le fil des chapitres 1 ajoute la logique (objectif sur deux lignes, 4 réponses, narration, plateau d'objets, choix du niveau) : l'interface les prévoit, le plateau et le niveau restent à habiller.

## 22/12 : nouveau départ, essai graphique et structure modulaire (dossier `nouveau/`)

- Demande de l'utilisateur : repartir de zéro sur les graphismes de la ville, garder les personnages, jeu conçu autour de la beauté et de la fluidité, anglais, espagnol et français, polonais de côté. **Il veut choisir sur un test avant toute refonte.** Le jeu en ligne n'est pas touché.
- Précisé le 22/12 : une ville par langue (Édimbourg, une ville du Mexique, un quartier de Paris), une maison à meubler avec potager, accueil en deux questions : « Je parle » puis « Je veux apprendre ».
- **Retours de l'utilisateur (22/12, 14 h 21)** : « c'est super », « c'est incroyable » ; reprendre la **caméra d'origine** ; améliorer les modèles 3D ; gouache bien mais moins floue ; idéalement **un style par ville**.
- **Fait** : `nouveau/` (mode d'emploi : `nouveau/LISEZMOI.md`). La ville est maintenant une vraie 3D dont la lumière est calculée dans Blender et rangée dans les sommets (l'image fixe du premier essai ne permettait pas la caméra d'origine). Caméra reprise de `town.js`. Personnages affinés sans crédit : formes lissées, vrais yeux qui clignent, ombres du décor sur eux.
- **Un style par ville** (répartition proposée par Claude, à confirmer) : Édimbourg en maquette, Coyoacán en affiche, Montmartre en gouache. Champ `style` de `ville.json`.
- **Test en ligne** (privé, compte de l'utilisateur) : https://claude.ai/artifact/GtRdMZPKzThknppSso15Nt. Pour le mettre à jour : `sh nouveau/atelier/publier.sh <dossier>` (les `.glb` et `.bin` sont refusés en ligne, le script les range dans des json), puis republier. Structure modulaire : https://claude.ai/artifact/CmAwmqMVUcpHuJWZFtZ4q5.
- PRD validé par l'utilisateur le 22/12 ; Montmartre et Coyoacán en font partie.
- Fluidité réelle non mesurée (pas de carte graphique dans le conteneur) : à lire en haut à droite du test sur son PC et son iPhone. Non testé sur Safari ni Firefox.
- **Sur le site (demande de l'utilisateur, 22/12)** : https://hadrienbasch.com/petite-ville/nouveau/ (GitHub Pages sert le dossier `nouveau/` de `main`, sans préparation). Le jeu actuel, à la racine, n'est pas touché. La page n'est pas proposée aux moteurs de recherche (`noindex`).
- **Micro branché** : `nouveau/moteur/micro.js` reprend la fonction Supabase « ecoute » et la clé publique de `config.js`, avec le même invité anonyme que le jeu actuel ; `comprendre.js` choisit la réponse dite (en, es, fr). Aucune clé secrète dans le dépôt. Il ne marche que sur le site (la fonction refuse les autres origines), donc pas dans le test claude.ai. Essais sans crédits : `nouveau/atelier/essais/`. Vérifié sur le site avec le vrai service le 22/12 (session d’invité et reconnaissance) ; pas encore essayé sur iPhone.
- Voix : neuf répliques anglaises existantes reprises. Voix espagnoles et françaises à générer après la mise en jeu, avec l'accord de l'utilisateur (aucun crédit dépensé).
- Pas encore dans le test : comptes et sauvegarde, maison, intérieurs.

## 21/12 : routine du lundi

- Semaine du 14/12 restée en attente : PR 14 (Jack) pas encore validée, scènes pas encore enregistrées. Rien de publié.
- Amélioration de la semaine, ajoutée à la même PR 14 : **boutique de souvenirs en interface anglaise**, plus de nom français sous chaque objet (« une écharpe écossaise » sous « tartan scarf »). `story.js` shop() : sous-titre vide quand `PV.STORY_LANG === 'en'`. Vérifié sans écran (avant/après : fichiers du projet `tiktok/semaine-2026-12-21/`).

## 14/12 : routine du lundi (jeu + vidéos TikTok)

- Routine hebdomadaire en place depuis le 11/12 : `outils/tiktok/ROUTINE-HEBDO.md` (chaque lundi 8 h 47 : une petite amélioration du jeu en PR + la liste des scènes à enregistrer ; l'utilisateur enregistre, Claude monte ; rien publié sans son accord).
- Amélioration de la semaine : **Jack, le petit client de la boulangerie, avait le visage tout noir**. Cause : `recolorMap` (town.js) multipliait la peau par `v.skin` même quand la variante n'en donnait pas (`undefined` → valeur NaN → noir). Corrigé : sans `skin`, la peau ne change pas. Vérifié sans écran (avant/après dans les fichiers du projet `tiktok/jack-avant-apres.jpg`).
- Scènes à enregistrer cette semaine : `tiktok/semaine-2026-12-14/SCENES.md` (fichiers du projet).

## 11/12, fin d'après-midi : retours de l'utilisateur sur Wrocław (PR 9-12, en ligne)

- **Anglais par défaut** (PR 9) : l'interface s'ouvre en anglais, le français est une option ; aperçu des liens (og/twitter) en anglais avec `site/img/apercu.jpg`. `?pays=pl` force la langue étudiée polonaise, même sur une ancienne partie anglaise.
- **PR 10** : Leo assis sur son banc (rayon 4,85, lunettes et chat suivent) ; micro polonais plus tolérant (« Jeden rogalik proszę » accepté, mots de politesse ignorés), banc d'essai `outils/tests/micro_pl.js`.
- **PR 11** : « ratusz » = town hall (plus « big clock ») ; cartes d'histoire (carte postale, mots) zoomées ×1,4 / ×1,6 sur grand écran.
- **PR 12** : mots du jour 2 recoupés dans les voix existantes (« czerwona » entier, kawa, szybko, nie ma, tam, duża, mała, niebieska, bilet) ; bar mleczny : les modèles Meshy assis à la bonne hauteur (`sitY`), pas de « coucou » si tu es assis ; Maya ne traverse plus les façades (`goTo` découpe le trajet) ; kiosque de Leo : la quête se valide en le touchant (« Poszukam! ») ; clochettes de l'ambiance du marché atténuées.
- **À proposer (prochaines séances)** : construire la maison de Babcia (le n° 7 n'existe pas : bout de rue ouvert près des rails) pour qu'elle sorte de chez elle ; pouvoir s'asseoir sur n'importe quelle chaise. Hauteur du joueur assis (modèle Meshy) au bar mleczny non vérifiée en image.

## 11/12, après-midi : vérification de la version polonaise (Wrocław, jours 1-3)

- Contrôle sans écran (interface anglaise, 1600×900 et 2560×1050, `outils/tests/skip_pl.py`) + revue indépendante par un agent (lecture du code). Jours 1-3 jouables de bout en bout, pas d'erreur de console, voix des jours 1-2 présentes (91 fichiers, aucun manquant).
- **Corrigé (PR « Polonais : Skip… »)** : bouton Skip qui tournait en boucle sur 3 dialogues (Rosa étiquettes, Maya directions, Maya portes) ; micro : « Dziękuję » / « Smacznego » jamais validés (deux réponses identiques ex æquo) ; nom erroné (« Tom ») dans le message de micro refusé ; interface es/pt/it/de : traductions vides en polonais (retombent sur l'anglais) ; « Continuer › » français ; Skip en portugais ; « Kawę, proszę » (accusatif, réponse sans voix) ; rappel « Tam! Ratusz! » de Maya qui revenait toutes les 16 s sans fin (s'espace maintenant) ; légende sous l'objectif sur grand écran ; `?pays=pl` présélectionne le polonais à l'accueil.
- **Reste (à décider)** : traduction des répliques jamais visible (toutes « à écouter ») ; fin de dialogue qui répète la dernière réplique (« Smacznego! » 3 fois) ; jour 3 à réécrire un peu avant ses voix (« Dziś babcia! », fins répétées) ; 29 phrases des gestes sans voix (haut-parleur muet) ; « £ » sur la carte, la caisse (£ 2.10) et la récompense au lieu de zł ; noms de la carte (Okafor/Brodie au lieu de Pan Nowak/Pani Brodzka) ; repère « Maya » sur la fontaine à l'étape des fleurs. Relecture par un natif polonais toujours à faire.

## 11/12 : retours de l'utilisateur sur sa vidéo PC (Édimbourg, interface anglaise)

- Demande : « ça doit être plus gros / changer les customers de la bakery / améliorer la caisse enregistreuse / ajoute un truc pour pouvoir passer les dialogues / mets le message plus grand ». Il joue sur un grand écran PC (2560×1050) : l'interface paraissait minuscule.
- **Fait** : `style.css` objectif (#carnet, argent, quête à côté) et légendes (#stCap) plus gros, encore plus sur grand écran (≥ 1300×700) ; bouton **Passer / Skip** (`#dSkip`, `app.js` `skipDlg`) dans les dialogues d'histoire : choisit la bonne réponse à chaque étape, sans voix, jusqu'à la fin (la suite de l'histoire s'enchaîne normalement).
- **Clients de la boulangerie** : ils portent maintenant un modèle Meshy d'habitant **recoloré** (pas de nouveau crédit) : Jack et Ewan = le voleur (ciré bleu / violet, peau plus foncée pour Ewan), Mrs Patel = Mrs Brodie (cardigan rose, peau plus foncée), Mrs MacLeod = Mrs Brodie (cardigan vert), Mr Fraser = Sam (casquette et rayures orange). Réglage : `looks.*.glb` dans `story-data.js` ; `PVGlb.player(prêt, échec, { id, vari })` (town.js) anime n'importe quel modèle comme ton personnage ; `recolorMap` accepte `redS` / `keepV` et une liste de passes. Le client se tient un peu plus loin (`CU` dans scene.js) : on le voit en buste, plus seulement sa tête. Les modèles du client passent en tête de la file de chargement.
- **Caisse** refaite (scene.js) : caisse ancienne en laiton sur tiroir en bois, touches rondes, afficheur « £ 2.10 », manivelle ; plus petite, au bout du comptoir, tournée vers toi : elle ne bouche plus la vue pendant le service.
- Vérifié sans écran (PC 1600×900, interface anglaise) : captures dans les fichiers du projet `edimbourg/` (11-12).

## 10/12, nuit : voix ElevenLabs de l'histoire d'Édimbourg (ch. 1-2)

- L'histoire d'Arthur n'avait **jamais** eu de voix (les 333 voix de novembre sont celles du mode libre, offre gratuite). Décision de l'utilisateur : voix des habitants seulement, distribution validée. 338 répliques, 7 550 crédits (il en reste ~12 300 jusqu'au 29/12). Détails et méthode : `outils/voix/CASTING.md`.
- Restent muets : tes réponses, Jack, le chapitre 3.

## 10/12, soir : « où est passée la valise ? » (Édimbourg)

- **Constat de l'utilisateur** (en voulant filmer pour TikTok) : pas de valise au début d'Édimbourg, « l'histoire ne commence pas », même en navigation privée.
- **Vérifié** : rien n'avait disparu. Partie neuve rejouée sans écran (`outils/tests/chapitre1.py`, chapitre 1 complet OK) et sur le site en ligne : la carte de départ et le prologue se lancent. Mais au démarrage le panneau « Comment jouer » s'ouvrait par-dessus la carte de départ et le personnage, et la valise rouge était minuscule, cachée derrière les jambes.
- **Corrigé (PR 2, fusionnée et en ligne)** : `app.js` n'ouvre plus « Comment jouer » tout seul quand l'histoire prend la main (reste sur le bouton ?) ; `town.js` valise ×1,45, un peu écartée du corps. Wrocław non touché.
- **Vraie cause (trouvée ensuite, PC Chrome)** : l'utilisateur avait choisi l'**interface en anglais**. Or l'histoire d'Édimbourg n'existait qu'avec l'interface en français (`PV.STORY_UI = ['fr']`) : en anglais, pas d'histoire du tout, donc pas de valise, et les textes de l'histoire restaient en français. Corrigé : `i18n/story-en.js` (récits, objectifs, noms en anglais, même mécanisme d'empreintes que `story-pl.js`), branché dans `i18n/merge.js` ; avec l'interface anglaise, plus de traduction française sous les répliques. Le voleur arrive aussi plus tôt (5 s après la légende, plus près, plus vite). Test : `outils/tests/interface_anglaise.py en|fr` (choix de l'interface à l'accueil).
- À faire plus tard : les textes français restants hors histoire (petits libellés de la boutique `it.fr`, chapitre 3 déjà bilingue).
- Une partie déjà avancée reprend où elle en était : pour refilmer le début, bouton ? → « Recommencer l'histoire ».
- Site : hbasch.github.io/petite-ville redirige vers hadrienbasch.com/petite-ville.

## 10/12, après-midi : piste « Lumière d'hiver » (décor Blender, lumière cuite), `?rendu=hiver&pays=pl`

- **Demande** : tester un nouveau style graphique sur le mode de *T'es où ?* (hadrienbasch.com/tes-ou, décor fait avec des skills Blender, qui tourne bien), original, sur de vraies références, comme un artiste d'environnement. Le pop-up reste la décision en cours ; ceci est une piste à juger.
- **Idée** : le Rynek de Wrocław un après-midi de décembre vers 15 h (soleil à 11° qui dore les façades, ombres longues et bleues sur le granit, neige sur les rebords, lanternes à gaz allumées). Calculé une fois dans Blender (Cycles), cuit dans des images ; le téléphone affiche sans éclairer. Références et choix : `outils/blender/DIRECTION.md`.
- **Fabrication** (tout par script, Blender 5.3 en module Python : `/tmp/bvenv/bin/pip install bpy==5.3.1`) :
  - `outils/blender/releve.py` → `disposition_pl.json` (positions des maisons, arbres, lampes, bancs, étals, gare… lues dans le jeu) ;
  - `outils/blender/rynek_hiver.py disposition_pl.json assets/hiver` : kit de kamienica (embrasures de 20 cm, encadrements de stuc, frontons, bossages, corniches, pignons à redents ou baroques, toits à rangs de tuiles, portails de grès, enseignes polonaises en relief, auvents rayés), ratusz gothique (brique, pinacles, horloge astronomique, beffroi à bulbe de cuivre), pręgierz, fontaine gelée, grand sapin, cabanes du marché de Noël, tilleuls nus avec ampoules, lanternes à gaz, halte DWORZEC et voie, tour Sainte-Élisabeth au fond ; neige posée par le matériau sur toute face tournée vers le ciel ; cuisson ~10 min (`--rapide` : 1 min, pour régler) ;
  - sorties : `assets/hiver/rynek.glb` (4,2 Mo, 104 000 triangles) + `decor.jpg` (2048), `sol.jpg` (2048), `fond.jpg` (1024).
- **Dans le jeu** : `hiver.js`, chargé seulement avec `?rendu=hiver` (index.html). Dans `town.js` : `HIVER` (pas de carte d'ombres, pas d'effets plein écran), `PVHiver.install(...)` juste avant le `return` de `buildTown`, `hiver.frame()` avant le rendu. Les objets fixes de la ville en pâte prennent un matériau invisible (on peut toujours les toucher) ; les vivants restent (habitants, joueur, chats, pigeons, krasnale, train, Maluch, kiosque, vélo) avec une ombre de contact ; arrondi de l'horizon conservé (`PVClay.bendify`) ; ciel d'hiver dégradé ; soir et nuit : teinte bleue, fenêtres et lanternes allumées.
- **Mesures sans écran** (téléphone simulé, même vue devant l'APTEKA, personnages chargés) : hiver 22 à 87 appels de dessin (selon les personnages chargés) et ~140 000 triangles par image ; pâte 135 et 222 000 (+ carte d'ombres et effets) ; pop-up 30 et 5 700. Le décor seul = 4 appels. Pas encore mesuré sur l'iPhone 13 mini : `?rendu=hiver&pays=pl&debug`.
- **Vérifié** : `jour1_pl.py` passe en entier avec `&rendu=hiver`. Captures : fichiers du projet `hiver/` (APTEKA, PIEKARNIA, DWORZEC, nuit, comparaison pâte / pop-up / hiver).
- **Limites connues** : heure figée (la vraie lumière ne tourne pas) ; personnages encore en pâte/Meshy (pas assortis au décor) ; la cabane du marché la plus proche de la caméra masque la vue ; textures 2048 un peu douces de près (4096 possible si l'iPhone suit) ; Wrocław seulement.

## 9/12, après-midi : décision « Pop-up papier », moteur Cozy branché dans le jeu (`?rendu=popup`)

- **Décision de l'utilisateur** (conversation « proto ») : style **Pop-up papier** pour la suite : la ville est une maquette de cartes imprimées posées debout sur une table, sous un projecteur. Tranche le chantier 17. Florence : décider plus tard, après l'essai de Wrocław (choix de l'utilisateur).
- **Moteur** : `moteur/cozy.js` (+ démo `moteur/index.html`, `moteur/ville.js`, ouvrir `moteur/#popup`), copié de l'artefact « Cozy · moteur léger » (https://claude.ai/artifact/GobmK8u4ej7FzHRSBjs27Q). Ajouts du 9/12 : `Cozy.create(canvas, { renderer, scene, camera })` se greffe sur un rendu existant (ni boucle ni réglage de taille) ; horizon courbé dans l'axe de la caméra (`uBendDir`) ; `uCut` efface feuillage (part 5) et lanternes (part 6) entre la caméra et le joueur ; `uTint` (nuit, fenêtres jaunes épargnées) ; `Atlas.redraw`.
- **Dans le jeu** : `popup.js`, chargé seulement avec `?rendu=popup` (index.html). Dans `town.js` : `POPUP` (renderer avec pochoir, pas de carte d'ombres, pas de chaîne d'effets, pas de chargement des personnages Meshy), `PVPopup.install(...)` juste avant le `return` de `buildTown`, `popup.frame()` avant le rendu. La ville en pâte reste construite et touchable (calque 0, invisible) ; les cartes (calque 1) suivent ses objets (`item(id)` : `tree`, `streetlamp`, `bench`, `fountain`, `stall`, `postbox`, `bicycle`, `cat`, `dog`, `pigeon`, bâtiments de `B`, habitants via `o.lk`, joueur, `trainG.userData.popTrain`, gare `userData.popStation`). Bulles et pastilles (sprites) gardées.
- **Mesures sans écran** : téléphone simulé 60 img/s, 13 à 27 appels de dessin, 6 000 triangles (pâte : ~150 appels, 450 000). Pas encore mesuré sur l'iPhone 13 mini : `?rendu=popup&pays=pl&debug`.
- **Vérifié** : `jour1_pl.py` passe en entier en pop-up (adresse avec `&rendu=popup`), et sans pop-up (jeu inchangé). Rendus : place, gare, nuit (`PVDBG.setHour(22)`).
- **Pas encore en cartes** : intérieurs (boulangerie de Tom, bar mleczny : encore en pâte), cabine, décor de Noël, chats et habitants seulement dessinés en code (illustrations Gemini à faire, une conversation, bouches de rechange). Le modèle Meshy du joueur se charge encore (invisible).
- **Suite proposée** : mesure iPhone ; cartes des personnages ; boulangerie en pop-up ; Édimbourg puis les autres villes.

## 9/12, 13 h : piste D « pixel art » (le monde entier en pixels)

- Demande : un style graphique complètement différent pour le monde. Réponse : **`?rendu=pixel`**. La scène est rendue en basse définition (un pixel du jeu = 3 pixels d'écran sur téléphone, 4 sur ordinateur), agrandie sans lissage (`image-rendering: pixelated`), ramenée à une palette fixe de 32 couleurs (`PX_PAL` dans `town.js`) avec un tramage ordonné 4×4 et un contour sombre d'un pixel sur les silhouettes.
- Avantage décisif : on calcule environ 10 fois moins de pixels, donc c'est le rendu le plus léger de tous ; il n'est jamais coupé par le réglage automatique de qualité (et il fige la résolution).
- Ajouté au canevas Claude Design (rangée D : planche, Édimbourg, Coyoacán, Florence, détail en taille réelle).
- Limites connues : léger scintillement des pixels quand la caméra bouge (pas de calage sur la grille), enseignes illisibles dans le décor (les mots restent dans l'interface).

## 9/12, 11 h : nouveau design (interface et graphismes) proposé avec Claude Design

- Demande de l'utilisateur : faire tourner Claude Design pour proposer un tout nouveau design de Chatterville, interface **et** graphismes.
- **Trois pistes graphiques rendues pour de vrai dans le moteur**, derrière `?rendu=` (marche dans n'importe quelle ville) :
  - `aqua` : carnet d'aquarelle (lavis, encre sépia, grain du papier) ; c'est le rendu par défaut de Florence ;
  - `bd` : ligne claire façon bande dessinée (trois valeurs par couleur, trait noir régulier, blancs papier d'album) ;
  - `affiche` : affiche de voyage en gouache (palette réduite, ombres bleu nuit, lumières crème, contours dans la couleur, grain mat) ;
  - `non` : rendu normal. Une seule passe plein écran pour les trois (`makeAqua` dans `town.js`, shaders `AQ_FS`, `BD_FS`, `AF_FS`). Le contour se calcule sur les ruptures de profondeur (laplacien), donc les sols en pente ne se couvrent pas de traits.
- Captures sans interface, format téléphone, rendu 2x, dans 3 villes (Édimbourg, Coyoacán, Florence) : `outils/tests/rendus_pistes.py` (cache l'interface, les pastilles du décor et `#wordTag`).
- **Maquettes Claude Design** : https://claude.ai/artifact/UXMtPwGCmzZToG1LqGGWRQ (« Chatterville : nouveau design »). Une planche « Aujourd'hui », puis pour chaque piste une planche (couleurs, écriture, pièces, décor) et trois écrans téléphone : ville, dialogue, révision. Les décors sont les vraies captures du moteur.
  - A « Carnet de voyage » : Fraunces, Literata, traduction au crayon (Caveat), tampons, étiquettes de bagage ; Florence.
  - B « Ligne claire » : bulles attachées au personnage, cartouches jaunes pour l'objectif, traduction en « note du traducteur » ; Bangers et Comic Neue ; Coyoacán.
  - C « Affiche de voyage » : grand titre de ville, progression en ligne de chemin de fer, aplats ; Big Shoulders et Work Sans ; Édimbourg.
  - Recommandation de Claude : B pour l'interface du jeu (les bulles disent qui parle, le rendu est le plus léger, il unifie les modèles faits main et ceux de Meshy) ; l'aquarelle reste possible comme rendu propre à un pays (Florence).
- Rien n'est décidé : l'utilisateur choisira une piste (ou un mélange) avant tout chantier d'interface.

## 8/12, 21 h 30 : rendu « aquarelle » pour Florence (brouillon)

- Passe de rendu plein écran dans `town.js` (`makeAqua`), active sur `?italia`, `?noaqua` pour comparer. Mêmes personnages. Reste à faire : mesure sur iPhone, interface (pastilles du haut) aux couleurs du papier, buissons du premier plan trop granuleux.

## 8/12, 21 h : Italie, prototype « Il registro » (chapitre 1)

- Caché derrière **`?italia`** (`it-data.js`, `jour-it.js`, palette et cyprès dans `town.js`, style dans `style.css`). Test : `outils/tests/jour1_it.py`.
- Niveau intermédiaire : phrases entières, Lei / tu, lecture du registre de 1944 et du carnet d'Ines (1966). Style « carnet d'aquarelle » (sépia, papier, ocres).
- À faire avant les voix : relecture de l'italien par un natif. Voix : synthèse du navigateur en attendant.

## 8/12, 20 h : passe téléphone (gain modeste, mesuré)

- Détail des formes sur téléphone : `DET` .7 → .5, boîtes arrondies avec moins de lignes, neige 220 → 100 flocons. Mesure sans écran (Édimbourg, vue téléphone) : **183 000 → 170 000 triangles par image** (-7 %), 63 appels de dessin. Rendu vérifié sur capture.
- Déjà en place avant cette passe, donc rien à gagner : pas de halo (bloom) sur téléphone, ombres refaites seulement quand le soleil bouge, personnages sans ombre projetée.
- `?trimesure` : remplit `window.PVTRI` (triangles par objet avant la fusion du décor). Résultat : les boutiques font ~10 000 triangles chacune, les personnages en code 10 000 à 15 000 chacun (cachés dès que leur modèle Meshy est chargé).
- **Conclusion** : les triangles ne sont probablement pas la cause des saccades sur iPhone (170 000 triangles et ~400 000 pixels, c'est peu pour cet appareil). Pistes : à-coups pendant le chargement des modèles (un par un, pendant qu'on joue), compilation des matériaux, ramasse-miettes. **Il faut une capture `?bench` ou `?debug` prise sur l'iPhone** pour trancher. La version « légère » du matériau a déjà été essayée le 5/12 et retirée (pire sur iPhone).

## 8/12, 19 h : place vidée, onde de voix, révision, proposition de compte, prix sur le site

- **Plus aucun passant** (ni le promeneur ni son chien) dans les trois villes : « toujours trop de PNJ ».
- **Onde de voix** : au-dessus de la tête de celui qui parle (`waveT` dans `town.js`) et dans la bulle (`#dWave`, classe `speaking` sur `<body>`, posée par `extras.js`).
- **Révision** : `PVRevise(mots, suite)` dans `extras.js`, au matin d'un nouveau jour (Wrocław jours 2 et 3, Coyoacán jour 2) : on entend un mot de la veille, on touche la bonne image, 5 questions. Coupée pendant les tests (`?test`), sauf avec `&rev`.
- **Proposition de compte** : `PVAskSignup()` en fin de jour ou de chapitre, pour les invités, au plus une fois tous les 3 jours. Sans effet en `?local`.
- **Interface** : pendant un chapitre, le haut de l'écran cache la série, l'objectif de minutes, la photo et l'heure ; la bulle perd deux lignes d'aide (rangement à gauche sur grand écran retiré le soir même : elle sortait de l'écran).
- **Site** : phrase pour les acheteurs (« Pay once, keep it forever: no subscription, no ads ») et section « Pricing » (gratuit / une ville ~10 € / toutes les villes ~20 €, marquées « Not on sale yet »). **Aucun paiement réel** : il faut un compte marchand de l'utilisateur.
- Décision de l'utilisateur : **pas d'abonnement** ; l'univers continue après la première histoire (d'autres voyages dans le pays, vendus à part).
- Pas fait : voix ElevenLabs (le connecteur de la session ne permet pas de récupérer les fichiers dans le dépôt), modèles Meshy de Crane et Babcia (plafond de téléchargements jusqu'au 27/12), caméra face à celui qui parle, écrans d'accueil en moins.

## 8/12, 18 h : modèle économique creusé (rien de décidé par l'utilisateur)

- Doc « Chatterville : modèle économique » : https://claude.ai/artifact/Ux5VnRCycoab7dvq26zfy7
- Recommandation de Claude : début de chaque ville gratuit ; **achat unique par ville (~10 €) et pack (~20 €)** sur le site (via un intermédiaire qui gère la TVA) et sur Steam ; abonnement seulement plus tard (trois villes complètes, rythme régulier) ; écoles en parallèle. Avant tout : mesurer l'audience, le coût d'un joueur (la reconnaissance vocale sur iPhone passe par ElevenLabs, payante) et tester le prix en prix libre.
- Le site dit pour l'instant, à la demande de l'utilisateur : « modèle en réflexion, proche de Duolingo ». L'ancien « freemium, ~10 €/an » du PRD n'est plus une décision ferme.

## 8/12, 17 h 30 : site refait dans l'esprit de polderanimation.com

- Demande : le site « faisait trop IA » et les images étaient trop zoomées. Nouveau site : fond bleu uni, Inter, en-tête logo + pastilles, grande image en haut, grilles d'images 16:9 non recadrées avec un titre simple dessous, peu de texte.
- Nouvelles captures en paysage, caméra plus large : `?large` dans l'adresse du jeu permet de dézoomer plus loin (utile aussi pour filmer les vidéos), et `PVDBG.zoom(z)` en mode `?debug`.

## 8/12, 17 h : Édimbourg, chapitre 3 « La fête d'Arthur » codé en texte (sans voix)

- Nouveau fichier `chapitre3.js` (module branché sur les crochets de `PVStory`, comme `jour1-pl.js`), état dans `L.ch3` (étapes `crane`, `tom`, `ask`, `when`, `invite`, `party`, `done`). Proposé par une carte à la fin du chapitre 2, ou à l'ouverture du jeu si le chapitre 2 est fini.
- Déroulé : Crane et son papier daté ; Tom propose la fête ; **calendrier** (on barre les jours où chacun n'est pas libre, erreur refusée) pour Tom puis Rosa, Leo, Mrs Brodie, Mr Okafor, Sam, dans l'ordre qu'on veut ; question « quand ? » ; **invitation** à remettre dans l'ordre ; Mrs Brodie ; la fête (Rosa, Okafor, Leo), Crane, Pemberton ; carte de fin.
- Mr Crane : personnage en code (`crane` dans `STORY_ACTORS`, Édimbourg seulement). Duke n'existe que dans les légendes. Finn = l'acteur `thief`. La fête se passe sur la place, pas dans la maison.
- Textes du chapitre 2 corrigés (plus de « promesse de vente »). Les aides du chapitre 3 n'existent qu'en français et en anglais.
- Test : `outils/tests/chapitre3.py` (passe). Chapitres 1 et 2 repassés. À faire : voix (une nouvelle : Crane), modèles Meshy de Crane et Duke, relecture par l'utilisateur.

## 8/12, 14 h 30 : site de présentation et campagne Instagram / YouTube (rien publié sur les réseaux)

- **Site de présentation** : `site/index.html` + `site/img/` (captures faites sans écran, en qualité haute : `pv_perf=high`, rendu 2x). Publié en page privée sur claude.ai (https://claude.ai/artifact/5pXuj42aGcH59xZCgAMrje). Comme il est dans le dépôt, il est aussi en ligne à hbasch.github.io/petite-ville/site/ (lien nulle part). Formulaire « Participer » : prépare un e-mail vers hadrienbasch@gmail.com (pas de serveur) ; à remplacer par FormSubmit une fois validé.
- (8/12, 15 h) **Site passé en anglais**, plus lisible (texte 18 px, encre plus foncée) et plus crédible : chiffres vérifiables (3 villes, 12 mots par jour, 424 répliques enregistrées : 333 anglais + 91 polonais, interface en 7 langues), sources de la méthode (TPR d'Asher, ALG de J. Marvin Brown), section « Who is making it », captures Mexique en interface anglaise. Les captures d'Édimbourg restent en interface française (on ne peut pas apprendre l'anglais avec l'interface en anglais) : signalé sur la page.
- **Campagne** : doc « Chatterville : campagne Instagram et YouTube » (https://claude.ai/artifact/VBiaeggYd3V4z2hGXgGGGx) : avis « trop tôt pour lancer, bon moment pour construire en public », modèle économique, angle, 9 posts Instagram rédigés, 4 Shorts + 1 devlog, calendrier 4 semaines, mesures, liste avant le premier post.
- **Modèle économique rappelé** : freemium, abonnement annuel ~10 € (début de chaque ville gratuit). Frontière gratuit / payant à écrire (était dans `LISEZ-MOI-REPRISE.md` sur le PC).
- Bloquants avant de poster : fluidité iPhone, voix générées en offre gratuite ElevenLabs (inutilisables en promo), polonais non relu.

## 8/12, 0 h 15 : Mexique, jour 2 « Dos tacos, una agua » codé en texte

- `jour-es.js` : étapes `d2_*`, fin `done2`, enchaîne après le jour 1. Lupita (chaise, pied bandé) dirige : marché avec Maya (trois tomates rouges, au MERCADO = l'ancienne mairie), service à la fonda (deux tacos, une grande eau, salsa verte), le soir la photo de la grand-mère (fil rouge ouvert). Test : `outils/tests/jour2_es.py`.
- Fil rouge prévu : tenir la fonda jusqu'à ce que Lupita remarche, découvrir l'histoire de la grand-mère, final à l'autel du Día de Muertos. Jour 3 à écrire.
- Le connecteur ElevenLabs de la session ne fait pas de musique (voix et bruitages seulement).

## 7/12, 23 h 30 : Mexique, ambiance refaite (demande : « complètement différente ») et vérification

- Dans `town.js`, pays `mx` : sol de terre claire (plus de pelouse), soubassements peints sur les façades, corniches de couleur, jacarandas violets et pétales violets, papel picado (fanions rectangulaires dentelés), lumière très saturée, cactus et agaves en pot entre les maisons, ni neige ni chalet de Noël.
- (7/12, minuit) Ajouts : fontaine aux coyotes à la place de la théière (bronze, sans filet d'eau), volcan enneigé au loin, sol plus chaud (`#e3a04e`).
- Reste pour une vraie ambiance : musique et sons mexicains (à générer, donc dépense à valider), kiosque à la place de la fontaine, étals de marché, un bus à la place du train, personnages propres.
- Tests repassés après tous les changements du jour : chapitres 1 et 2, interface, jours 1, 2, 3 polonais, reprise polonaise, jour 1 espagnol. Aucun échec.
- À corriger en codant le ch. 3 : la légende de fin du ch. 2 parle encore de « promesse de vente ».

## 7/12, 23 h : Wrocław jour 3 et essai Mexique, **codés en texte, sans voix**

- **Wrocław jour 3 « Babcia »** : dans `jour1-pl.js` (étapes `d3_*`, fin `done3`), enchaîne après le jour 2. Babcia est un personnage en code (`babcia` dans `STORY_ACTORS`, Wrocław seulement) en attendant le modèle Meshy de la grand-mère au manteau vert (27/12). Sa maison est la dernière de la rue (`house`), juste après la limite de marche : la scène se déclenche en arrivant au bout. Test : `outils/tests/jour3_pl.py`. **Voix à enregistrer** (Babcia et Pani Brodzka sont deux voix nouvelles) : la synthèse du navigateur parle en attendant. Polonais non relu par un natif.
- **Essai Coyoacán (espagnol)** : adresse `?mexico` seulement, rien dans le choix de langue. `mx-data.js` (la langue « es » reprend les tables anglaises pour que rien ne casse), `jour-es.js` (jour 1 « La fonda »), pays `mx` dans `town.js` (palette, enseignes, toits plats, pas de neige). Tía Lupita = modèle de Mrs Brodie. Test : `outils/tests/jour1_es.py`. Reste : jour 2, vrai décor (marché, kiosque), contenu libre en espagnol, voix.
- Édimbourg ch. 3 : la « promesse de vente » est simplifiée (Crane dit « Arthur sold me his house », le papier ne montre qu'une date). Pas encore codé : c'est le prochain chantier.

## 7/12, 22 h : suite des histoires, scripts écrits, **à valider** (`SCRIPTS-A-VALIDER.md`)

- Édimbourg ch. 3 : l'utilisateur a choisi la version A, « La fête d'Arthur » (trouver un soir où tout le monde est libre sur un calendrier, inviter, la fête où les souvenirs démontent le faux de Crane). Remplace le brouillon « Le faux de Crane » du 29/11.
- Wrocław jour 3 « Babcia » : proposition (chemin en TPR, fleurs, porte n° 7, retrouvailles ; Babcia devient la source du polonais des jours suivants). Le modèle Meshy de Mrs MacLeod servirait pour Babcia.
- Nouvelle langue : espagnol à Coyoacán (jours 1 et 2 en brouillon), recommandé plutôt que le suédois.
- **Rien n'est codé ni enregistré.** Prochaine étape après validation des répliques : coder le chapitre 3 d'Édimbourg (Crane et Duke en code), test `chapitre3.py`, puis les voix en une prise.

## 7/12, 17 h 30 : vérification complète (`town.js?v=126`, `jour1-pl.js?v=6`)

- Tests passés avec les nouveaux modèles : `chapitre1`, `jour1_pl`, `jour2_pl`, `interface`.
- Chargement des personnages Meshy : d'abord les visibles et proches du joueur, ensuite ceux de l'histoire pas encore en scène (`town.js?v=127`).
- Wrocław : Mr Okafor s'appelle **Pan Nowak** et Mrs Brodie **Pani Brodzka** (noms d'affichage seulement, voix inchangées).

## 7/12, 14 h : Fiona en Meshy ; Mrs MacLeod générée mais pas téléchargée (`town.js?v=125`)

- Fiona : `assets/fiona.glb` (plus de clone de Maya, `GLB_CLONES` vide).
- **Mrs MacLeod** est générée et texturée dans la bibliothèque Meshy (compte lekajjohn9, « Grandma » au manteau vert), mais le compte gratuit a atteint **20 téléchargements par mois** (remise à zéro le 27/12). À télécharger à ce moment-là (ou depuis un compte payant), puis `reduce-perso.mjs` et une entrée `macleod` dans `GLB_CHARS`.
- Images Gemini : compte hadrienbasch@gmail.com (Pro) quand le compte gratuit est à court.

## 7/12, 13 h 45 : Pemberton, PC Jones, le voleur en Meshy (`town.js?v=124`)

- Même chaîne. Test `chapitre1.py` passé, PC Jones vérifié en capture. Restent : Mrs MacLeod et la vraie Fiona (quota d'images Gemini atteint sur le compte lekajjohn9 ; l'utilisateur indique le compte hadrienbasch@gmail.com).

## 7/12, 13 h 30 : Mrs Brodie et la Maluch en Meshy (`town.js?v=123`)

- Même chaîne que Sam (images dans `outils/meshy/images`). Brodie : `GLB_CHARS.brodie` ; voiture : `glbProp(car, 'assets/maluch.glb')` (remplace la voiture en code, rotation auto). 105 crédits dépensés au total pour Sam, Brodie, voiture. Restent en code : Pemberton, PC Jones, le voleur, les clients du chapitre 2 ; Fiona est un clone de Maya.
- Astuce Gemini : rester dans la même conversation que l'image précédente (le style suit) ; une nouvelle conversation a planté une fois.

## 7/12, 13 h 15 : Sam en modèle Meshy (`assets/sam.glb`, `town.js?v=122`)

- Chaîne faite par Claude dans Chrome : Gemini (une image de face, référence Rosa) → Meshy 7.5 image vers 3D (texture, pose A, privé, **sans découpe** : le jeu fait son propre squelette sur un seul maillage, comme Tom et Rosa) → téléchargement → `node outils/meshy/outils/reduce-perso.mjs entrée.glb assets/x.glb 4000 1024` (791 000 → 4 000 triangles, gratuit, pas de low-poly Meshy payant). Réglages dans `GLB_CHARS.sam`.

## 7/12, 13 h : cohérence (`town.js?v=121`)

- Fiona reprend le modèle Meshy de Maya (sweat rouge, cheveux blonds, peau claire) en attendant `fiona.glb` : `GLB_CLONES` dans town.js. Sam et Mrs Brodie restent en code : aucun modèle existant ne leur va sans faire un sosie (Tom, Rosa, Leo). Retirer l'entrée de `GLB_CLONES` quand le vrai modèle arrive.

## 7/12, midi : pratiquer le polonais au jour 1, micro, peau claire à Wrocław (`app.js?v=87`, `jour1-pl.js?v=5`, `town.js?v=120`)

- Micro : « Okej » entendu mais refusé, car les réponses du jour 1 n'étaient que des emojis (rien à reconnaître). Chaque geste porte maintenant sa phrase polonaise (`SAY` dans jour1-pl.js), affichée, écoutable, et reconnue au micro.
- Peau claire à Wrocław pour Maya, Rosa, Okafor (texture éclaircie au chargement). Vérifié en capture pour Maya et Rosa.
- Voiture reculée dans la ruelle ; liste Meshy à refaire : `outils/meshy/A-FAIRE.md`.

## 7/12, 10 h 30 : fluidité, ce que la mesure dit (`town.js?v=118`, `clay.js?v=28`)

- **Mesure (sans écran)** : image = 80 appels et 236 000 triangles sur PC, 81 appels et 191 000 sur téléphone. Le décor fusionné pèse 140 000 à 170 000 triangles, mais c'est une **longue traîne** de petites formes (aucune ne domine) : pas de gain facile là. Les modèles Meshy sont légers (3 000 à 6 000 triangles) ; les personnages **en code** (Sam, Fiona, Brodie) pesaient 20 000 à 23 000 chacun.
- **Fait** : personnages en code allégés (tête 44 → 32 segments, corps tournés), environ 5 000 triangles de moins chacun ; boîtes arrondies sans segments demandés : 3 segments posés au début de l'arrondi au lieu de 6 réguliers (gain réel faible, presque toutes avaient déjà leurs segments) ; **PC au palier « allégé » : ombres fixes comme sur téléphone** (personnages avec ombre peinte, carte refaite seulement quand le soleil bouge), ce qui supprime la passe d'ombres, plus lourde que l'image.
- **Conclusion** : la géométrie n'est pas le gros levier. Restent deux inconnues à lever **sur les vrais appareils** : (1) le PC portable tombe au palier « allégé » avec une RTX 5080, ce qui fait penser que le navigateur utilise la puce graphique intégrée : lire la ligne GPU de « Signaler un bug » ou `?debug` ; (2) iPhone : la capture `?bench` n'a jamais été envoyée, elle dira si c'est le dessin (pixels, shader de pâte) ou le script.
- Pistes suivantes, par ordre : shader de pâte moins cher par pixel sur téléphone (grain et relief), ombres des arbres (56 000 triangles) en ombre peinte, découpage du décor fusionné par bâtiment pour que le hors-champ ne soit plus dessiné.

## 7/12, 10 h : krasnale, carte postale, table des pierogi, mains rondes, bras (`town.js?v=117`, `jour1-pl.js?v=4`, `app.js?v=86`, `style.css?v=61`)

- **Krasnale et licornes** : toucher une figurine ne faisait rien (les objets n'étaient plus touchables depuis le 28/11, et les figurines n'étaient pas dans la liste des exceptions). Corrigé : mot affiché + ajout à la collection.
- **Carte postale de Babcia** : traduction sous la carte (« Chéri, je t'attends. Mamie » · rue Kuźnicza, numéro 7).
- **Bar mleczny** : table ronde avec pierogi et trois tabourets ; au jour 2, le joueur, Tom et Maya s'y assoient (`T.milkSit` / `T.milkStand`), les passants sont cachés pendant le repas (`T.crowd`).
- **Mains rondes** pour tous les personnages Meshy (Tom, joueur, Rosa, Okafor, Leo) : poignet trouvé tout seul (bout des doigts moins 0,081 × hauteur, réglé sur Maya). `window.PVMRAW` / `PVMITT` pour les valeurs. **À regarder en vrai.**
- **Bras moins mécaniques** : animation des modèles mise à jour 30 fois/s au lieu de 12, bras amortis et légèrement désynchronisés.
- « Trop de choses dehors » : à préciser par l'utilisateur (seuls les passants sont cachés pendant le repas).

## 7/12, 9 h 40 : retours de l'utilisateur sur la v1 (`town.js?v=115`, `scene.js?v=38`, `app.js?v=85`, `jour1-pl.js?v=3`)

- **Fait** : arrivée de Maya au début du jour 1 PL plus rapide (légende 1,5 s, pas de loin 4,2 m/s) ; clochette de porte baissée (.4 → .15) ; « No bed » devient « Nie mam łóżka. » (+ geste) ; légende qui explique pourquoi on dort chez Tom (boulanger, lit libre au-dessus) avant la nuit ; **Leo (et tout habitant assis) en modèle 3D s'assoit vraiment** (figurine descendue, jambes en avant) ; **boulangerie** : plafonnée à ~60 im/s et rendue en 1,25 au lieu de 2 sur PC ; **Wrocław** : un seul passant au lieu de deux, peau claire et cheveux châtains pour les variantes.
- **Prompt Meshy de la voiture** : `outils/meshy/PROMPTS-OBJETS.md` (à générer par l'utilisateur, puis Claude la place).
- **À valider avec l'utilisateur** : la réplique de Tom en polonais (« Tu n'as pas de lit ? Chodź, nad piekarnią jest łóżko ») est inchangée car la changer oblige à refaire sa voix ; Maya, Rosa, Okafor et les autres personnages partagés entre villes gardent leur peau actuelle ; le polonais « szybko, pociąg jest tu » coupé en fin d'audio vient du fichier mp3 (`audio/pl/tom2-02.mp3` ou voisin), à refaire en coupant moins ; mains toujours étranges (modèles Meshy) ; « problèmes d'animation » à préciser.
- Triangle jaune sous la bulle de dialogue : indique de choisir une réponse dans le cadre en dessous.

## 7/12, matin : « mon PC chauffe dès que je lance la v1 » (RTX 5080 portable) — `town.js?v=114`, **à valider sur le PC**

- **Diagnostic (sans écran, donc en travail demandé, pas en degrés)** : la carte d'ombres était refaite 1 image sur 2 en permanence sur PC, même immobile ; cette passe coûte plus que l'image elle-même (+121 appels et +284 000 triangles, contre 78 appels et 241 000 triangles). S'y ajoutaient le canvas avec son propre anticrénelage alors que la chaîne d'effets rend déjà en multi-échantillons, et 60 im/s constantes sans repos. Faux soupçon écarté : les nuages ne coûtaient rien (hors du cadre de la carte d'ombres).
- **Fait** : ombres refaites vite seulement si quelque chose qui projette bouge, sinon environ 5 fois par seconde (mesuré : 0,17 refonte par image à l'arrêt contre 0,5 avant, en test sans écran lent) ; passants, pigeons et nuages hors de la carte d'ombres (ombre peinte conservée) ; canvas sans anticrénelage propre sur PC ; **repos à 30 im/s** après 1,2 s d'immobilité (PC seulement ; ignoré par la qualité adaptative, le journal des saccades et `?bench`).
- **Pour comparer la chauffe** : `?fps60` (sans repos), `?nobloom` (sans bloom). Le bloom n'a pas été touché : le réduire élargit le halo, donc ça change l'aspect.
- **Non fait, pistes** : en marche, la passe d'ombres reste à 30 fois par seconde (décor 169 000 triangles, arbres 56 000 à ~4 300 chacun, personnages 113 000) ; alléger les arbres (moins de segments) ou le décor dans la carte d'ombres ; mesurer le vrai temps GPU avec une requête de minuterie (`EXT_disjoint_timer_query_webgl2`) sur le PC de l'utilisateur ; résolution 1,25 sur PC (1,0 ferait ~35 % de pixels en moins mais plus doux sur écran très net).
- Tests passés : `chapitre1.py`, `interface.py`, `jour1_pl.py`. Outil ajouté : `window.PVDBG.shadowWhy()` (ce qui déclenche la refonte rapide) et `PVDBG.idle()`.

## 6/12, 18 h : « ça lague quand on passe d'une zone à l'autre », essai de place ronde

- **Cause 1, premiers affichages** : three.js ne prépare un shader et n'envoie une texture qu'au premier affichage d'un objet ; en marchant, chaque nouvel objet à l'écran coûtait (sur iPhone, des dizaines à des centaines de ms). Corrigé : `prewarm()` dans `town.js`, rendu « à blanc » de toute la ville au départ, puis quand les modèles Meshy sont arrivés. Mesuré sans écran : plus aucun shader compilé pendant une marche dans toute la ville.
- **Cause 2, boulangerie** : son rendu (`scene.js`) était en 1,5 avec anticrénelage sur téléphone, soit environ 3 fois plus de pixels que la place. Mesuré : 4 im/s dedans contre 21 sur la place. Aligné sur la place (1,15 sans anticrénelage, résolution retenue). Entrer et sortir ne fait plus de gel, sauf la toute première entrée (construction de l'intérieur, sous le voile « La boulangerie ouvre ses portes… »).
- **Place ronde façon v2** : la variante existe déjà (`?place=ronde` : fontaine au centre, boutiques en cercle). Mesure sans écran à vue égale : environ 40 % d'images en moins que la rue (9 contre 16 im/s), car on voit plus de choses à la fois (environ 130 appels de dessin contre 75). Le chapitre 1 marche jusqu'à Maya ; le test bloque à Pemberton (à vérifier en ronde).
- **Gros poste de dessin trouvé** : les personnages faits en code (Sam, Jones, Pemberton, Brodie, Fiona) font chacun 16 à 20 morceaux, soit environ 90 appels de dessin pour 5 personnages. Les regrouper profiterait à la rue comme à la ronde.

## 6/12, 17 h : ombres, gels, écarts avec le PRD

- **Ombres** (« les ombres buggent ») : au palier « allégé », le téléphone passait la carte d'ombres de 1024 à 512 (ombres floues et baveuses, à-coup au changement) et la refaisait une image sur trois pour rien (les personnages n'en projettent pas sur téléphone). Corrigé : carte toujours à 1024, refaite seulement quand le soleil bouge d'au moins 0,5° ou qu'un objet apparaît. Sur PC, une image sur deux (une sur quinze faisait sauter l'ombre des personnages).
- **Gels** :
  1. Un dialogue fini restait jusqu'à 12 s à l'écran : les répliques muettes (sans voix enregistrée) gardaient un « temps de lecture » de 1,5 s + 0,12 s par lettre, qui s'additionnait dans la file. Raccourci : la bulle de fin se ferme en environ 3,5 s. C'est sans doute une bonne partie des « moments de freeze ».
  2. Chaque baisse de qualité en cours de partie (résolution, ombres, passants) donnait un à-coup : le palier est maintenant retenu pour la partie suivante (`pv_q_m`).
  3. Le journal des saccades note la cause probable (`PVEV`) : en cas de gel, faire « Signaler un bug », le rapport le contiendra.
- Tests : `chapitre1.py` et `chapitre2.py` passent. `interface.py` : l'achat de pâtée n'était vu qu'au bout de 12 s, c'était le même gel ; il passe maintenant en 3,5 s.

## 6/12, 14 h : retour à la v1, chantier fluidité

- **Décision de l'utilisateur** : la v2 est « beaucoup moins bien » ; la **v1 (jeu principal, racine du dépôt) reste la base**, tout y est prêt (missions, histoires). La v2 reste en ligne sur `/v2/` mais on n'y travaille plus. Ça annule la décision du matin.
- **Problème à régler** : la v1 rame sur iPhone 13 mini. On ne coupe plus à l'aveugle (la version légère du 5/12 avait échoué) : on mesure d'abord sur le vrai téléphone.
- **Outil ajouté** : `?bench` (`town.js`, `benchStart`) : 9 s après l'arrivée dans la ville, il coupe un élément à la fois (ombres, personnages, décor fixe, résolution 0,75 et 0,5, tout), 5 s chacun en faisant tourner la caméra, et affiche images/s, temps du script et saccades. Lien à ouvrir sur l'iPhone : hbasch.github.io/petite-ville/?bench (lancer une partie, ne plus toucher, capture du cadre).
- **Lecture** : si « script » est haut (plus de ~8 ms), c'est le processeur (code) ; sinon c'est le dessin. Le gain le plus fort entre les lignes dit quoi alléger.

## 6/12, suite : la v2 de Gemini reprise, vérifiée et poussée (commit `6685d11`)

- **Repris** le travail de Gemini (jamais poussé, dossier `C:\Users\hadri\.gemini\antigravity\scratch\chatterville-v2`) dans `v2/` : histoires dans `v2/src/story-en.js` et `v2/src/story-pl.js`, boulangerie de Tom avec ardoise des prix, étal de Fiona (Kasia à Wrocław), carte postale de maman (Mrs Brodie), 4 valises devant le Ratusz, carte de Babcia. Chemins remis en `../assets` et `../audio`. En ligne : hbasch.github.io/petite-ville/v2/ (`?lang=en` ou `?lang=pl`).
- **Vérifié sans écran** (`outils/tests/v2/v2play.py LANG [itérations] [-1 = recharger à chaque étape]`, outil `?debug` → `window.V2DBG`) : Édimbourg ch. 1 et 2 de bout en bout avec la carte postale et le courrier de maman ; Wrocław jours 1 et 2 de bout en bout ; rechargement de la page à chaque étape des deux histoires ; achat chez Fiona et Kasia (`v2shop.py`). Aucune erreur JavaScript.
- **Corrigé** : voix robot remise par Gemini → silence (décision du 4/12) ; répliques de fin et « Pardon ? » du jeu principal remises (Gemini les avait enlevées) ; sortir de la boulangerie pendant le service bloquait la partie ; fin du ch. 1 : « Explorer d'abord » ou un rechargement bloquaient avant le ch. 2 (carte reproposée au chargement et en entrant chez Tom) ; Wrocław : objectif manquant au guichet, repère sur Rosa (au repère fixe on ne pouvait parler qu'à Maya).
- **Voix** : Wrocław 38/38 répliques d'histoire voisées. Édimbourg : aucune réplique de l'histoire d'Arthur n'a de voix (pareil dans le jeu principal : les 333 voix anglaises viennent de l'ancienne pratique libre, compte gratuit). Silence donc, en attendant une décision.
- **Écarts voulus de Gemini, gardés** : Tom fait travailler dans sa boutique (« Come inside the bakery », service avec l'ardoise), le courrier de maman arrive dès la fin du ch. 1.
- **Pas testé** : sur un vrai iPhone (à faire par l'utilisateur), personnages Meshy (le test sans écran garde les personnages en code).

## 6/12 : décision sur la base du projet

- **On continue sur le code v2 (`v2/`), avec les histoires du jeu principal** (Édimbourg « La maison d'Arthur », Wrocław jours 1 et 2 « Zgubiona walizka » et « Czerwona walizka »). Les versions raccourcies de v2 (chapitre 1 en 4 étapes, jour 1 où la valise est retrouvée chez Maya) sont à remplacer. Résumé complet des deux histoires pour reprise par une autre IA : `HISTOIRES-RESUME.md`.

## 5/12, 13 h → 15 h : lenteur sur iPhone 13 mini, mains de Maya, « version légère » essayée puis retirée

- Retour de l'utilisateur : le jeu rame et saccade sur iPhone 13 mini ; mains de Maya tordues ; « deux personnages l'un au-dessus de l'autre quand ça charge ».
- **Mesure** (profil JavaScript, iPhone simulé) : le script du jeu pèse moins de 5 % du temps d'une image ; le reste est le dessin. L'émulateur ne reproduit pas le processeur graphique d'un iPhone : les vrais chiffres viendront du panneau `?debug` sur l'iPhone (images/s, saccades).
- **Version légère** (`?lite` : sans grain ni relief de pâte par pixel, ombres simples, résolution 1, sans filtres) : essayée le 5/12 midi, **plus lente et cassée** selon l'utilisateur (« ça rame 10 fois plus, tout bug »). **Retirée** (commit `dfc69a2`), le réglage gardé en mémoire est effacé. Cause non trouvée (piste : un shader qui ne compile pas sur iPhone).
- Capture `?debug` envoyée par l'utilisateur (écran large, sans doute le PC) : 53 img/s, 156 appels, 453 000 triangles, « qualité allégée » (la boucle allège seule), écran 111 Hz une image sur deux, 9 saccades en 19 s (301 ms), script 5 ms. Les saccades viennent probablement du chargement des modèles Meshy (décodage et « squelette » automatique en JavaScript, 0,1 à 0,3 s chacun sur PC, davantage sur iPhone) et de la compilation des shaders au premier affichage.
- **Mains de Maya** (et des passants faits sur son modèle) : le modèle Meshy a les doigts écartés en pose A ; bras baissés, ils faisaient des griffes. Les doigts sont rentrés dans le poignet au chargement et une main ronde en pâte, couleur de peau lue dans la texture, est accrochée à l'os du bras (`cfg.mitt` dans `GLB_CHARS.maya`, `rigGlb`). Commit `f85bce1`. Les autres modèles (Rosa, Leo, joueur) ont déjà des mains rondes.
- **Deux personnages superposés au chargement** : pas reproduit (téléchargements des modèles ralentis exprès : la version en code s'affiche puis est remplacée, jamais les deux). Demander une capture au moment où ça arrive.
- Pistes suivantes si l'iPhone rame encore : préparer les shaders avant le premier affichage (`R.compile`), étaler le chargement des modèles Meshy, puis seulement après mesure sur iPhone : place plus petite ou rue droite.

## 4/12, nuit : test complet des jours 1 et 2 (agent)

- **Testé** (iPhone simulé, sans écran) : les deux jours de bout en bout, mauvais choix compris (pain, petite valise, étiquette 2·1·3) ; reprise après rechargement à **chaque** étape (`outils/tests/reprise_pl.py`, nouveau) ; les voix réellement jouées (relevé ajouté à `jour1_pl.py` et `jour2_pl.py`) ; positions (|u| ≤ 21) ; Édimbourg (`?pays=gb` et sans pays) démarre sans erreur. Aucune erreur console, aucune impasse après corrections.
- **Corrigé** (commits `9299406`, `37436f4`, `deb4acd`) :
  - **le bar mleczny n'existait pas** : B[8] (bout de la rue) n'est jamais construit dans la rue déroulée ; le soir du jour 2 menait à un point vide sans « ! ». Il prend **la place de la poste** à Wrocław (la boîte aux lettres et Brodie restent devant). **À valider par l'utilisateur.** Même cas pour le pub d'Édimbourg (jamais construit, non utilisé par l'histoire : pas touché) ;
  - `spot()` donne le point devant la vraie façade (avant : sur le cercle d'origine, faux pour les boutiques du bout de la rue) ; Maya partait vers le ratusz au lieu de la boulangerie (id `bakery` inexistant) ;
  - **Tom invisible** le matin du jour 2 (la caméra cadrait un pot de fleurs) et au bar mleczny : il est maintenant devant sa porte, puis devant le bar mleczny ;
  - Okafor restait planté à la gare ; Rosa restait au guichet sous Maya : elle rentre à sa boutique ;
  - une sauvegarde à `d2_card` **sautait la carte postale de Babcia** (le fil du jour 3) ;
  - micro dans un dialogue polonais : un « pas compris » plantait (pas de nœud `huh`) ; le 2e « pas compris » s'affichait en français (clé `touchIt` ajoutée dans toutes les langues) ;
  - le haut-parleur de « Dziękuję! », « Dobranoc! », « Smacznego! » était muet : il reprend le mot enregistré par Maya.
- **Voix** : les 74 répliques polonaises des jours 1-2 ont leur entrée `qui|texte` et leur mp3, et le jeu les joue. Coupes à **écouter** (analyse d'énergie, pas d'écoute possible) : mots du jour 2 coupés trop court, surtout `maya2-15` « tam » (0,17 s, fin coupée), `maya2-19` « czerwona » (fin coupée), `maya2-12` « kawa » (0,28 s), `maya2-14` « nie ma » (0,32 s), `maya2-17` « duża » ; `tom2-03` « Szybko! » attaque brutale (début du « Sz » rogné ?) ; `tom2-02` fin un peu sèche ; `okafor-02` « Bilet? » commence par 0,7 s de souffle/bruit avant le mot. Rien de régénéré.
- **Reste** : Okafor est contrôleur au jour 2 mais « farmaceuta » dans la promenade libre ; la valise en 3D est petite alors que l'histoire dit « duża » ; après un rechargement, la première réplique peut rester muette (voix pas encore chargées / pas de geste sur iPhone) ; reprendre à `d2_pierogi` refait le trajet jusqu'au bar mleczny.

- (Session principale, après l'agent) **Voix recoupées** depuis les prises brutes (gardées dans l'espace de travail) : les heures des mots ElevenLabs sont décalées jusqu'à 0,15 s, donc `cut_words.py` cherche maintenant le point le plus calme un peu de part et d'autre. Corrigés : les deux « Szybko! » de Tom (coupure 5,32 → 5,18 s, le second commençait au milieu du mot), « tam » / « gdzie » (19,84 → 19,91 s), « czerwona » / « niebieska » (22,04 → 21,75 s, forcé : « niebieska » commençait par la fin de « czerwona »). Restent à écouter par l'utilisateur : « kawa » (0,28 s, fin un peu sèche).

## 4/12, 22 h → 23 h : jour 2 polonais codé et doublé

- **Jour 2 « Czerwona walizka » dans le jeu** (`jour1-pl.js`, validé par l'utilisateur « yes go day 2 ») : après « Your first words », le jour 2 enchaîne au réveil ; une sauvegarde à « done » démarre aussi le jour 2. Étapes `d2_morning` (Tom, café ou croissant) → `d2_station` (Maya vient te chercher, gare, Okafor contrôleur) → `d2_town` (aller au ratusz) → `d2_counter` (Rosa au guichet **devant** le ratusz : grande/petite, rouge/bleue, numéros entendus « trzy, jeden, dwa », mauvais choix repris gentiment) → `d2_card` (carte postale de Babcia, ul. Kuźnicza 7, dessinée en HTML/CSS) → `d2_milk` / `d2_pierogi` (bar mleczny, « Smacznego! ») → nuit → « Your new words » (12 mots) → `done2` (promenade libre ; « le jour 3 arrive bientôt »). Les 4 valises ne sont qu'en émojis dans la légende (pas en 3D). Test sans écran `outils/tests/jour2_pl.py` : passe en entier, mauvais choix compris.
- **Voix** (762 crédits, une prise chacun, eleven_v4) : Maya = Olenka, Tom = Maciek (comme au jour 1), **Okafor = Kris** (`xQDd7bSUhw3q1ZYFC29k`), **Rosa = Kinga** (`hq1SDzCP9HutY7Ea9PAW`). Flows : Maya `0oNe5akTllkZU7UFbVd5`, Tom `U42bVKMmBEZQDeIMwYGd`, Okafor `AbXOPeSPc0x8iZmoYqYj`, Rosa `vzD7fHpZcF5RFFSH7W5c`. Fichiers `maya2-NN`, `tom2-NN`, `okafor-NN`, `rosa-NN` dans `audio/pl/` (91 répliques au total). La promenade libre reste **sans voix** (choix de l'utilisateur).
- **Découpe** : `cut_words.py` accepte maintenant un préfixe de fichiers (garde les enregistrements existants du même personnage) et, au lieu d'une heure, une paire [fin de la réplique précédente, début de la suivante] : les heures des mots sont **dans le résultat de la génération ElevenLabs** (`words`), pas besoin de Scribe. Avant, une coupure pouvait tomber dans le mot suivant (« tam » / « gdzie », les deux « Szybko! » de Tom).
- **Récupération des prises** : le Chrome relié à Claude n'était pas connecté à GitHub ; deux Chrome étaient reliés (« Browser 1 » et « Browser 2 ») : c'est **Browser 2** (`529082ba-…`) qui est connecté à GitHub (compte hbasch). Méthode inchangée (onglet sur le mp3 ElevenLabs, `fetch` des prises, bouton qui ouvre la page d'envoi GitHub, `postMessage`, « Commit changes »).

## 4/12, 17 h 15 → 18 h : jour 2 proposé (à valider), performances mesurées pour de vrai

- **Jour 2 polonais « Czerwona walizka »** : script complet dans **`HISTOIRE-POLONAIS-JOUR2.md`**, **à valider par l'utilisateur, aucune voix générée**. Le train revient sans la valise ; Okafor (contrôleur) l'a déposée aux objets trouvés du ratusz ; Rosa au guichet ; quatre valises dont deux grandes rouges : on choisit par la description (duża/mała, czerwona/niebieska) puis par les numéros entendus (trzy, jeden, dwa) comparés au billet ; dans la valise, la carte postale d'une grand-mère avec une adresse à Wrocław (fil des jours suivants) ; soir au bar mleczny (« Smacznego! »). 12 nouveaux mots, ~26 répliques, deux voix polonaises de plus à choisir (Okafor, Rosa). Questions ouvertes listées en bas du fichier.
- **Performances, mesure réelle** (`outils/tests/perf_scene.py`, iPhone simulé, modèles Meshy chargés) : **~130 appels de dessin par image**, pas 250. Les mesures précédentes comptaient par erreur les personnages en code (46 à 69 morceaux chacun) : le navigateur de test met la page en pause et les modèles Meshy ne se chargeaient pas ; l'outil réveille maintenant la page pendant l'attente. Ce n'est pas un bug du jeu.
- Fait : bancs et pilori fusionnés avec le décor fixe (bancs 9 → 3 appels), les deux bronzes du krasnal de la fontaine fusionnés. Téléchargement au démarrage mesuré : 2,75 Mo (dont les modèles Meshy ~1,3 Mo, chargés après l'affichage).
- **Prochaine étape perf** : le coût n'est plus le nombre d'objets mais probablement le coût par pixel (shader pâte à modeler, résolution) ; à mesurer sur le vrai iPhone : ouvrir `?debug&pays=pl` et lire les images/s du panneau.

## 4/12, 17 h : la Maluch de Sam était introuvable

- Retour de l'utilisateur : « je vois pas la voiture dont il parle ». La quête libre de Sam (`data.js`, id `car` : « Mój stary maluch stoi przy rynku ») visait une Fiat 126p posée à l'angle de l'entrée : une fois la rue déroulée, elle partait à 33 m du centre, hors de la zone où l'on marche. Elle est maintenant garée le nez dans la ruelle entre le café de Rosie et les souvenirs (Pamiątki), à gauche de la rue. Vérifié par rendu.
- Même bug pour un krasnal de la collection (celui du bout de la rue, à 26 m) : ramené dans la rue à droite, devant le fleuriste. Le krasnal du bord de fontaine monte sur la margelle du nouveau bassin. Vérification : plus aucun objet à attraper hors de la zone de jeu (seuls les arbres, nuages et le voleur caché le sont, exprès).
- Autre retour : « plus de mission après le boulanger ». C'est la fin prévue du jour 1 (nuit, « Your first words », puis « le jour 2 arrive bientôt »). Le jour 2 reste à écrire et à valider avant toute voix.

## 4/12, 15 h 20 → 16 h : krasnale retirés du jour 1, Wrocław a son propre visage, premières optimisations — **à valider dans le jeu**

- **Krasnale (décision de l'utilisateur : « supprimés du jour 1 »)** : à la fontaine, Maya enchaîne directement sur « Chcesz jeść? » puis la boulangerie (`rynek()` → `hungry()` dans `jour1-pl.js`). Les mots « krasnal » et « jeden, dwa, trzy » sortent de « Your first words » (12 mots). Les statuettes restent dans Wrocław comme **collection libre** (comme avant hors histoire). Une ancienne sauvegarde à l'étape `dwarfs` reprend sur `hungry`. Test `jour1_pl.py` à jour, passe en entier. Commit `f0f67e9`.
- **Wrocław, une ville à part** (demande : « une ville spéciale Wrocław avec un design spécifique »), seulement `pays=pl`, Édimbourg inchangé (vérifié par rendu) :
  - **palette propre** même en version village (`PL_AC`) : kamienice saumon, menthe, moutarde, bleu ciel, rose ; toits de tuiles rouges ; accent rouge de la ville. Avant, la palette crème d'Édimbourg s'appliquait aussi à Wrocław ;
  - **Rynek pavé, pas de pelouse** : dalles de granit dessinées (`slabT`), couronne de pavés autour de la fontaine ;
  - **fontaine au krasnal** à la place de la théière anglaise : bassin octogonal de grès à arcs gothiques, colonne, grand krasnal de bronze assis qui verse l'eau de sa cruche (même filet et éclaboussures) ;
  - **ratusz** : horloge astronomique bleu nuit et or au milieu du pignon à redents, deux baies en ogive ;
  - **lanternes à gaz** vert sombre (Wrocław a encore ses becs de gaz allumés à la main).
  - Vues sans écran : `outils/tests/vue_large.py <étiquette> [pl|gb]`. Commit `b116d81`.
- **Optimisation** : ambiances (`ambiance`, `marche`, `fontaine`) en mono 64 kbit/s : téléchargement 1,3 Mo → 0,64 Mo et mémoire décodée divisée par deux sur iPhone (~30 Mo → ~15 Mo) ; pavés du Rynek limités à 6 m (−65 000 triangles). Mesure sur iPhone simulé (`outils/tests/perf_scene.py`) : ~400 000 triangles dans la scène, ~250 appels de dessin. Ce qui pèse encore : les objets fixes fusionnés (~150 000 triangles : petites sphères de décoration de Noël x444, fenêtres, gables), les arbres (27 000), les habitants (12 à 19 000 chacun). Commit `03e6cc3`.
- **À valider par l'utilisateur** : jouer `?pays=pl` sur iPhone (jour 1 sans krasnale, la ville de Wrocław) ; dire si le style de Wrocław va dans le bon sens. Pistes suivantes pour Wrocław : un tram bleu et blanc qui passe, façades plus étroites et ornées, la carte peinte de Wrocław (aujourd'hui celle d'Édimbourg). Pistes d'optimisation : simplifier les décorations de Noël et les fenêtres sur téléphone, arbres en moins de facettes.

## 4/12, 13 h → 14 h : plus de mode libre, jour 1 polonais, voix polonaises — **à valider dans le jeu**

Demande (l'utilisateur absent) : « enlève la version libre et force l'histoire, vérifie les bugs de textes, génère quelques voix polonaises, Wrocław pour Wrocław pas Édimbourg » ; puis : « les gens qui apprennent le polonais parlent anglais, pas français ».
- **Plus de « Jouer sans histoire »** : la carte de départ n'a plus que « Je débute » et « petit test ». Un ancien joueur en mode libre (`story.off`) revoit la carte de départ.
- **Polonais = jour 1 imposé « Zgubiona walizka »** (`jour1-pl.js`, branché sur les crochets de `PVStory`) : arrivée en train, Maya (« Cześć! »), on la suit jusqu'à la fontaine, on trouve 3 krasnale (panneau orange sur le plus proche), Maya « Chcesz jeść? », chez Tom (croissant, pain, mauvais choix → « Nie, nie »), « Dziękuję! » à dire ou toucher, le lit, la nuit, carte **« Your first words »** (14 mots, on touche pour entendre). Ensuite promenade libre à Wrocław. Répliques cachées par défaut (« Voir le texte »), réponses en gestes/objets (`o.g` dans app.js : pas de haut-parleur, gros emoji). État : `L.dayPl`. Test : `outils/tests/jour1_pl.py` (passe en entier).
- **Apprendre le polonais ⇒ interface en anglais** (sauf langue choisie à la main, `pv_ui_pick`) : `start()` et la carte « Polonais » de l'accueil. Tout le contenu polonais de `data.js` a maintenant une traduction `en` (182 ajouts, par un agent) ; le jour 1 est en anglais et en français.
- **Voix polonaises du jour 1** : Maya = **Olenka** (`lTxkdSZ1hgUmv9gsIfpJ`), Tom = **Maciek** (`nZweA6MWu19LNs78aYb5`), eleven_v4, une prise chacun, **651 crédits** (flows `XnrbExH7cPGwazUq09YJ` et `pbwuNummkEl5WMQWWD4E`). 24 fichiers Maya + 9 Tom dans `audio/pl/` (clés `maya|…`, `tom|…`). Coupe : `outils/voix/cut_words.py` (heures des mots Scribe + énergie ; les silences de la prise étaient trop courts pour `split.py`).
- **Récupérer une prise ElevenLabs** (le site est bloqué depuis l'espace de travail) : dans Chrome, page `github.com/hbasch/petite-ville/upload/main/audio/pl`, un écouteur `message` remplit le champ fichier ; un bouton injecté (clic réel = geste) ouvre l'URL du mp3 en popup ; dans la popup, `fetch` des prises puis `window.opener.postMessage` ; « Commit changes » ; `git pull`, découpe, et on retire les prises brutes du dépôt.
- **Audit des textes** (agent) : corrigés : bouton « Continuer » des légendes (anglais/polonais), 9 traductions polonaises manquantes, fautes polonaises (Pembertona, kaszkiet, „Znowu cześć”…), `{n}` du chat, rôles polonais des habitants, « Petite Ville » → Chatterville / Edinburgh, panneau de gare DWORZEC/GARE. Wrocław : étals OWOCE/WARZYWA, pièces « zł », chats Mruczek/Filemon…, révision « Yesterday in Wrocław », astuces de chargement Wrocław, plus d'étal de Fiona (anglais).
- **Reste de l'audit (pas fait)** : clés d'interface absentes partout (`revTitle`, `revText`, `revGo`, `later`, `revTry`, `revDone`, `recallHint`, `touchIt`, `busyJob`) ; bravos (`PRAISE`) seulement fr/pl ; bouton « Entrer · Bakery » en dur (`index.html`) ; tu/vous de Mr Okafor et de Leo en français ; « exact change » ; la carte peinte (`assets/carte/plan.jpg`) est celle d'Édimbourg pour toutes les villes.
- **À valider par l'utilisateur** : jouer le jour 1 polonais sur iPhone (`?pays=pl` ou carte « Polonais »), écouter les voix (coupes faites sans écoute : une réplique peut être rognée), dire si l'anglais doit aussi être l'interface pour un Français qui apprend le polonais.

## Où est tout

- **Code (source de vérité)** : https://github.com/hbasch/petite-ville, branche `main`, publié par GitHub Pages sur https://hbasch.github.io/petite-ville/ (`?local` sans compte, `?debug` compteurs, `?test` expose `window.PVT`).
  - La copie dans `Documents\Chatterville - reprise\sources` est ancienne.
- **Vue d'ensemble (tableau blanc)** : « Carte de Chatterville » https://claude.ai/artifact/9FS4Z8vL2jR8aTfANnF1iB (chantiers, tableau de bord, histoire, personnages, décisions).
- **Histoire et missions** : Doc « Chatterville — les scènes des missions » https://claude.ai/artifact/TwXzEiacf8UC5SQWs4ogH6 (l'arc complet, les règles des missions, les niveaux).
- **Concept, décisions, modèle économique** : `Documents\Chatterville - reprise\LISEZ-MOI-REPRISE.md` (sections 5 et suivantes). Les anciens `claude/concept.md` et `claude/missions.md` n'existent plus (ils étaient dans l'espace d'une ancienne session).
- **Règles des personnages Meshy** : `outils/meshy/REGLES.md`.
- **Fichiers principaux** : `town.js` (ville, caméra, lumière), `scene.js` (boulangerie), `clay.js` (matière, horizon arrondi), `app.js` (interface, dialogues, micro), `data.js` (contenu, langues), `story.js` + `story-data.js` (chapitre 1), `assets/*.glb` (Meshy), `audio/` (voix), `outils/` (voix, tests).
- **Supabase** : projet `pafnoukayvgibwixqsgl`, clé publique dans `config.js`, confirmation des e-mails désactivée, connexions anonymes activées (invités du micro). Fonction `ecoute` (micro) : code dans `supabase/functions/ecoute/index.ts`, quota dans `supabase/sql/ecoute.sql` ; secret `ELEVENLABS_API_KEY` à poser par l'utilisateur (Edge Functions → Secrets).
- **Logo** : `assets/logo.jpg` (bulle de pâte à modeler avec une maison), icônes d'onglet et d'écran d'accueil `assets/icon-*.png`.

## Décisions en vigueur

- **Vue façon Animal Crossing** (troisième personne) ; la première personne est abandonnée (`?cam=fp` reste pour comparer).
- **Une seule ville : Édimbourg**, place en rue courbe face à la caméra. Arthur est écossais.
- **Histoire (28/11)** : Pemberton a bavardé au café (pas au pub : le café existe sur la place) ; à la fin du chapitre 1, il n'a pas de double des clés (elles étaient dans la valise) ; la cassette d'Arthur est le fil du jeu (rien compris au début, quelques mots à la fin de chaque chapitre, tout à la fin) ; la maison vue de près et Marmalade derrière la vitre ouvrent le chapitre 2.
- **Bâtiments** : la boulangerie Meshy est abandonnée, on améliore les bâtiments faits en code.
- **Personnages** : Gemini (image stylisée) puis Meshy. Méthode A (parties séparées, animées par le jeu) pour les petits personnages ronds ; méthode B (squelette Meshy) seulement pour des proportions plus classiques. Tester un personnage avant les autres.
- **Voix ElevenLabs** (offre payante à 5 €/mois) : Tom = Pete, Rosa = Anna, Leo = Sinclair, Maya = Piper Monroe, Sam = Kev, passants = Jenny, mots = John, joueur = Steven. Ce qui a été généré en offre gratuite ne peut pas servir commercialement : tout régénérer avant de vendre. Les voix se font **en dernier**, quand l'histoire est figée.
- **Modèle économique** : freemium, abonnement annuel autour de 10 €.
- **Histoire (29/11)** : le chapitre 2 est « Le double des clés » (les garants étaient trop abstraits). **Mr Crane** est un promoteur qui veut raser la maison d'Arthur ; Finn (le ciré jaune) est son apprenti trompé ; la « promesse de vente » est un faux daté du vendredi 14 mars, jour où Arthur était à l'hôpital. Suite rédigée dans le Doc histoire (chapitres 3 à 7 : le faux de Crane, les papiers, le jardin, le restaurant, la réunion à la mairie). **La maison = ta collection** : chaque quête y laisse un souvenir.
- **Fil rouge pédagogique** : chaque chapitre part d'un vrai besoin de voyageur (payer, poster, papiers perdus, marché, restaurant…).
- **Les personnages ont une description qu'on retient** dans leur nom d'affichage (« Rosa · la fleuriste au chignon roux », « Maya · l'étudiante au sweat vert »…). Maya porte maintenant un sweat vert menthe (en jaune, on la confondait avec le voleur).

## État au 28 novembre (10 h 30)

- Chapitre 1 « Sans rien » jouable de bout en bout (test automatique `outils/tests/chapitre1.py`, sans erreur).
- Corrections de texte du 28/11 : « by the fountain », Pemberton « solicitor » en anglais, Tom « And you help me in the mornings », salutations neutres (« Hello there », « How do you do? »).
- Place corrigée par un agent et en ligne (sol jusqu'aux boutiques, herbe, chemin, arrêt de bus, parc). Restent : ombres trop dures, Pemberton dans les tables du café, une seule guirlande, château coupé.
- Écarts entre le Doc et le chapitre 1 à trancher : la fin (maison vue de près, Marmalade), Pemberton au pub ou au café, la cassette d'Arthur absente.
- Caméra façon Animal Crossing en ligne : angle et distance fixes, plus d'évitement des façades, suivi doux ; joueur immobile pendant les dialogues (`?camold` pour comparer). À valider.
- Pousser sur GitHub fonctionne depuis la session (dépôt rattaché le 28/11) ; si c'est refusé, le redemander explicitement.

- Après-midi du 28/11 : test de niveau A1/A2/B1 (niveau annoncé), choix toujours en anglais correct, « Sorry, could you say that again? », retrouver de mémoire, cabine guidée (voir `docs/recherche-apprentissage.md`) ; boulangerie : service à la 1re personne, enseigne sur la porte, lumière adoucie ; signes « ! » mission et « ? » mot ; Firefox prévenu avant son téléchargement de 140 Mo.
- Penser à recharger la page (Ctrl+F5) après une mise en ligne : GitHub Pages garde l'ancienne version jusqu'à 10 minutes.

- Fin d'après-midi du 28/11 (en autonomie, avec agents) : boulangerie refaite (plus petite, parquet, étagères, tables) ; herbe détaillée ; chargement plus rapide et écran « Chargement… » qui restait 20 s de trop corrigé ; révision du jour « Hier à Chatterville… » ; traduction affichée d'office en A0/A1 ; corrections du testeur (Échap, traductions de la version confirmée, test moins devinable…). Rapport du testeur : `docs/rapport-test-2026-11-28.md` (points restants à traiter).
- Boulangerie Meshy optimisée (323 Ko) visible avec `?meshy`. Avis de l'agent : jolie mais pas dans le style des autres bâtiments (plus beige, pierres, socle) ; à garder seulement si toute la rue passe à Meshy avec une palette pastel lisse.

- Soir du 28/11 : objets non touchables (`?objets` pour réactiver) ; ardoise avec le nom des produits ; on ne sort plus pendant le service ; Tom a une réplique courte après le travail et propose de rejouer le service ; herbe d'avant rétablie (`?herbe2` pour la détaillée) ; écran de chargement avec barre et astuces ; onglet « Histoires » retiré ; bouton « Entrer · Bakery » devant la porte (l'entrée était cassée par le filtre des objets) ; qualité réduite plus vite sur téléphone ; nouvelle Rosa Meshy (137 Ko) en ligne, qui marche avec ses jambes (squelette automatique étendu : jambes, bras opposés, buste qui respire ; bouche calée).
- Micro : la reconnaissance du navigateur ne marche pas sur Brave (coupée exprès), mal sur Safari, Firefox télécharge 140 Mo. **Décision : reconnaissance via ElevenLabs** (enregistrer la voix dans le navigateur, l'envoyer par une fonction Supabase qui garde la clé). Pas d'appli pour l'instant (les gens téléchargent moins).

## Soir du 28/11 (21 h 15 → 21 h 55) : chantier 1b « micro », puis demandes de l'utilisateur

- **Micro ElevenLabs : en ligne et testé pour de vrai.** La page enregistre la phrase (MediaRecorder) et coupe 1,1 s après la fin. Le niveau est mesuré sur le fil audio (AudioWorklet), avec comme bruit de fond les 10 % de moments les plus calmes. L'extrait part à la fonction `ecoute`, qui vérifie l'origine (hbasch.github.io, localhost), la session (compte, ou invité anonyme sur un client à part, stockage `pv-mic-auth`), 600 Ko au plus et 400 extraits par joueur et par jour (table `stt_usage`), puis appelle Scribe v2 (anglais forcé, réponses attendues en mots-clés, sans hésitations). Essai réel depuis le site : « So, what would you like? » reconnu en 1,0 s aller-retour. L'ancienne reconnaissance reste en secours (2 échecs de suite) et avec `?micnav` ; le message Firefox des 140 Mo ne sort plus. Le rapport de bug note le micro utilisé, les crêtes, le fond, la taille envoyée et le temps de réponse.
- **Clé ElevenLabs** posée par l'utilisateur dans les secrets Supabase (`ELEVENLABS_API_KEY`), limitée à Speech to Text, plafond de 1 000 crédits par période (suite du 25/12 : `supabase/LISEZMOI.md`). Au premier essai, il manquait la permission speech_to_text (le journal de la fonction le dit clairement).
- **Comparaison plus indulgente** (l'utilisateur trouvait ça frustrant). « Got it! » était refusé : une réponse faite seulement de petits mots n'était jamais « sûre ». Les terminaisons -ing/-ed/-s sont acceptées (« I'm trying » = « I try »), ainsi que quelques synonymes (sure = of course, hi = hello, cheers = thank). Avec une seule réponse possible, 60 % de ses mots importants suffisent ; les seuils sont un peu plus bas. Bancs : 45/45 et 21/23 (les 2 ratés existaient avant).
- **Rosa** (capture de l'utilisateur : sombre, rouge, taches le soir) : la matière des personnages reçoit une lumière d'appoint (plus forte le soir), et le relief et le rouge ajoutés à la texture Meshy sont réduits. La bouche ajoutée est retirée (le sourire peint de la texture se voit). En parlant, elle hoche la tête, tourne le buste et lève une main puis l'autre. Le squelette des jambes est vérifié sans écran (jambes et bras en opposition).
- **Prompts Meshy des 8 autres personnages** (Tom, Pemberton, le voleur en ciré jaune, PC Jones, Mr Okafor, Leo, Sam, Maya) : sur le tableau blanc (section « Prompts à copier ») et dans `outils/meshy/PROMPTS-PERSONNAGES.md`. Mêmes réglages que la nouvelle Rosa (une seule pièce, basse définition, pas de rig : le jeu fait le squelette). Tom d'abord.
- **Histoire, décidé** (voir Décisions) et appliqué : Édimbourg dans l'histoire, les astuces et la révision du jour ; Arthur est écossais ; Pemberton dit qu'il n'a pas de double des clés ; la cassette au début (rien compris dans le bus) et à la fin (« house », « bakery », « thank you »). Le Doc des scènes est mis à jour.
- **Boulangerie Meshy retirée** (code `?meshy` et `assets/bakery.glb`, qui restent dans l'historique git).
- **Boulangerie** : toucher une chaise pour s'asseoir à une table (on se lève en bougeant). **Carnet** : « Argent : £5 » au lieu de « £5 ».
- **Logo** : icônes d'onglet et d'écran d'accueil iPhone.
- **Attention RLS** : un invité anonyme a le rôle `authenticated`, il peut donc écrire sa propre ligne dans `scores` (comme un compte créé sans confirmer l'e-mail). À resserrer si le classement est spammé.
- **Crédits ElevenLabs** : le compte relié est en **offre gratuite** (8 928 / 10 000, remise à zéro vers le 2/12), pas à 5 €/mois comme écrit plus haut. À régler avant de générer les voix (licence commerciale).

## Nuit du 28 au 29/11 : retours de l'utilisateur après une partie

- **Habitants qui « suivent »** et **parole à distance** : une discussion se ferme si tu t'éloignes à plus de 5,5 m (avant, l'habitant continuait à parler et à se tourner vers toi), et fermer une discussion coupe aussi la voix.
- **Maya ne recommence plus** « where is the post office » après la photo : pendant un chapitre, un habitant déjà vu dans l'histoire (Maya, le pharmacien, le policier) dit une seule réplique (`after` dans `story-data.js`).
- **Pourquoi aller voir Maya** : le policier te conseille de lui parler (elle photographie la place tous les jours) ; ta mère demande « qui savait que tu arrivais ? » ; l'objectif la décrit (sweat vert). **Maya montre vraiment la photo** : un polaroïd dessiné (Pemberton au café avec l'homme au ciré jaune).
- **La rose de Rosa** : une carte « Rosa t'offre une rose · Tu la portes à ta veste », et la rose se voit à la boutonnière de ton personnage, en ville et dans la boulangerie (gardée dans `P.items`). Les vêtements spéciaux restent une idée (voir chantiers).
- **Étiquettes plus visibles** : fond sombre, texte clair, plus grandes, petite main ; les lieux de la mission s'affichent dès 3,5 m sans devoir s'arrêter, en orange qui pulse, avec leur nom (plus de « ? ») ; l'étiquette reste dans l'écran. Consignes réécrites (« approche-toi et touche l'étiquette orange »).
- **Mairie** : la vitre de la porte était à 1 cm du bois (scintillement en « drap déchiré », surtout la nuit) ; elle est devant maintenant.
- **Chats** : trois nouveaux chats (tigré gris devant le café, noir à plastron blanc chez la fleuriste, crème taché de roux sur le bord de la fontaine) qui regardent, remuent la queue, clignent des yeux ; on les touche → « Caresser » (ronron, cœurs, yeux fermés) ou « Nourrir » (gamelle, une fois par jour et par chat, +5 XP). Le chat roux endormi sur le banc se caresse aussi.
- **Chapitre 2 « Les garants »** (première version jouable, test `outils/tests/chapitre2.py`) : à la fin du chapitre 1, la carte propose le chapitre 2. Pemberton explique (pas de papiers, il faut trois garants), légende de la maison sur la colline avec Marmalade derrière la vitre ; Tom (lire le prix d'un croissant au tableau, dans la boulangerie), Leo (ses lunettes rouges : « under the bench »), Rosa (les roses jaunes d'Arthur) signent ; Pemberton donne une clé provisoire ; légendes : la maison, la cassette (« my dear », « the garden », « yellow roses »), la lettre de Mr Crane ; carte de fin. La maison n'existe pas encore en 3D : légendes à la place.
- **Pas fait** : réduire la place. Les boutiques sont déjà côte à côte (5,6 m entre deux, la mairie fait 6,4 m) : la rendre plus petite demande de refaire la disposition (bâtiments plus étroits, ou moins de bâtiments, ou une seconde rangée), avec des rendus. À faire en début de chantier 2.

## Nuit du 29/11 (1 h 45 → 3 h) : chapitre 2 refait, argent utile, carte postale, essai « papier »

- **Chapitre 2 « Le double des clés »** (test `chapitre2.py`) : Pemberton → Tom (le prix d'un croissant) → Rosa (« de quelle couleur étaient ses roses ? » : jaunes, les préférées de ta grand-mère) → Leo, qui a la clé mais ne voit rien sans ses lunettes rouges : elles sont vraiment **sous son banc** (objet visible et qui pulse pendant cette étape). Puis les légendes (maison, cassette, lettre de Crane).
- **L'argent sert** (test `outils/tests/a_cote.py`) : 3 **pièces par terre** par jour (on passe dessus : « One pound! » +£1), **2 livres par client** servi chez Tom, la **boutique de souvenirs** (l'ancienne librairie : écharpe écossaise, casquette plate, casquette bleue, béret rouge, tote bag, sac à dos ; on demande le prix en anglais, « I'll take it » ou « It's too expensive », on paie, on le porte tout de suite ; toucher un objet déjà à soi le met ou l'enlève). L'argent est toujours visible dans le carnet.
- **La carte postale pour maman** (quête jouable, demandée par maman au téléphone ; rappel unique pour ceux qui avaient déjà passé l'appel) : prendre une photo avec l'appareil 📷 (elle devient le recto), la poste (« I'd like to send this photo as a postcard », « To France », 2 livres), écrire la carte en anglais (une phrase par ligne, à choisir), la poster dans la boîte rouge ; le lendemain, au guichet, épeler son nom pour retirer la réponse de maman et son billet de 5 livres.
- **La photo de Maya** est une vraie prise de vue de la ville (Pemberton et le ciré jaune à la terrasse du Café Rosie, date incrustée), entourée au feutre, puis zoom sur le ciré jaune. Le dessin reste en secours.
- **Petites corrections** : l'arbre qui cachait Rosa et sa boutique est déplacé ; barre du bas plus basse (52 px) et à trois onglets.
- **Essai de style « papier imprimé »** (vidéo de l'utilisateur) : page à part https://hbasch.github.io/petite-ville/styles/papier.html (diorama : motifs folk sur les façades et les arbres, sol en hexagones de papier découpé, personnages en carton, flou de maquette, modes jour / soir / croquis). **À juger** avant d'aller plus loin.
- **Doc histoire** : nouvelle section « La suite, chapitre par chapitre » (Crane, chapitres 3 à 7, la maison-collection, l'argent, les incohérences réglées, 3 questions).

## 29/11 après-midi : retours après une partie sur iPhone

- **Décidé** : la grand-mère est vivante (à Lyon avec maman) et vient à la fête finale ; le restaurant sera dans le pub (The Thistle Inn) ; **pas de style « papier » pour l'instant** (l'essai reste à part, `styles/papier.html`).
- **Carnet compact** : une ligne (📖 objectif… ✉️ 👛 £5) rangée **dans le HUD**, sous les boutons du haut ; on le touche pour le déplier (il se replie seul) ; il se déplie 5 s avec un petit son quand l'objectif change. Il était posé par-dessus la 2e rangée de boutons : **c'est pour ça que l'appareil photo « ne s'affichait pas »**. Caché hors de l'onglet Ville et pendant les discussions.
- **Moins de superpositions** : une feuille ouverte en bas cache l'étiquette flottante, le gros bouton « Entrer », le carnet et le menu du chat ; devant la boulangerie, la feuille n'a plus qu'un bouton (« Entrer · Tom ») ; les petits messages s'affichent sous le carnet.
- **Le policier et le pharmacien restent** dans la ville après leur scène.
- **Le perso va plus vite** (vitesse 3,3 au lieu de 2,6).
- **Sons de retour** synthétisés (aucun fichier) : pièce, achat, étape franchie, cadeau, chat qui ronronne ou miaule, carte postée. Coupables avec `localStorage pv_sfx = '0'` (pas encore de bouton).
- **Carte de la ville** : le bouton « 🗺️ Carte » (l'ancien « La place du marché ») ouvre un plan dessiné : les façades avec icône et nom anglais, les lieux de mission en orange, toi, ton chat, les pièces du jour ; toucher un bâtiment = y aller.
- **Adopter un chat** : menu du chat → « Adopter » → choisir son nom (Nessie, Haggis, Shortbread, Tartan) ; il te suit partout ; sa pâtée (£1 la boîte) s'achète à la boutique de souvenirs, en anglais ; une boîte par jour. Test `outils/tests/interface.py`.

## 29/11 soir : cap international

- **Décidé** : public international. Ordre : 1) le jeu anglais avec l'interface dans d'autres langues ; 2) un jeu espagnol dans un quartier de Mexico, histoire entièrement nouvelle (pistes A « la fonda de tía Lupita », B « les lettres du Día de Muertos », C « l'alebrije volé » dans le Doc ; ma proposition : A + B en final) ; 3) le français pour les anglophones (pistes Provence ou Montmartre). Le script du chapitre 3 est **validé** (Arthur Mackenzie, Finn accusable). Changement d'hébergeur : plus tard.
- **Fait** : interface et 60 mots en **espagnol, portugais (Brésil), italien, allemand**, plus l'interface **anglaise** pour le futur jeu français (`i18n/*.js`, fusion dans `i18n/merge.js`) ; choix de la langue en liste déroulante à l'accueil et dans les réglages ; langue du navigateur détectée. **L'histoire n'existe encore qu'en français** : dans une autre langue d'interface, le jeu passe en mode libre (`PV.STORY_UI = ['fr']`). Les aides des dialogues (habitants, histoire) restent à traduire : sans traduction, rien ne s'affiche (pas de français par erreur).
- **Nettoyé** : la rue en gaussian splat (`rue/`, 78 Mo) est retirée du site ; les lieux « Bientôt » ne sont plus dans le menu de la carte ; le nom affiché est partout « Chatterville ». L'historique Git garde encore les fichiers de la rue (dépôt à 83 Mo) : les purger demanderait de réécrire l'historique (à faire seulement si besoin).

## 29/11, 19 h : lisibilité, musique, commerçantes

- **Une seule rangée en haut** : niveau, objectif du jour, carte (icône seule sur téléphone), photo, sac 🎒 ; puis le carnet. Retirés du haut : la série (dans « Progrès »), l'aide « ? » (dans le sac), l'heure (dans le mode photo), les missions du mode libre pendant l'histoire.
- **Sac « Mes affaires »** (🎒) : argent, objets reçus (rose, photo de Maya à revoir, clé, carte de maman, pâtée), vêtements à mettre ou enlever, ton chat (a mangé ou a faim) ; en bas, « Aide et réglages » avec **Musique oui/non** et **Sons oui/non**.
- **Musique** (fichiers de l'utilisateur, faits avec Suno, réencodés en 96 kb/s dans `assets/musique/`) : « Afternoon in the Village » en ville, « Two Chairs » pendant les discussions, en fondu ; elle se tait pendant que le micro écoute. Licence Suno à vérifier avant de vendre (selon l'offre utilisée pour les créer).
- **Fiona et Mrs Brodie** attendent devant la boutique de souvenirs et la poste (on les touche pour acheter ou poster), **en attendant les intérieurs** (demandés : boutique de souvenirs avec caisse, poste).
- **Glisser loin pour courir** (jusqu'à 1,45 fois la marche) ; **zoom du navigateur bloqué** (Ctrl + molette ou pincement : l'écran restait agrandi dans Firefox ; Ctrl + 0 le remet) ; molette de Firefox corrigée.
- **Renommer le dépôt en `chatterville`** : le jeton GitHub de la session ne le permet pas. À faire par l'utilisateur (Settings › General › Repository name). Le site passera à `hbasch.github.io/chatterville/` (l'ancienne adresse ne redirige pas) ; penser à mettre la nouvelle adresse dans Supabase (Authentication › URL Configuration). Ensuite, mettre à jour les liens de la fiche et du README.

## 29/11, 18 h 40 : retours en jeu, bruitages, carte illustrée

- **Corrigé** : la cabine téléphonique sortie de l'auvent de la poste ; la caméra ne s'approche plus autant (zoom mini 0,75) ; la bulle de dialogue au-dessus de la tête (et plus dedans) ; le tapis de la boulangerie au-dessus du sol ; l'étiquette « bakery » ne reste plus affichée dans l'onglet Mots ; la liste des langues lisible (texte foncé sur fond clair).
- **Carte de la ville illustrée** : maisons avec toit et auvent, icône et nom de chaque lieu, arbres, fontaine, habitants avec leur prénom, quêtes qui pulsent, pièces, ton chat, ta flèche, une boussole ; toucher un lieu t'y emmène.
- **Bruitages ElevenLabs** : 10 sons générés (1 prise chacun, 500 crédits, forfait gratuit, **usage non commercial**) dans le flow `hBmFotzoOlMYdSUG4pja` : pièce, caisse, étape, cadeau, ronron, miaou, carte postée, clochette de porte, clic, erreur. **Je n'ai pas pu les télécharger** (le site d'ElevenLabs est bloqué depuis l'espace de travail et depuis le PC par le relais). À faire par l'utilisateur : les télécharger depuis le flow dans `Documents\Chatterville - reprise\sons\` avec les noms `piece.mp3, caisse.mp3, etape.mp3, cadeau.mp3, ronron.mp3, miaou.mp3, poste.mp3, clochette.mp3, clic.mp3, erreur.mp3`. Le code est prêt : il lit `assets/sons/sons.json` et joue les fichiers listés, sinon le son synthétisé.
- **Personnage du joueur pour Meshy** : prompts Gemini et Meshy sur le tableau blanc (sous les autres personnages) et dans `outils/meshy/PROMPTS-PERSONNAGES.md`. Cheveux courts et rien sur la tête pour pouvoir lui poser les accessoires achetés.
- **Réponses données** : diriger « par le nord ou le sud » : déconseillé (les commandes suivent la caméra, comme Animal Crossing ; la carte a une boussole). Nom de domaine : prendre **chatterville.com** (vérifier qu'aucune marque « Chatterville » n'existe dans les jeux ou l'éducation). PlayCanvas : mêmes performances en pratique (WebGL dans les deux cas) ; ce qui pèse chez nous, ce sont les modèles, les ombres et la taille de l'écran, qu'on peut alléger dans three.js.

## 1er/12, 2 h : chantier 2 du brief fait (passage au chapitre 2, chapitre 2 renouvelé) — **à valider dans le jeu**

Fait dans la même conversation que le chantier 1, à la demande de l'utilisateur (« ok go »). Les 4 tests passent (`chapitre2.py` refait pour le nouveau déroulé).
- **La nuit entre les chapitres** : après « Chapitre 2 › », fondu bleu nuit (lune, texte, « z z z »), la ville passe à 22 h 30 puis à 7 h 30, tu te réveilles devant la boulangerie (`night()` dans story.js, `#nightFx`), légende du matin, puis la carte du chapitre 2. L'heure du matin reste jusqu'au prochain chargement (bouton « Heure réelle » pour revenir).
- **Nouveau déroulé du chapitre 2** : `c2morning` (matinée chez Tom, démarre en entrant dans la boulangerie) → `c2posters` (3 affiches) → `c2intro` (Pemberton et les clés) → `c2tom` → `c2rosa` → `c2leo` → maison, cassette, lettre de Crane, **teaser du chapitre 3**. Les parties déjà commencées en `c2intro` ou après continuent comme avant.
- **Nouveaux clients et commandes** (prix de l'ardoise) : Mr Fraser, l'ouvrier en gilet orange (deux beignets, 3 livres) ; Mrs MacLeod, la dame au manteau vert (une baguette et un cupcake, 3,90 livres), qui a perdu son chien **Biscuit** (petit, blanc, collier rouge, différent du chien qui se promène sur la place) ; Ewan, le lycéen en sweat violet (pour « aider encore au comptoir » à partir du chapitre 2, avec Mr Fraser). Tom paie 5 livres (`paid2`). En code pour l'instant ; prompts Meshy dans `outils/meshy/PROMPTS-PERSONNAGES.md` (Mrs MacLeod en priorité).
- **Les affiches « Lost dog »** : trois poteaux près de Mrs Brodie (poste), de Mr Pemberton (café) et devant la fontaine, places choisies là où rien ne gêne (`makePosters`/`posters` dans town.js, dessin de l'affiche en canvas) ; la grande affiche orange « 📌 Colle l'affiche ici » montre le suivant (`PVStory.sign()`, qui gère aussi la cabine). Une fois collées, les affiches restent. Biscuit n'est pas retrouvé : c'est pour la suite de l'histoire (à placer dans le Doc).
- **Mrs Brodie explique la poste** : « Here, you can send your photos as postcards. Take a new photo, and you can write a new postcard! ». Après la première carte, une nouvelle photo permet une nouvelle carte (sans réponse de maman ; compteurs `photoN`/`cardN`).
- **Teaser** : « Mr Crane a une promesse de vente signée par Arthur, datée du vendredi 14 mars. Mais ce jour-là, où était ton grand-père ? Et Biscuit… reste introuvable. » Carte de fin : prochain chapitre « Le faux de Crane ».
- **Nouvelles répliques anglaises à valider** (avant les voix) : dialogues `shop2`, `fraser`, `macleod`, `ewan`, `pay2`, et les répliques `brodie`, `brodiePoster` dans `story-data.js`.

## 1er/12, 1 h : chantier 1 du brief fait (chapitre 1 au propre) — **à valider dans le jeu**

En ligne : commits `e64380b` (cabine) puis `6c7f00b` (le reste). Les 4 tests sans écran passent (`chapitre1.py`, `chapitre2.py`, `interface.py`, `a_cote.py`).
- **Cabine** : grande affiche orange « 📞 Téléphone ici » au-dessus de la cabine pendant l'étape `phone`, visible de loin, sous le carnet (`setSign`/`updSign` dans town.js, appelée par `refreshMarkers` dans app.js). La toucher : on y va, puis la scène se lance. **On entre dans la cabine** : marche jusqu'à la porte, la porte s'ouvre (découpée dans le modèle Meshy par `splitDoor`), on entre, on se retourne, main droite à l'oreille avec un combiné noir (geste `phone`), caméra cadrée de face par la porte ; après l'appel on ressort et la porte se referme (`boothGo`/`boothOut`/`updBooth`).
- **Pemberton** : le chat du café (à 0,5 m de lui) est déplacé à 1,9 m (`spreadCats`), et un habitant tout près du doigt passe avant un chat. Il **reste devant le café** (fin du chapitre 1, chapitre 2) avec une réplique selon le moment (`after.pemberton`, `pem2`, `pemDone`). Maya dit « in front of the café ».
- **Photo de Maya** : image fixe `assets/photo-maya.jpg` (scène posée devant le café, rendue sans l'horizon arrondi ; outil `outils/tests/harnais/photo-maya.py`), préchargée, affichée tout de suite.
- **Voix coupées** : une discussion qui se termine attend que la voix ait fini (`whenQuiet`, au moins 3,2 s, au plus 12 s) ; avant, la fermeture coupait la dernière phrase (« … for you », le policier qui parle de Maya). Le harnais simule la voix du navigateur (sans écran, la vraie ne finit jamais).
- **Béret** : posé au moment où l'on paie Fiona (`payHook`), avant « It looks lovely on you! ».
- « **Let's wait for a customer.** » (dialogues `shop` et `tomLater`).
- **Boulangerie, première entrée** : « La boulangerie ouvre ses portes… » avec un croissant qui sautille (CSS, il bouge même pendant la construction), le voile se lève après les premières images (`veil(fn, msg)`), traduit dans les 7 langues (`bakeryOpening`).
- **Mode photo** : grosse croix « ✕ Retour ».
- **Carte postale** : après l'appel, une légende donne les 3 étapes (photo, poste, phrases) ; le bouton 📷 Photo clignote en orange tant qu'il faut une photo ; à la poste sans photo, Mrs Brodie le dit. L'écran du choix des phrases marche (vérifié par `a_cote.py` et une capture).
- **Textes** (nouvelles répliques anglaises **à valider avant les voix**) :
  - « ton grand-père » / « your grandfather » à côté d'Arthur partout (chapitres 1 et 2), « Have you got my grandfather's key? ».
  - **Tom** (première rencontre) : « Your suitcase? Oh no! Wait… Are you Arthur's grandchild? Your grandfather told me about you! » → « You knew my grandfather? » → « Yes! He was my best friend. He came here every morning, for a croissant and a chat. » → « Every morning? » → « Every morning! But last spring, he was worried. He never told me why. » → « That's strange… » (après le test de niveau, on reprend à « Wait… »). Chapitre 2 : « But you work here now » remplacé par « every morning, he put the exact money for his croissant here. How much is a croissant? ».
  - **Brosse à dents** : Tom « buy a toothbrush: you have nothing now! » ; Mr Okafor « Your toothbrush was in your suitcase? Oh dear. Here you are. » (registre confirmé : « News travels fast here »).
  - **Mystère** : PC Jones « Funny… Yesterday, a man asked me about your grandfather's house. » → « A man? Who? » → « I don't know. He didn't say his name. » (c'est Mr Crane, sans le nommer) ; Tom et l'inquiétude d'Arthur au printemps (le faux est daté du 14 mars, quand Arthur était à l'hôpital).
  - **Fin du chapitre 1** : deux légendes de plus pour comprendre (Pemberton au café → le ciré jaune a entendu → il voulait les clés : « Pourquoi ? Et pour qui ? »), carte de fin avec ces questions.

## 30/11, 21 h 15 : fin de séance — **brief pour la suite dans `BRIEF-SUITE.md`**

- L'utilisateur a joué le chapitre 1 et 2 et a donné une longue liste de retours (cabine, Pemberton, photo de Maya, voix coupées, béret, écran de chargement de la boulangerie, textes de Tom, Arthur « ton grand-père », transition nuit entre les chapitres, chapitre 2 renouvelé, chien perdu, teaser du chapitre 3, tous les personnages en Meshy, scénario plus mystérieux). **Tout est classé en chantiers dans `BRIEF-SUITE.md` : commencer par le chantier 1 (chapitre 1 au propre).**
- Corrigé juste avant : le vélo Meshy était resté en code (`glbProp` appelé avant de construire le vélo).
- Harnais des tests et outils Meshy copiés dans le dépôt (`outils/tests/harnais/`, `outils/meshy/outils/`) : ils n'existaient que dans `/tmp`.

## 30/11, 21 h 45 : théière soignée, test de niveau, à-coups au démarrage

- **Théière** refaite : colonne de porcelaine cannelée (filets bleus) et petite soucoupe à la place des sucres empilés de travers, corps en poire tourné, ceinture et pied dorés, couvercle bombé à bouton doré, bec qui s'affine en trois morceaux, anse ronde, pois blancs et fleurs roses.
- **Test de niveau** : la question d'écoute (« What's your plan now? ») montrait seulement « 🔊 … » ; un bouton « Voir le texte » la montre, et elle s'affiche seule après 8 s (les voix ne sont pas encore enregistrées). Après le test, Tom ne recommence plus par « Oh dear, are you all right? » (`talkFrom` démarre au nœud `j2`), et il reste près de toi au lieu de repartir à reculons entre le test et la suite (`approach(id, cb, stay)`).
- **À-coups au démarrage** : les modèles Meshy se chargent maintenant un par un (file `qLoad` dans town.js, 120 ms entre deux ; `PVGlbQ` pour la boulangerie) au lieu de tous en même temps.
- **Poids (question « pourquoi 0,5 Mo pour Fast and Fable ? »)** : réponse donnée ; chez nous au démarrage ≈ code 0,9 Mo (non minifié) + three.js 0,6 + modèles 1,5 + ambiances et bruitages 1,9 + musique 1,5 au premier toucher. Pistes : minifier le code, charger les modèles des habitants seulement quand on s'approche, ambiances en mono.

## 30/11, 21 h : place plus dégagée, Réglages dans le menu du bas

- **Passages bloquants** : analyse de tous les obstacles (`PVDBG.cols()`, écarts de moins de 45 cm une fois le joueur compté). Corrigé : bancs de la fontaine de 4,1 à 4,8 m du centre ; statue (Bobby) déplacée entre deux bancs (collée à la fontaine, elle fermait le passage avec l'étal des légumes) ; étals un peu plus loin (6 m, angle ± 0,66) et moins encombrants ; Maya entre deux bancs de l'autre côté ; l'arbre devant la boutique de souvenirs et le banc du bout de rue déplacés ; **les habitants cachés (personnages de l'histoire pas encore là) ne bloquent plus** (avant, ils gardaient un obstacle invisible).
- **« Aide et réglages »** : un 4e bouton « Réglages » (roue dentée) dans le menu du bas ; retiré du fond du sac. Le test du chapitre 1 passe par `#navHelp`.

## 30/11, 20 h 30 : cabine débloquée, étal de la boutique, décor arrangé

- **Chapitre 1 débloqué** : l'étiquette orange de la cabine avait disparu. Cause : le grand regroupement du décor (`bigBake`) emportait les morceaux en code de la cabine avant l'arrivée du modèle Meshy ; la boîte mesurée était vide, d'où pas d'étiquette et des proportions bizarres. `glbProp` mesure et cache maintenant les morceaux tout de suite (vaut pour la cabine, le vélo et le train).
- **Étal devant la boutique de souvenirs** : table sous un auvent bleu et blanc avec les vrais objets (écharpe écossaise, casquette plate, casquette bleue, béret, tote bag, sac à dos, boîtes de pâtée). Toucher un objet le demande à Fiona (ou le met / l'enlève s'il est déjà à toi) ; avant que la boutique soit ouverte dans l'histoire, Fiona dit sa phrase d'accueil (`story.js` : `shopItem`, ids `gift:…`).
- **Décor** : vélo sorti du pot de fleurs (devant la boulangerie) ; banc du bout de rue sorti du chemin ; les dossiers des bancs ont des montants ; buissons fleuris plus jolis (trois boules de feuillage, petites fleurs à cinq pétales) ; porte de mairie avancée devant la corniche, son bloc rouge peint de la couleur de la façade.
- **Rose** remontée sur la veste ; **cheveux de la passante rose** châtain foncé au lieu de noir.

## 30/11, 19 h : carte peinte, porte Meshy, Okafor et Leo, passants variés, essai à 2 joueurs réussi

- **Carte peinte** (Gemini, d'après la vue de dessus) dans le jeu : `assets/carte/plan.jpg` (1200 × 500, 146 Ko ; original 2400 dans `outils/carte/plan_peint_2400.jpg`) ; seuls les personnages sont posés dessus (toi en flèche orange, ton chat, les habitants ; noms écrits seulement pour ceux d'une mission, points trop proches écartés).
- **Porte Meshy commune** (`assets/door.glb`, « Clay Doorway ») sur la mairie (3 m, élargie de 25 %). Leçon : le grand regroupement du décor (`bigBake`) emporte les morceaux visibles même si leur groupe est caché ; il faut cacher chaque morceau (`m.visible = false`) avant. Les autres boutiques ont des portes vitrées dans leur devanture : pas touchées.
- **Mr Okafor** (« Smiling Clay Doctor ») et **Leo** (« Grandpa Claymore », assis sur son banc) en Meshy.
- **Passants variés sans crédit Meshy** : ils reprennent le modèle de Maya, sweat recoloré (bleu, rose, lilas) et peau éclaircie (`GLB_VARS`, `recolorMap` dans town.js : les pixels menthe changent de teinte, les pixels de peau s'éclaircissent).
- **Clients de Tom** : ils n'avançaient qu'en vue de dessus ; en vue à la 1re personne ils restaient à la porte (« pas de client qui vient »). Corrigé.
- **Chiffres de la carte de fin** lisibles (orange sur crème, ils étaient blancs).
- **Polices à essayer** : `?police=conte` (Fraunces + Atkinson Hyperlegible), `?police=main` (Gluten + Nunito Sans), `?police=edito` (Young Serif + Instrument Sans), `?police=base` pour revenir. Retenu sur l'appareil. Tout le texte passe par `--disp` (titres) et `--body` (texte).
- **Place en ligne testée pour de vrai à 2 onglets** sur le site en ligne : les deux se voient (« 2 joueurs ici »), la phrase envoyée s'affiche en bulle chez l'autre, l'arrivée est annoncée. Plus d'accueil à chaque visite en ligne, et un prénom au hasard par onglet pour les invités (tout le monde s'appelait « Player »).
- **Prompts** : Mrs Brodie et Fiona (personnages), sept objets importants (arbre, banc, réverbère, étal, jardinière, boîte aux lettres, four).
- **Vérification complète par un agent (19 h 30)** : les 4 tests passent, aucune erreur JavaScript, tous les modèles chargés. Corrigé ensuite : le retour sur la page des histoires (il faisait sortir de la boulangerie en coulisse ; maintenant une histoire ouverte revient à la liste, la liste revient à la boulangerie ; Mots et Progrès reviennent à la ville) ; la barre de la place en ligne cachait les boutons du haut (elle est en bas, au-dessus de Coucou / Parler) ; les titres des cartes de lieux passaient sous l'icône du toit ; la carte peinte a retrouvé les bâtiments à toucher pour « y aller » (nom en orange pour une mission) et les pièces ; l'accueil de la place affiche Edinburgh au lieu de « Petite Ville ».
- **« Le café de Rosie »** = le petit cadenas « La suite » de la carte de fin en mode libre : la prochaine pièce à visiter (l'intérieur du café), pas encore construite.

## 30/11, 15 h 30 : Maya et le train Meshy, chat qui marche, place en ligne (essai), musique allégée

- **Nouveaux modèles** : Maya (« Mint Hoodie Friend », sweat menthe) remplace sa version en code ; le train Meshy (« Clay Train Journey ») remplace locomotive et voitures (texture 2048, 198 Ko).
- **Cabine** tournée porte (côté poignée) vers la caméra, 10 % plus grande (la licorne remonte avec elle). **Vélo** de profil, le long du mur. **Chat** : quatre pattes qui marchent (diagonales ensemble).
- **Plus d'ancien personnage pendant les chargements** : les persos en code qui ont un modèle (toi, Rosa, Maya, Tom…) restent cachés jusqu'à l'arrivée du modèle (rendus seulement si le modèle manque, ou après 8 s). Dans la boulangerie, ton modèle est préparé dès l'entrée.
- **Joueur au repos** : bras plus près du corps, un peu en avant, qui respirent. **Caméra** de la place 14 % plus près. **Fondu crème** en entrant et en sortant de la boulangerie.
- **Boulangerie** : les objets sans rôle (four, étagères…) ne s'éclairent plus et n'affichent plus « ? » (les mots d'objets sont coupés depuis le 28/11, `?objets` pour les remettre) ; les toucher fait marcher vers eux.
- **Café, fleuriste, pub, bar à lait** : plus de « ? » permanent sur leur pastille (leur mot n'était pas encore découvrable).
- **Interface** : « Aide et réglages » lisible dans le sac (il était blanc sur blanc) ; les bulles du haut passent à la ligne (anglais en gras, traduction dessous) ; curseur : une flèche ronde au lieu de la main jaune ; étiquette « dog » retirée.
- **Histoires** : chaque phrase entendue compte (lecture continue ou phrase par phrase) ; à la fin, une carte « Bravo, histoire finie ! » avec son, +20 XP et +£1 la 1re fois, « Relire » et « Autres histoires ».
- **Musique** : réencodée à 72 kb/s (2,2 → 1,5 Mo par morceau, même calage de boucle), la musique des discussions ne se charge qu'à la première discussion, et le second lecteur de chaque morceau seulement 15 s avant le raccord (avant, les 4 lecteurs se chargeaient au premier toucher, jusqu'à 8,6 Mo). `assets/rosa_v1.glb` supprimé.
- **Place en ligne (essai)** : bouton « 🌍 Place en ligne (essai) » dans « Aide et réglages » (ou `?enligne`). Sans histoire, rien n'est enregistré. On voit les autres joueurs (Supabase Realtime, salon `chatterville-place-essai` : présence + déplacements 3 fois par seconde au plus, seulement quand on bouge), on fait coucou, on parle avec 14 phrases anglaises toutes prêtes (traduites dans la langue de l'interface, lues à voix haute). Pas de texte libre : rien à modérer. Un identifiant par onglet : deux onglets du même ordinateur se voient. Limites de l'offre gratuite : 200 connexions, 100 messages par seconde (environ 5 à 6 joueurs qui bougent en même temps).
- **Prompts ajoutés** (`outils/meshy/PROMPTS-OBJETS.md`) : fontaine théière, buisson fleuri, caisse enregistreuse.
- **Retours de 16 h 51** : Maya ne marche plus derrière le promeneur au chien (ils tournaient sur le même cercle à la même vitesse) : elle attend près de la fontaine (tous ses dialogues marchent, test du chapitre 1 vert). Bouton « retour » du navigateur : il ne quitte plus le jeu, il ferme la fenêtre ouverte ou ramène de la boulangerie à la place. **Version polonaise retirée** (choix de langue apprise supprimé à l'accueil et dans les réglages ; tout le monde apprend l'anglais). Boulangerie : toucher la caisse ouvre la discussion avec Tom ; au survol, plus aucun « ? » (👋 Tom, 💷 Tom, 📖, 🪑).

## 30/11, 14 h 45 : fontaine théière, ligue de la semaine, train, porte, plan, audit

- **Fontaine théière** : une théière géante (vert d'eau à pois) posée sur trois morceaux de sucre verse un filet d'eau dans une tasse géante (bandeau bleu, liseré doré, anse) sur sa soucoupe ; les gouttes éclaboussent au point de chute. La licorne à collectionner est sur le bord de la soucoupe.
- **Ligue de la semaine** (comme Duolingo) : en haut de « Tes progrès », trophée, médailles pour les 3 premiers, « Encore N XP pour dépasser X », fin dans N jours ; ton rang à côté du niveau en haut à gauche (« Niv. 6 · 🏆 3e »), rafraîchi toutes les 3 minutes. Les XP de la semaine vont dans une ligne à part de la table `scores` (month = « W2026-48 », upsert sur `user_id,month`) ; si la table n'a pas cette clé, rien n'est écrasé et le classement du mois s'affiche à la place. **À vérifier dans Supabase** : la table `scores` doit avoir une clé unique (user_id, month).
- **Train** : voie de 104 m (il ne disparaît plus en bout de voie), passage de −48 à +53 m ; traverses fusionnées.
- **Mairie** : porte refaite simple (l'arc se voyait en marron derrière les battants) ; à remplacer par une porte Meshy commune.
- **Étiquette « dog »** : elle restait là où le chien était au début ; les objets qui bougent (chien, chats) recalculent leur boîte.
- **Prompts** : train, porte commune, plan peint (avec `outils/carte/plan_vue_dessus.png`, vue de dessus exacte 2400 × 1000) dans `outils/meshy/PROMPTS-OBJETS.md`. Le mode « carte peinte » est prêt dans le code (`MAP_IMG_URL` dans app.js, `town.planImg`) : dès que l'image existe, on met son adresse et seuls les personnages sont posés par-dessus.
- **Audit de performance** : `docs/audit-perf-30-11.md` (39 à 215 appels de dessin, 150 000 à 495 000 triangles, 8,7 Mo téléchargés dont 4,2 Mo de musique ; prochaines économies : fusionner le décor fixe, alléger les pains de la boulangerie, réencoder la musique).
- **Plan de la ville remis à l'endroit** : il était en miroir (la boutique de souvenirs à gauche alors qu'elle est à droite quand on regarde les façades) ; maintenant fleuriste à gauche, boutique de souvenirs et gare à droite, comme dans le jeu et comme la vue de dessus.
- **Mode en ligne** : réponse donnée (faisable avec Supabase Realtime, par étapes : voir les autres joueurs et des phrases toutes faites d'abord, puis du texte filtré ; la voix entre inconnus est le plus délicat).

## 30/11, 14 h : chat, cabine et vélo Meshy, gestes, musique sans coupure, histoires dans la boulangerie

- **Chat, cabine, vélo Meshy** (`assets/cat.glb`, `phonebox.glb`, `bicycle.glb`, 86 à 246 Ko) : `glbProp(groupe, url)` cache l'objet en code (étiquette, collisions, toucher gardés) et pose le modèle à sa taille. Le chat a un petit squelette fait maison (`rigCat` : tête et queue) ; teintes : gris, sombre, roux. La cabine était sortie de l'anneau déroulé (r 8,05 → au milieu de la pelouse) : remise à côté de la poste (r 8,6).
- **Gestes du joueur** : mains vivantes à l'arrêt (balancement, mains frottées ou derrière le dos de temps en temps), bras qui balancent plus en marchant ; « coucou » de la main en début de discussion et en saluant un passant ; accroupi pour caresser un chat (il se tourne vers lui).
- **Musique sans coupure** : deux lecteurs par morceau ; le second repart du début quand le premier entre dans son fondu final (village : 179,6 s, discussions : 172,7 s). À ajuster si on change de morceau (`loopAt` dans app.js).
- **Histoires** : un livre ouvert sur la table du fond de la boulangerie ouvre la page des histoires (bouton « Retour à la boulangerie ») ; la première lecture complète rapporte £1 dans l'histoire (et 20 XP) ; une astuce à la première visite. Trois histoires de plus (le train, le samedi de Rosa, les chats de la place) : 5 en tout.
- **Passants** : ils contournent les habitants debout (une passante traversait Rosa, capture de l'utilisateur).
- **Test du chapitre 1** : la fin (recommencer, la page se recharge) attend maintenant la nouvelle page ; tout passe. Chapitre 2 et interface passent aussi.
- **ElevenLabs** : 445 crédits utilisés ce mois-ci sur 30 534 (remise à zéro vers le 30 décembre), pas de dépassement. Le détail : elevenlabs.io/app/usage (Developers → Analytics → Usage).
- **Supabase** : guide donné à l'utilisateur pour le renommage (Authentication → URL Configuration). La fonction `ecoute` accepte déjà hbasch.github.io (le chemin ne compte pas) ; chatterville.com ajouté dans le code, à redéployer au moment du transfert.

## 30/11, 13 h : retours de l'utilisateur (train, porte de la mairie, vue à la 1re personne, bugs)

- **Carte postale** : on ne pouvait pas la mettre dans la boîte aux lettres. Deux causes : l'étiquette des objets de mission était filtrée (seuls les lieux gardaient leur étiquette), et la pharmacie voisine passait devant. Corrigé : l'objet de la mission montre toujours son étiquette et passe avant le reste. Vérifié sans écran (carte postée).
- **Boulangerie** : ton personnage Meshy y est aussi (`PVGlb.player`, un modèle par scène, avec les accessoires) ; la bouche de l'ancien boulanger ne réapparaît plus sur Tom à la fin des discussions.
- **Vue à la première personne** : bouton « Vue » dans l'aide (sac → Aide et réglages), mémorisé (`pv_cam`), la page se recharge. Marche sur la place et dans la boulangerie.
- **Le bus devient un train** : voie ferrée (ballast, traverses, rails) à la place de la route, petite halte au bord de la voie (quai, auvent vert, banc, panneau STATION), un petit train (locomotive verte, deux voitures crème) passe toutes les 50 s et s'arrête 5 s. L'intro dit maintenant « Dans le train, tu as écouté la cassette ».
- **Porte de la mairie** : vraie porte à deux battants bleus à panneaux, poignées dorées, imposte en demi-cercle, marche.
- **Prompts Meshy** : le chat (animé dans le code), la cabine (bande sans lettres), le vélo : `outils/meshy/PROMPTS-OBJETS.md` et tableau blanc.
- **Renommage GitHub en `chatterville`** : pas fait. Chrome (connecté à GitHub) n'était pas joignable et le navigateur de l'appli n'est pas connecté à GitHub. À faire par l'utilisateur (Settings → Repository name), puis Claude met à jour le dépôt local et les liens. L'adresse deviendra https://hbasch.github.io/chatterville/ (l'ancienne ne redirige pas : on peut garder un petit dépôt `petite-ville` qui redirige). Les sauvegardes restent (même domaine hbasch.github.io). Supabase : mettre la nouvelle adresse comme « Site URL » (liens des e-mails d'inscription).
- **Domaine** : acheter chatterville.com ajouté à `CHANTIERS.md` (chantier 9, Lancement).

## 30/11, 12 h : sons en place, chats qu'on peut toucher, bras baissés

- **Les 13 sons sont dans le jeu** (`assets/sons/`, `sons.json`) : récupérés dans Téléchargements (dossier connecté à la conversation le 30/11) et importés avec `outils/sons/importe.py`. Niveaux mesurés (volumedetect) et égalisés : effets autour de −30 dB, ambiance, marché et fontaine environ 10 dB sous la musique.
- **Adoption du chat réparée** : depuis qu'on ne pouvait plus toucher les objets (pour marcher plus facilement), les chats n'étaient plus touchables non plus, donc le menu Caresser / Nourrir / Adopter n'apparaissait jamais. Les chats sont de nouveau touchables, avec une zone invisible plus grande (rayon .42). Vérifié en touchant un vrai chat sur un écran de téléphone, sans raccourci.
- **Personnages Meshy moins « en A »** : bras baissés le long du corps (Rosa, Tom sur la place, le joueur), léger balancement à l'arrêt ; ils s'écartent pour les gestes. Pour une vraie animation (coudes, genoux, marche), il faudra le squelette et les animations de Meshy (onglet « Animate »), exportés en GLB : à proposer à l'utilisateur.

## 30/11, 4 h : le joueur en 3D, essai de place ronde, fontaine et marché

- **Le joueur (Meshy « Clay Hoodie Boy »)** : `assets/player.glb` (5 Mo → 116 Ko), `GLB_CHARS.player` dans town.js. Le personnage fait en code reste dessous, invisible, et continue d'être animé ; le modèle recopie jambes, bras et tête (`animMeGlb`). **Les accessoires achetés suivent** : marqués `wear` dans clay.js (`wk(…)`), ils sont repris du personnage en code et posés sur la tête et le buste du modèle (`meGlbAttach`, aussi après chaque achat). `?glb=0` : l'ancien personnage.
- **Essai de place ronde** : `?place=ronde` (https://hbasch.github.io/petite-ville/?place=ronde). Les maisons restent sur leur cercle d'origine (316°), on entre par une ruelle, la place est pavée autour de la fontaine. Juste pour regarder l'ambiance : l'histoire, la carte et les pièces ne sont pas encore adaptées. Captures envoyées à l'utilisateur.
- **Sons cozy** : fontaine en boucle (plus forte quand on s'en approche, `window.PVTownDist`) et murmure de marché en boucle, en plus de l'ambiance de place : 167 crédits. Les trois couches sont lues en tampons WebAudio (boucle sans trou). Tout est prêt dans le code.
- ~~Toujours bloqué : les fichiers son.~~ Réglé à 12 h. Chrome a téléchargé `chatterville-sons-2.json` (2,5 Mo, les 13 sons, il remplace le premier) dans **Téléchargements**. À faire par l'utilisateur : le déplacer dans `Documents\Chatterville - reprise\sons\`. Ensuite : `python3 -I outils/sons/importe.py <fichier>` puis pousser.
- **Jeu de données Hugging Face « Fable-Kawaii-3D-ThreeJS »** (3 822 dioramas kawaii en Three.js, licence MIT, données d'entraînement) : utile seulement comme réserve d'idées et de morceaux de code (eau, ciel de nuit, petits objets en code), pas comme pack d'objets prêts à l'emploi.
- **Voix** : l'utilisateur a choisi d'attendre (valider le chapitre 2 et la distribution d'abord).

## 29/11, 19 h 15 : Tom en 3D, offre ElevenLabs payante, ambiance de place

- **Tom (Meshy « Clay Chef Mascot »)** dans le jeu : sur la place (`GLB_CHARS.tom`, town.js) et **derrière le comptoir de la boulangerie** (scene.js, accoudé, il respire et hoche la tête en parlant). Le squelette automatique et la matière sont partagés (`window.PVGlb`). Fichier optimisé : 5,5 Mo → 112 Ko (`assets/tom.glb`). Mesures relevées sur un rendu de face et de profil (nez .755, menton .645, épaules .53, taille .41, entrejambe trouvé seul à .21). La boulangerie charge le modèle dès que la place est prête.
- **Musique moins forte** (ville .16, discussions .12, au lieu de .3 et .22).
- **ElevenLabs Starter acheté** (30 534 crédits par mois, licence commerciale). **Bruitages refaits** sur l'offre payante (10 sons + une **ambiance de place en boucle de 30 s** : oiseaux, fontaine, pas, conversations lointaines, une mouette) : 270 crédits, flow `DiCzDCsGdTop3UNbJpzT`. Le code de l'ambiance est prêt (dehors seulement, avec le réglage « Sons », plus bas pendant les discussions).
- **Blocage** : Chrome a téléchargé `chatterville-sons.json` (1,4 Mo, les 11 sons) dans **Téléchargements**, mais je n'ai pas accès à ce dossier (demande refusée par le système). À faire : déplacer ce fichier dans `Documents\Chatterville - reprise\sons\`, ou ajouter le dossier Téléchargements à la conversation. Ensuite : décoder, copier dans `assets/sons/`, remplir `sons.json`.
- **Voix** : inventaire fait (`outils/voix/inventaire.js`, distribution et budget dans `outils/voix/CASTING.md`) : 758 répliques, 23 840 caractères ; les 331 déjà faites sont en licence gratuite. Tout refaire ≈ 22 800 crédits, seulement les manquantes ≈ 14 100. **En attente de l'accord de l'utilisateur** (distribution des 8 nouvelles voix, et chapitre 2 à valider avant).
- **Nom « Chatterville »** : aucun jeu ni appli de ce nom trouvé. Une marque américaine « CHATTERVILLE.COM » (2012, réseau social, jeux exclus) est **abandonnée** depuis 2014. Noms voisins : ChatVille (chat vidéo Facebook de 2010, marque annulée en 2017), **Chatterbug** (langues, Berlin, un concurrent au préfixe proche), ChitterChatter, Chatterbox. À faire avant de déposer : recherche officielle EUIPO / UKIPO / TMview (conseil d'un juriste).
- **Avis donné : un style graphique par pays** : oui, mais une même famille « diorama de jouets » (même interface, mêmes proportions de personnages, même logo) ; on change la matière, la palette, la lumière, la musique : Édimbourg en pâte à modeler, Mexico en bois peint et papier mâché (alebrijes, papel picado), la France en papier aquarelle ou en feutrine.
- **Place plus cozy** : angle proposé, en attente (voir « À trancher »).

## À trancher ou à valider par l'utilisateur
- **Chantier 2 (1er/12)** : jouer le passage au chapitre 2 (nuit, matin), la matinée chez Tom, Mrs MacLeod et les affiches, la poste, le teaser ; valider les nouvelles répliques anglaises et le personnage de Mrs MacLeod et Biscuit (à intégrer à la suite du Doc).
- **Chantier 1 (1er/12)** : jouer le chapitre 1 et valider la cabine (affiche, entrée, porte), Pemberton, la photo de Maya, les voix, le béret, l'entrée dans la boulangerie, la croix Retour, la carte postale, et **les nouvelles répliques anglaises** (liste dans la section du 1er/12).
- Le micro sur iPhone Safari et Brave (avec ta voix).
- La suite de l'histoire (Doc) : inverser papiers et jardin ?
- Le jeu espagnol : choisir la piste (A, B, C ou A + B) et Mexique d'abord ? Le jeu français : Provence ou Montmartre ?
- La prochaine langue (discutée le 29/11) : traduire d'abord l'interface du jeu anglais (espagnol, portugais, allemand, italien) pour d'autres marchés, puis un jeu espagnol avec une ville et une histoire entièrement nouvelles. Réponses GitHub : fichiers bloqués au-delà de 100 Mo, dépôt conseillé sous 1 Go (le nôtre : environ 85 Mo, surtout l'ancienne rue en gaussian splat) ; GitHub Pages n'accepte pas un site qui vend un abonnement : il faudra un vrai hébergeur avant de faire payer.
- Le carnet compact, la carte, le chat adopté, les sons (à essayer sur iPhone).
- Le chapitre 2 refait, la boutique, la carte postale, la photo de Maya.
- Rosa, la rose à la veste, les chats, les étiquettes, Maya et la photo, le chapitre 2.
- Le nom du jeu reste-t-il Chatterville (la ville étant Édimbourg) ?
- **La petite place cozy** (demandée le 29/11 ; essai visible avec `?place=ronde` depuis le 30/11) : ma proposition = une place ronde fermée de tous côtés, deux fois plus petite, pavée partout (moins de pelouse), fontaine au centre, maisons d'Édimbourg plus hautes et plus étroites, deux arbres, terrasse du café, étal, ruelles qui partent vers la colline d'Arthur, le jardin et le pub. Autres pistes : garder la rue courbe en la raccourcissant, ou une ruelle à deux rangées.
- **Les voix** : tout refaire (≈ 22 800 crédits) ou seulement les manquantes (≈ 14 100) ; valider les 8 nouvelles voix (`outils/voix/CASTING.md`) ; valider le chapitre 2 avant.
- ElevenLabs : offre Starter prise le 29/11 (30 534 crédits par mois, 270 utilisés).
- Acheter chatterville.com (registrar au choix : Cloudflare, Porkbun, OVH).

## Prochaines étapes

Voir `CHANTIERS.md`. **Prochaine séance : le chantier 3 du brief (tous les personnages en Meshy : dire à l'utilisateur lesquels générer en priorité, Mrs MacLeod comprise), une fois les chantiers 1 et 2 validés.** Avant le brief : les intérieurs de la boutique de souvenirs (avec caisse) et de la poste ; fabriquer le chapitre 3 (script validé) ; traduire les dialogues et l'histoire (espagnol, portugais, italien, allemand) ; brancher les vrais bruitages dès que l'utilisateur a déposé les fichiers dans `sons\`.** L'utilisateur fait **Tom dans Meshy** (prompts sur le tableau blanc) et le dépose dans `Documents\Chatterville - reprise\modeles` ; Claude l'intègre. Ensuite : **la maison d'Arthur en 3D** (sur la colline, puis l'intérieur avec Marmalade) pour remplacer les légendes du chapitre 2 ; **la place plus petite** ; les chapitres 3 à 7 tels que rédigés dans le Doc histoire (le faux de Crane, les papiers, le jardin, le restaurant, la réunion à la mairie), puis la fête ; la maison-collection (étagères des souvenirs, armoire des accessoires).

## Leçons apprises

- Ne jamais appliquer l'horizon arrondi aux sprites ni aux points (Windows Direct3D : écran beige).
- En test sans écran, le jeu tourne à environ 5 images/s : attentes longues.
- Décor fusionné : les objets « à mot » gardent `userData.box` pour l'étiquette de proximité.
- Regarder une vidéo : en extraire une planche d'images (ffmpeg), environ 1 500 tokens par planche.
- Le micro n'existe que sur une adresse sûre : en test sans écran, servir la page sur `http://localhost:…` (pas `http://pv.test`).
- Un détecteur de voix fondé sur `setInterval` rate la voix quand la page rame (la 3D) : mesurer le niveau sur le fil audio (AudioWorklet) avec l'heure audio.
- Ne jamais saisir une clé à la place de l'utilisateur : lui faire poser les secrets lui-même.
- Une réponse faite seulement de petits mots (« Got it! ») n'était jamais « sûre » pour le micro : garder un cas pour les phrases sans mot important (bancs `comparaison*.js`).
- Le test `chapitre1.py` suit les légendes une par une : en ajouter une dans l'histoire = ajouter un `cap()` dans le test.
- Une discussion restait ouverte quand on partait : l'habitant parlait dans le vide et se tournait vers toi (on croyait qu'il suivait). Fermer à distance.
- Deux faces à moins de 2 cm l'une de l'autre scintillent de loin (la vitre de la mairie) : toujours laisser un vrai écart.
- Dans `town.js`, tout ce que la boucle d'animation utilise doit être déclaré **avant** le premier `loop();` (sinon erreur « before initialization » et la ville ne finit pas de se construire).
- `PVA` (app.js) n'existe qu'à la fin du script : ce que `story.js` fait au démarrage via `A()` doit attendre (par exemple dans le `.then` qui construit la ville).
- En test, ne cliquer `#onbGo` que s'il est visible : le cliquer en douce recrée un profil et efface l'état injecté.
- Clés de `PVDBG` : les noms `people` et `bld` sont déjà pris plus loin dans l'objet (la dernière clé gagne) : utiliser `ppl`, `bpos`.

- La cabine : on ne peut pas ouvrir une porte d'un modèle Meshy d'une seule pièce, mais on peut **découper** ses triangles (face avant, entre les montants) en un morceau qui pivote ; mettre la matière en double face pour voir l'intérieur.
- Une prise de vue en direct pour une photo dans le jeu passe par l'horizon arrondi et l'ajourage réglés pour la caméra du jeu : couper `bendK`, `cutOn`, `clipOn` le temps du rendu, ou mieux, préparer une image fixe.
- Fermer une discussion coupe la voix (`shush`) : attendre la fin de la voix (`whenQuiet`) avant de fermer tout seul.
- Un bouton qui s'anime (CSS) n'est jamais « stable » pour Playwright : le toucher avec `element.click()` dans `evaluate`.
- Le dépôt doit être ajouté à la session pour pousser (`add_repo` avec l'accès « push »).
- Une légende de plus dans l'histoire = un `cap()` de plus dans les tests (`chapitre1.py`, `chapitre2.py`, `a_cote.py`), sinon l'étape suivante ne démarre pas.

## Façon de travailler

- Répondre en français. Un chantier par conversation.
- Économiser les tokens : peu de captures, vérifications par le code et par rendus sans écran.
- Pousser souvent, par petites étapes ; l'utilisateur teste en ligne (iPhone pas toujours disponible).
- Valider l'angle avant toute dépense (crédits, longues générations).
- Ne rien publier sur les réseaux sociaux sans accord.

## 3/12 : polonais (interface + histoire), performance, son du train

- **Polonais** : l'interface (264 textes) et les 60 mots l'étaient déjà (`PV.UI.pl`). Fait ce jour : **l'histoire des chapitres 1 et 2** (`i18n/story-pl.js`, 433 textes) et les petits textes en dur (astuces de chargement dans `index.html`, `aria-label`, 5 libellés de `story.js` via `tx()`). Méthode : `PV.applyStoryLang(langue)` (dans `i18n/merge.js`) reconstruit `PV.STORY1` à partir de l'original français (`PV.STORY1_FR`) en remplaçant chaque texte français par sa version polonaise (clé = empreinte FNV-1a du texte français) ; les textes anglais, `{n}`, couleurs et fonctions ne bougent pas. Un texte français modifié plus tard reste en français (visible, rien ne casse). Pour une autre langue : un fichier `i18n/story-<langue>.js` qui définit `PV.STORY_<LANGUE>` + une entrée dans `STORY_LANG_TABLES`. Boutique : en polonais, `{ce}` = nom de l'objet, prix en £ (pas d'accord de pluriel).
  - **À relire par un Polonais** (traduit sans relecture). Le joueur est au masculin quand on ne peut pas l'éviter ; vouvoiement « pan(i) » avec les adultes. Pas encore de voix polonaises : les voix restent en anglais (c'est le but du jeu).
  - Vérifié sans écran (Chromium + Playwright, langue forcée en polonais) : `PV.STORY_LANG = 'pl'`, légendes polonaises, accueil et `aria-label` en polonais, aucune erreur de page.
- **Performance** (agent dédié, lecture du code, **rien mesuré sur iPhone**) : la ville ne se dessine plus derrière les onglets Mots/Progrès/Histoires ; `backdrop-filter` retiré du HUD, de la barre du bas et du voile (pastilles et voile un peu plus opaques) ; plus de lecture de mise en page à chaque image (`cvRect()`) ; `updateDog` sans allocation ; ombres recalculées une image sur deux sur ordinateur. **À essayer sur iPhone avec `?debug`.** Pistes non faites : fusionner le décor fixe de la place, alléger les pains de la boulangerie, antialiasing sur mobile, réencoder la musique.
- **Son du train** : il n'existe aucun son de train (ni fichier ni code). À la demande, l'ambiance (`ambiance`, `marche`, `fontaine`) baisse progressivement près de la halte et du train (`PVTrainDist` dans `town.js`, `duck` dans `applyLay` de `app.js` : plein volume au-delà de 14 m, 15 % à 4 m). **À écouter** : si le bruit vient d'ailleurs (musique ?), le dire.
- **Version « apprendre le polonais »** : elle existait déjà (ville de Wrocław, `country()` dans `app.js`, `COUNTRY` dans `town.js`), masquée le 30/11 (commit fd5ef5e). **Rétablie le 3/12** : carte « Polonais » à l'accueil, `fillT` des réglages, `T` lu dans le profil. L'histoire (Édimbourg, anglais) est coupée quand on apprend le polonais (`story.js`, `gated()` lit `PVA.t()`). **À valider dans le jeu.** Relecture des dialogues par un natif : pas faite. **Voix polonaises (3/12)** : premières générées, **le boulanger seulement** (voix « Maciek », eleven_v4, 508 crédits, 16 répliques dans `audio/pl/`). Reste ~13 000 caractères en mode libre (Rosa, Leo, Maya, Sam, 4 commerçants, passants, joueur, mots en flash) ; voix polonaises de la bibliothèque trouvées via `creative_list_voices` (langue pl). Méthode : `outils/voix/extract.js` (écrit `lines.json`), une prise par personnage, ElevenLabs renvoie l'heure de chaque mot (pas besoin de Scribe), découpe avec ffmpeg (script type : cut par mots, clés « qui|texte » dans `audio/pl/index.json`). Sans fichier, le jeu retombe sur la voix du navigateur (accent anglais si l'appareil n'a pas de voix polonaise).
- **Retiré** : la vue à la première personne (`ACCAM`/`ACI` forcés à vrai, bouton « Vue » supprimé). **Ajouté** : bouton « Revenir au départ » (réglages, deux touchers : efface profil invité, réglages `pv_*` et session, puis recharge sur l'accueil avec le choix de la langue ; un compte en ligne garde sa progression sur le serveur) et réglage **Performance** (auto / complète / allégée, `pv_perf`) : en auto, sous 28 images/s deux fois de suite (fenêtres de 2 s, après 6 s), palier 1 = un seul passant, 2 = aucun passant, 3 = ombres réduites, avec un message ; sur ordinateur un passant de moins par défaut.
- **Tests** : Python 3.13 et Playwright installés sur le PC (hors dépôt). Les scripts de `outils/tests/` cherchent Chrome dans `/usr/bin/google-chrome` : à adapter sous Windows.

## 4/12 : vérification du dépôt (rien à pousser, le 3/12 était déjà en ligne)

- Le travail du 3/12 ci-dessus (polonais, performance, réglage Performance, Revenir au départ) était déjà poussé sur GitHub (5 commits, jusqu'à `66d7845`) : rien à faire de ce côté.
- Le dossier local sur le PC avait en plus, non commités : une copie en double de ces mêmes changements (probablement laissée par la séance du 3/12) et un dossier `.claude/worktrees/...` de 17 Mo (résidu d'un agent précédent, hors dépôt). Les deux ont été écartés (le doublon abandonné, `.claude/` ajouté au `.gitignore` mais pas supprimé du disque : l'utilisateur peut le faire).
- En les relisant, un vrai petit bug trouvé et corrigé dans `outils/voix/extract.js` : `walk()` plantait si un dialogue était absent (`if (!dlg) return`), et le fichier `lines.json` s'écrivait sur un chemin absolu propre à une autre machine plutôt que dans le dossier courant.
- Relecture du code faite ici (pas d'accès à Chrome ni Playwright depuis cette session), `node --check` sans erreur. **Toujours à valider par l'utilisateur** : le jeu en ligne (https://hbasch.github.io/petite-ville/) sur le PC qui ramait (RTX 5070) et sur iPhone, et l'origine du bruit de train signalé (l'ambiance près de la gare baisse maintenant automatiquement ; si le bruit vient d'ailleurs, le dire).
- Pistes de performance non faites (prochain chantier si besoin) : fusionner le décor fixe de la place, alléger les pains de la boulangerie, antialiasing sur mobile, réencoder la musique, charger les habitants à l'approche, ambiances en mono.

## 4/12 (suite) : cause trouvée pour les saccades + chaleur sur PC, histoire polonaise mise en pause

- **Saccades/chaleur signalées sur le PC avec la RTX 5070** : la boucle de rendu (`loop()` dans `town.js`) n'avait **aucun plafond d'images/s**, elle tournait à la fréquence de l'écran (144/240 Hz sur une config gaming) pour une scène de balade tranquille — gros travail GPU inutile, chauffe, puis throttling thermique qui fait tomber les images/s (d'où les saccades). Plus probable que le nombre de passants (3 seulement, déjà optimisés). **Corrigé** : plafond à 60 im/s (`FRAME_MIN`/`lastFrT` dans `town.js`, commit `7a4ae3c`), poussé sur GitHub. **À valider** : retester sur ce PC une fois la page rechargée (les pages GitHub se redéploient en 1-2 min après un push).
- **Histoire polonaise** : la première version (façon Édimbourg : héritage, notaire, faux document, enquête) jugée trop complexe pour du polonais quasi débutant — langue peu universelle, public visé avec peu de bases. Nouvelle direction validée par l'utilisateur : prémisse simple (valise perdue, pas de vilain, pas de paperasse), épisode 1 pensé esprit TPR/ALG — comprendre et agir avant de produire, zéro texte à lire au début (tout passe par l'oral + l'image, réponses par clic/action), le polonais écrit n'arrivant que progressivement après avoir été entendu. Détaillé dans la conversation du 4/12, **pas encore écrit dans `HISTOIRE-DOC.md` ni dans le code** : prochaine étape, écrire les répliques précises du jour 1 pour validation avant toute génération de voix.

## 4/12 (suite 2) : anglais manquant de l'interface, accueil, lumière Wrocław

- **Rapport de bug envoyé par l'utilisateur** (réglages → signaler un bug) : carte graphique détectée **GTX 980**, pas la RTX 5070 annoncée — à vérifier côté utilisateur si c'est un autre PC ou si Windows/Firefox utilise la mauvaise puce (Paramètres Windows → Affichage → Graphismes, ou panneau NVIDIA, forcer « hautes performances » pour firefox.exe). 58 im/s mesurées : le plafond à 60 (ci-dessus) fonctionne bien. Saccades encore signalées malgré ça : probablement des pics ponctuels (ombre, chargement d'un personnage) plutôt qu'un GPU à la peine en continu ; pas de profilage possible depuis cette session (pas d'accès devtools en direct).
- **Anglais absent des langues d'interface** (vrai bug) : `PV.UI_LANGS` (i18n/merge.js) n'avait jamais `'en'`, et la liste déroulante de l'accueil (`#uiSel`) non plus — un navigateur en anglais retombait toujours en français, et impossible de choisir l'anglais à la main. Corrigé : `'en'` ajouté partout, et le repli par défaut (navigateur non reconnu) passe de français à anglais. Commit `c2a1a87`.
- **Accueil** : les 2 cartes de langue (« j'apprends l'anglais/le polonais ») ne disaient pas où ça se passait. Ajouté le nom de la ville dans le sous-titre (Édimbourg/Wrocław) + un drapeau 🇬🇧/🇵🇱, dans les 7 langues d'interface. Commit `ba9dfdd`.
- **Lumière de Wrocław** : première passe seulement, +18% de saturation par rapport à la palette (identique à Édimbourg jusque-là). Commit `c2a1a87`. L'utilisateur veut à terme « un monde vraiment différent » (architecture/rue, pas juste la lumière) : **pas chiffré, à valider avant de s'y mettre** — les bâtiments/commerces/mairie/décor/monnaie différent déjà par pays dans le code, seuls les personnages (Tom, Rosa, Leo...) sont volontairement partagés entre les deux villes.
- **Fiche de transmission pour un autre outil IA (Antigravity)** écrite en plus de celle-ci : `TRANSMISSION-ANTIGRAVITY.md`, dans le dépôt.

## 4/12 (suite 3) : script du jour 1 en polonais, saccades

- **Histoire polonaise, épisode 1 « Zgubiona walizka »** : script complet proposé dans **`HISTOIRE-POLONAIS.md`** (23 répliques, 12 mots, valise restée dans le train, guide Maya, krasnale à compter, Tom et le croissant, un lit pour la nuit, écran « Tes premiers mots »). Rien à lire le premier jour : réponses par gestes et objets, sous-titres sur demande. **Mêmes personnages Meshy qu'à Édimbourg** (décidé par l'utilisateur). **À valider (et à faire relire par un Polonais) avant le code et les voix** ; la liste de ce qu'il faudra coder est en fin de fichier.
- **Saccades** :
  - **Cadence régulière** : le plafond à 60 im/s du matin sautait des images « au chronomètre », ce qui donne des écarts inégaux (14 ms, 21 ms…) sur un écran à 144 ou 165 Hz. On mesure maintenant la fréquence de l'écran et on dessine une image sur `vsK` (144 Hz → 72 im/s, 165 → 55, 240 → 60, 60 → 60) ; la mesure se refait toutes les 90 images (`vsK`, `vsGaps` dans `town.js`).
  - **Journal des saccades** : chaque image de plus de 45 ms est notée avec le temps du script et ce qui venait d'arriver (nouveau shader, géométries, textures, onglet caché) dans `window.PVSPIKES`. Il est joint au **rapport de bug**, avec la fréquence de l'écran, et affiché avec `?debug`.
  - **La carte graphique du rapport** est maintenant celle que le jeu utilise vraiment (avant, le rapport ouvrait un autre contexte WebGL, qui pouvait tomber sur une autre puce : d'où peut-être la « GTX 980 »).
  - **À faire par l'utilisateur** : rejouer sur le PC, puis envoyer un rapport de bug (Réglages → signaler un bug) ; le journal dira si les à-coups viennent des chargements (shader, modèle) ou d'ailleurs.

## 4/12 (suite 4) : le début de l'histoire à la gare, la valise visible

- **Signalé par l'utilisateur** : « ça commence direct par Rosa devant son truc de fleuriste ». On apparaissait au bout de la rue, face à l'étal de la boutique de souvenirs (Fiona en robe rouge), sans rien qui dise qu'on arrive. **Corrigé** : au début de l'histoire, on est à la **halte**, à côté du panneau STATION, la voie à droite, tourné vers la place ; le train est à quai et repart 5 s plus tard (`placeAtStation`, `trainOff` dans `town.js`, appelé par `prologue()`).
- **La valise rouge disparaissait** dès que le personnage 3D était chargé (le corps en code était caché avec tout ce qu'il portait) : la valise est maintenant marquée « portée » (`userData.carried`) et reste visible.
- **Tests** : depuis que l'anglais est une langue d'interface (4/12), un navigateur sans langue tombe en anglais, et l'histoire (en français) ne se lance plus. Les 4 tests forcent maintenant `locale='fr-FR'`. `chapitre1.py` passe.
- **« Ça remet toujours Rosa en premier »** : vraie cause trouvée. Depuis le 4/12 au matin (commit `c2a1a87`), un navigateur en anglais prenait l'**interface en anglais** ; or l'histoire n'existe qu'en français et en polonais, donc elle ne se proposait pas, et on tombait sur la **pratique libre, qui commence par la leçon de Rosa** (`firstWin`). **Corrigé** : l'anglais reste au choix dans la liste de l'accueil, mais n'est plus pris tout seul (repli en français) ; un profil passé en anglais sans l'avoir choisi revient à la langue détectée (`UI_AUTO`, `pv_ui_pick` dans `app.js`). Vérifié avec un navigateur anglais : l'histoire démarre, à la gare.
- **Vidéo de l'utilisateur (4/12, 13 h)** : il jouait la **version polonaise** (Wrocław, pas d'histoire), et la pratique libre démarre par la « première leçon » de Rosa devant la fleuriste (`firstWin`, qui faisait parler Rosa aussitôt). **Changé** : en pratique libre (polonais comme anglais), on arrive maintenant **à la gare** et c'est **Maya** qui vient à ta rencontre te dire bonjour (« Cześć! Jestem Maya… » / « Hi! I'm Maya… »), comme dans le jour 1 prévu pour Wrocław (`FIRST_WHO` dans `app.js`, `PV.FIRST` dans `data.js` ; un habitant qui vient de loin presse le pas, `approachStep`).

## 4/12 (suite 5) : reprise après une session en parallèle, point voix + saccades

- **Repris le fil** d'une autre session qui avait travaillé en parallèle (jour 1 polonais codé et voix générées pendant que celle-ci écrivait la fiche Antigravity) : dépôt cloud et PC resynchronisés sur `cc687bd`, rien perdu. L'utilisateur a validé le point 1 (plus de mode libre en polonais) et dit que la validation du script/voix (point 2) n'est pas un problème.
- **GPU confirmé** : testé en direct sur le PC de l'utilisateur (navigateur intégré Cowork) : la carte renvoyée par le jeu est bien une **RTX 5080 Laptop GPU**. La lecture « GTX 980 » du 4/12 matin était donc bien un artefact du rapport de bug (contexte WebGL séparé), déjà corrigé par l'autre session (commit `7c6ecc8`) — pas un vrai souci matériel.
- **Test du jour 1 polonais sans écran** (Playwright, `outils/tests/jour1_pl.py` et variantes) : ça démarre bien à la gare, Maya vient (jusqu'à ~12 s si elle part de loin : le filet de sécurité `approachStep`/`A.t>12` fonctionne), le dialogue s'ouvre, aucune erreur JS. Pas de blocage trouvé.
- **Mesure réelle des saccades sur le PC** : pas possible cette fois-ci — la fenêtre du navigateur Cowork était cachée/recouverte, et le jeu met sa boucle en pause quand la page est cachée (`document.hidden`), donc pas de vraies images/s à rapporter. À refaire avec la fenêtre au premier plan, ou avec un rapport de bug envoyé par l'utilisateur en jouant normalement.
- **Voix qui sonnent faux (demande du 4/12, 14h34)** : élucidé. Sur les 758 répliques anglaises du jeu complet, seules 333 ont une voix ElevenLabs enregistrée (`audio/en/index.json`) — et celles-là viennent du **compte gratuit**, donc **pas utilisables commercialement** (note dans `outils/voix/CASTING.md`). Les ~425 répliques manquantes (surtout les nouveaux personnages : Pemberton, Jones, Okafor, Fiona, Brodie, Patel, l'opératrice, le voleur) retombent sur la **voix du navigateur** (robotique) : c'est elle qui « sonne faux ». Le polonais du jour 1 (Maya, Tom) est lui entièrement voisé, pas de repli. **Décidé par l'utilisateur (gratuit)** : voir plus bas, coupé.

## 4/12 (suite 6) : 4 bugs remontés en jouant, voix coupées — commit `22e08ca`, décision en attente sur les krasnale

L'utilisateur a testé en vrai (iPhone/PC) et remonté 4 points, tous corrigés et poussés (dépôt + PC resynchronisés sur `22e08ca`, `node --check` OK) :
- **Voix robotiques enlevées** (choix explicite de l'utilisateur, option gratuite) : `runVox()`/`viaTts()` dans `app.js` ne lance plus `speechSynthesis` quand une réplique n'a pas d'enregistrement ElevenLabs — silence, texte/bulle gardés. Conséquence connue : les ~425 répliques anglaises non enregistrées (ch. 2-3, cf. ci-dessus) sont maintenant muettes. Pas touché au polonais du jour 1 (entièrement voisé).
- **Cloche des portes trop forte** : volume `door` baissé `.9 → .4` dans `PVSFX.VOL` (`app.js`).
- **Sapin de Noël qui bloquait le passage** (Maya ne pouvait pas venir chercher le joueur au début) : son collider enlevé dans `town.js` (l'arbre et son ombre au sol restent, juste plus de collision). Les deux chalets du marché de Noël gardent leur collider (l'utilisateur n'a parlé que du sapin).
- **Krasnale/licornes pas cliquables** : régression du 30/11 (un correctif pour pouvoir traverser les décors avait aussi, par effet de bord, exclu tous les objets `userData.collect` du raycast de clic). Corrigé dans `pick()` et `nearPick()` (`town.js`).
- **Pas encore re-testé en vrai après ce commit** (seulement vérifié par le code + `node --check`) : à confirmer par l'utilisateur, surtout le sapin et le clic sur les krasnale.

**Point de design en attente (ne pas trancher seul, à discuter avec l'utilisateur à la prochaine séance)** : il trouve la chasse aux 3 krasnale « pas intéressante » parce qu'elle ne raconte rien de l'histoire, cite Kingdom Come: Deliverance 2 comme repère de qualité narrative, et propose de **rendre les krasnale optionnels** plutôt qu'un passage obligé avant la boulangerie. Pas encore mis en œuvre — ça touche le flux de `jour1-pl.js` (`dwarfs()` → `foundDwarf()` → `hungry()`) et mérite d'abord de clarifier avec lui ce que « optionnel » veut dire concrètement (sauter direct à la boulangerie ? garder la place mais sans les krasnale comme verrou ?) avant de coder, conformément à la règle « valider l'angle avant de dépenser/investir » de `CLAUDE.md`.

**Reste à faire après ça** : l'« optimisation » demandée par l'utilisateur (« Continuons à améliorer surtout l'optimisation ») n'a pas encore été commencée ce tour-ci — priorité donnée aux 4 bugs live. Pistes déjà identifiées dans des séances précédentes : fusionner les décors statiques, alléger les modèles de pain de la boulangerie, l'antialiasing mobile, le ré-encodage de la musique, le chargement différé des habitants, des ambiances en mono.
