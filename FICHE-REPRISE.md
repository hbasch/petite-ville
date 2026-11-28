# Chatterville : fiche de reprise (à jour au 28 novembre 2026, 21 h 15)

À lire au début de chaque conversation, avec `CLAUDE.md` (règles de travail) et `CHANTIERS.md` (le chantier en cours).
Claude est garant de cette fiche : il la met à jour à la fin de chaque séance, dans le dépôt **et** dans `Documents\Chatterville - reprise\FICHE-REPRISE.md`.
Règle : tout ce qui doit survivre va dans le dépôt GitHub ou dans les Docs, jamais seulement dans l'espace de travail d'une session.

Nom de code dans l'appli : « Petite Ville ». Nom recommandé : **Chatterville** (pas encore validé, à changer partout ensuite).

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
- **Une seule ville, Chatterville**, place en rue courbe face à la caméra.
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

## Soir du 28/11 (21 h 15) : chantier 1b « micro »

- **Fait et en ligne** : le micro enregistre la phrase dans la page (MediaRecorder), coupe tout seul 1,1 s après la fin de la phrase (niveau mesuré sur le fil audio, AudioWorklet ; bruit de fond = 10 % des moments les plus calmes), puis envoie l'extrait à la fonction `ecoute`. Celle-ci vérifie l'origine (hbasch.github.io, localhost), la session (compte ou invité anonyme sur un client à part, stockage `pv-mic-auth`), 600 Ko au plus, 400 extraits par joueur et par jour (table `stt_usage`), puis appelle Scribe v2 (anglais forcé, réponses attendues en mots-clés, sans hésitations). L'ancienne reconnaissance reste en secours (2 échecs de suite) et avec `?micnav` ; le message Firefox des 140 Mo ne sort plus. Le rapport de bug dit quel micro est utilisé et note crêtes, fond, taille envoyée et temps de réponse.
- **Testé sans écran** (`outils/tests/micro_elevenlabs.py`, faux micro Chrome + faux serveurs) : voix détectée même si on parle dès l'appui, réponse choisie, environ 2 s entre la fin de la phrase et la réponse ; ancienne reconnaissance toujours bonne (`dialogue_micro.py`, réparé : la carte d'histoire bloquait le test).
- **Reste** : l'utilisateur pose la clé ElevenLabs (limitée à Speech to Text, plafond de crédits) dans les secrets Supabase ; essai réel ; puis essai sur iPhone Safari et Brave.
- **Coût** : Scribe 0,20 $/h + mots-clés 0,05 $/h (une réponse ≈ 0,03 centime, un chapitre 1 ≈ 1 centime). Le compte ElevenLabs relié est en **offre gratuite** (8 839 crédits sur 10 000 utilisés, remise à zéro vers le 2/12), pas en offre payante comme écrit plus haut : à vérifier avant de générer les voix. Supabase : gratuit (500 000 appels par mois).
- **Nouvelle Rosa vérifiée** sans écran : le squelette trouve les jambes tout seul (entrejambe à 24 % de la hauteur), jambes et bras se balancent en opposition en marchant (±0,2 rad), immobiles à l'arrêt. À regarder dans le jeu.
- **Attention RLS** : un invité anonyme a le rôle `authenticated`. La table `scores` (classement) accepte qu'un compte écrive sa propre ligne : un invité anonyme le peut donc aussi (comme un compte créé sans confirmer l'e-mail aujourd'hui). À resserrer si le classement est spammé.

## À trancher par l'utilisateur
- Le nom de la ville : l'histoire dit Chatterville ; le mode libre prend `CITY_NAME` dans `data.js` (gb : Edinburgh, pl : Wrocław, fr : Petite Ville), donc Rosa dit « Welcome to Edinburgh! » ; le titre de la page est « Petite Ville » ; une carte postale « Greetings from Edinburgh » est dans `town.js`.
- Les 3 écarts avec le Doc : la fin (maison vue de près, Marmalade), Pemberton au pub ou au café, la cassette d'Arthur.
- Garder ou non la boulangerie Meshy (`?meshy`), et la suite pour les bâtiments.
- Proposition du testeur pour la fin : Pemberton révèle que les clés de la maison étaient dans la valise (relance le chapitre 2).

## Prochaines étapes

Voir `CHANTIERS.md`. Tout de suite : clé ElevenLabs puis essai du micro (1b) sur iPhone et Brave. Ensuite : 1. sensations, 2. place, 3. personnages Meshy (Rosa à valider, puis les autres), 4. histoire (trancher le nom de la ville et les 3 écarts), 5. voix.

## Leçons apprises

- Ne jamais appliquer l'horizon arrondi aux sprites ni aux points (Windows Direct3D : écran beige).
- En test sans écran, le jeu tourne à environ 5 images/s : attentes longues.
- Décor fusionné : les objets « à mot » gardent `userData.box` pour l'étiquette de proximité.
- Regarder une vidéo : en extraire une planche d'images (ffmpeg), environ 1 500 tokens par planche.
- Le micro n'existe que sur une adresse sûre : en test sans écran, servir la page sur `http://localhost:…` (pas `http://pv.test`).
- Un détecteur de voix fondé sur `setInterval` rate la voix quand la page rame (la 3D) : mesurer le niveau sur le fil audio (AudioWorklet) avec l'heure audio.
- Ne jamais saisir une clé à la place de l'utilisateur : lui faire poser les secrets lui-même.

## Façon de travailler

- Répondre en français. Un chantier par conversation.
- Économiser les tokens : peu de captures, vérifications par le code et par rendus sans écran.
- Pousser souvent, par petites étapes ; l'utilisateur teste en ligne (iPhone pas toujours disponible).
- Valider l'angle avant toute dépense (crédits, longues générations).
- Ne rien publier sur les réseaux sociaux sans accord.
