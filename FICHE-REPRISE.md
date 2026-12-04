# Chatterville : fiche de reprise (à jour au 4 décembre 2026, après-midi)

À lire au début de chaque conversation (nouveau compte Claude : lire d’abord `TRANSMISSION.md`), avec `CLAUDE.md` (règles de travail) et `CHANTIERS.md` (le chantier en cours).
Claude est garant de cette fiche : il la met à jour à la fin de chaque séance, dans le dépôt **et** dans `Documents\Chatterville - reprise\FICHE-REPRISE.md`.
Règle : tout ce qui doit survivre va dans le dépôt GitHub ou dans les Docs, jamais seulement dans l'espace de travail d'une session.

Nom du jeu : **Chatterville** (logo fait le 28/11). Nom de code dans le code : « Petite Ville ». **La ville de l'histoire : Édimbourg** (décidé le 28/11).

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
- **Clé ElevenLabs** posée par l'utilisateur dans les secrets Supabase (`ELEVENLABS_API_KEY`), limitée à Speech to Text, plafond de 1 000 crédits par période. Au premier essai, il manquait la permission speech_to_text (le journal de la fonction le dit clairement).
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
