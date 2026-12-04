# Chatterville : fiche de transmission pour Antigravity

*Rédigée le 4 décembre 2026, pour reprendre ce projet avec un autre outil IA (Antigravity) que celui utilisé jusqu'ici (Claude). Ce fichier se suffit à lui-même : il donne le contexte, l'état actuel et les règles de travail. Pour le détail complet, voir les fichiers cités (`FICHE-REPRISE.md`, `CHANTIERS.md`, `HISTOIRE-DOC.md`), qui restent la référence.*

---

## 1. Le projet

**Chatterville** est un jeu web (navigateur, surtout testé sur iPhone Safari) pour apprendre une langue en parlant à des habitants, en 3D (three.js), style pâte à modeler, caméra façon Animal Crossing. Modèle visé : freemium, ~10 €/an.

Deux villes/langues aujourd'hui :
- **Édimbourg (anglais)** : histoire complète (chapitres 1-7, voir `HISTOIRE-DOC.md`). On joue le petit-enfant français d'Arthur, Écossais décédé qui a laissé sa maison ; valise volée à l'arrivée, intrigue autour d'un promoteur (Crane) et d'une fausse promesse de vente.
- **Wrocław (polonais)** : la ville existe déjà dans le code (bâtiments, commerces, mairie gothique, krasnale, monnaie en zł), mais **sans histoire** — mode libre uniquement pour l'instant. Une direction narrative a été discutée et validée en partie le 4/12 (voir section 4) mais rien n'est encore écrit dans le code.

Même casting de personnages dans les deux villes (Tom le boulanger, Rosa la fleuriste, Leo, Maya, Mr Okafor le pharmacien, Mr Pemberton le notaire...) : c'est voulu, seul le décor/les commerces/la monnaie changent par pays (`COUNTRY` dans `town.js`).

## 2. Où est tout

| Quoi | Où |
|---|---|
| Code (source de vérité) | https://github.com/hbasch/petite-ville (branche `main`) |
| Jeu en ligne | https://hbasch.github.io/petite-ville/ — `?local` (sans compte), `?debug` (compteurs), `?test` (expose `window.PVT`), `?noel` (force le marché de Noël), `?pays=fr\|gb\|pl` (force le décor d'un pays sans changer la langue apprise) |
| État détaillé, décisions, leçons | `FICHE-REPRISE.md` (dépôt + copie `Documents\Chatterville - reprise\` sur le PC de l'utilisateur) |
| Liste des chantiers | `CHANTIERS.md` |
| Histoire complète (Édimbourg) | `HISTOIRE-DOC.md` |
| Règles de travail détaillées (écrites pour Claude Code, mais le fond s'applique à tout outil) | `CLAUDE.md` |
| Supabase (comptes, micro) | projet `pafnoukayvgibwixqsgl` ; clé publique dans `config.js` ; fonction `ecoute` dans `supabase/functions/ecoute/` — compte de l'utilisateur |
| ElevenLabs (voix) | compte de l'utilisateur, clé dans les secrets Supabase (`ELEVENLABS_API_KEY`). **Ne jamais générer de voix sans validation explicite du texte final par l'utilisateur** : une réplique changée après coup est à regénérer, donc coûteux à refaire. |
| Tests sans écran (Playwright + Chrome) | `outils/tests/harnais/` — besoin de Chrome et Python Playwright, pas forcément disponibles selon l'environnement. |

## 3. Règles de travail (à respecter quel que soit l'outil)

1. **Valider l'angle avant toute dépense** : avant de générer des voix (ElevenLabs), des modèles 3D (Meshy) ou de faire un gros chantier difficile à défaire, présenter le plan à l'utilisateur et attendre son accord — une seule prise ensuite, pas d'essais répétés.
2. **Répondre en français**, ton informel, direct, sans flatterie.
3. **Un chantier par conversation.** Les idées non traitées vont dans `CHANTIERS.md`.
4. **Pousser souvent, par petites étapes** : l'utilisateur teste en ligne (PC et iPhone Safari).
5. **Mettre à jour `FICHE-REPRISE.md` et `CHANTIERS.md`** à chaque décision importante, pas seulement en fin de séance.
6. **Ne jamais publier sur les réseaux sociaux** sans accord explicite.
7. Vérifier par le code et des rendus sans écran plutôt que par de nombreuses captures d'écran (économie de ressources).

## 4. État au 4 décembre 2026 (dernier commit `c2a1a87`)

Travail du jour, déjà poussé sur GitHub :
- **Plafond d'images/s** (`town.js`, commit `7a4ae3c`) : la boucle de rendu tournait sans limite à la fréquence de l'écran (144/240 Hz sur config gaming), ce qui fait chauffer le GPU pour rien puis throttle thermiquement (saccades). Plafonné à 60 im/s.
- **Anglais manquant des langues d'interface** (vrai bug, commit `c2a1a87`) : `PV.UI_LANGS` (`i18n/merge.js`) et la liste déroulante de l'accueil n'incluaient jamais `'en'` — un navigateur anglais retombait en français. Corrigé, repli par défaut désormais anglais.
- **Accueil** (commit `ba9dfdd`) : les 2 cartes de langue nomment maintenant la ville (Édimbourg/Wrocław) + un drapeau, dans les 7 langues d'interface.
- **Lumière de Wrocław** (commit `c2a1a87`) : première passe seulement (+18% de saturation vs Édimbourg). L'utilisateur veut à terme une ville visuellement plus différente (architecture/rue) — **pas chiffré, à valider avant de s'y lancer.**
- **Rapport de bug reçu** : carte graphique détectée = GTX 980 (pas la RTX 5070 annoncée par l'utilisateur) ; 58 im/s mesurées (le plafond fonctionne). Saccades toujours signalées malgré ça : cause exacte non confirmée (hypothèse : pics ponctuels, ou mauvaise sélection de GPU par Windows/Firefox). **À vérifier côté utilisateur.**
- **Histoire polonaise** : la première proposition (façon Édimbourg : héritage, notaire, faux document, enquête) a été jugée trop complexe pour un public quasi-débutant en polonais (langue peu universelle). Nouvelle direction validée par l'utilisateur : prémisse simple (valise perdue en route, pas de vilain, pas de paperasse), épisode 1 pensé esprit TPR/ALG (comprendre et agir avant de produire : zéro texte à lire au début, tout passe par l'oral + l'image, réponses du joueur par clic/action, le polonais écrit n'arrivant que progressivement). **Rien n'est encore écrit dans `story-data.js` ni dans `i18n/story-pl.js`** : prochaine étape si on reprend ce chantier, écrire les répliques précises du jour 1 pour validation avant toute génération de voix.

## 5. Comment reprendre

1. Cloner `https://github.com/hbasch/petite-ville` (branche `main`).
2. Lire `FICHE-REPRISE.md` (section la plus récente en premier), `CHANTIERS.md`, et `HISTOIRE-DOC.md` si le chantier touche l'histoire.
3. Si un fichier cité est introuvable ou qu'un accès manque (Supabase, ElevenLabs, GitHub), le dire clairement plutôt que de deviner ou décider à la place de l'utilisateur.
4. Résumer en quelques lignes ce qu'on va faire avant de commencer.
5. En fin de séance : mettre à jour `FICHE-REPRISE.md` et `CHANTIERS.md`, pousser, et dire en une phrase ce qui reste à valider.
