# Chatterville : fiche de reprise (à jour au 29 novembre 2026, 2 h)

À lire au début de chaque conversation, avec `CLAUDE.md` (règles de travail) et `CHANTIERS.md` (le chantier en cours).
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

## À trancher ou à valider par l'utilisateur
- Le micro sur iPhone Safari et Brave (avec ta voix).
- Rosa, la rose à la veste, les chats, les étiquettes, Maya et la photo, le chapitre 2.
- Le nom du jeu reste-t-il Chatterville (la ville étant Édimbourg) ?
- La place plus petite : quelle piste (bâtiments plus étroits, moins de bâtiments, ou une seconde rangée) ?
- Passer à l'offre ElevenLabs payante avant de générer les voix.

## Prochaines étapes

Voir `CHANTIERS.md`. L'utilisateur fait **Tom dans Meshy** (prompts sur le tableau blanc) et le dépose dans `Documents\Chatterville - reprise\modeles` ; Claude l'intègre. Ensuite : **la maison d'Arthur en 3D** (sur la colline, puis l'intérieur avec Marmalade) pour remplacer les légendes du chapitre 2 ; **la place plus petite** ; les chapitres 3 à 5 (« Le faux de Crane » : la promesse de vente fausse, la chasse au trésor des garants, le journal sous le rosier jaune, Finn qui témoigne, la réunion à la mairie), puis la fête.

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

## Façon de travailler

- Répondre en français. Un chantier par conversation.
- Économiser les tokens : peu de captures, vérifications par le code et par rendus sans écran.
- Pousser souvent, par petites étapes ; l'utilisateur teste en ligne (iPhone pas toujours disponible).
- Valider l'angle avant toute dépense (crédits, longues générations).
- Ne rien publier sur les réseaux sociaux sans accord.
