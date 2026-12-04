# Chatterville : fichier de transmission (pour reprendre depuis un autre compte Claude)

*Rédigé le 2 décembre 2026. À donner en premier au nouveau compte, avec le lien du dépôt.*

Ce fichier ne remplace pas la fiche : il dit **où est tout, ce qui ne suit pas d'un compte à l'autre, et comment reprendre**. Le détail vit dans le dépôt.

---

## 1. Le projet en trois lignes

**Chatterville** est un jeu web pour apprendre l'anglais. On y est le petit-enfant français d'Arthur, un Écossais d'Édimbourg qui t'a laissé sa maison. À ton arrivée, on te vole ta valise, et tout se joue en parlant anglais avec les habitants (au clic ou au micro). Le jeu est en 3D (three.js), en pâte à modeler, avec une vue façon Animal Crossing. Il tourne dans le navigateur et surtout sur iPhone Safari. Modèle visé : freemium, autour de 10 € par an.

## 2. Où est tout (et ce qui suit ou non le changement de compte)

| Quoi | Où | Suit-il le nouveau compte ? |
|---|---|---|
| **Code, source de vérité** | https://github.com/hbasch/petite-ville (branche `main`) | Oui : le dépôt est sur GitHub, pas chez Claude. Pour **pousser**, le nouveau compte doit être relié à GitHub (compte `hbasch`) et ajouter le dépôt à sa session avec l'accès en écriture. |
| **Le jeu en ligne** | https://hbasch.github.io/petite-ville/ (`?local` sans compte, `?debug` compteurs, `?test` expose `window.PVT`, `?noel` force le marché de Noël) | Oui (GitHub Pages) |
| **Fiche de reprise** (état complet, décisions, leçons) | `FICHE-REPRISE.md` dans le dépôt, et une copie dans `Documents\Chatterville - reprise\` sur le PC | Oui |
| **Tableau des chantiers** | `CHANTIERS.md` | Oui |
| **Brief de la suite** (3 chantiers) | `BRIEF-SUITE.md` | Oui |
| **Règles de travail** | `CLAUDE.md` (lu tout seul par Claude Code) | Oui |
| **L'histoire complète** (chapitres 1 à 7, missions, niveaux) | Doc claude.ai « Chatterville — les scènes des missions » → **copié dans `HISTOIRE-DOC.md`** du dépôt (export du 2/12) | Le Doc reste sur l'ancien compte ; **la copie dans le dépôt devient la référence** |
| **Histoire polonaise (Wrocław), jour 1** | `HISTOIRE-POLONAIS.md` (proposition du 4/12, à valider) | Oui |
| **Tableau blanc « Carte de Chatterville »** (vue d'ensemble) | https://claude.ai/artifact/9FS4Z8vL2jR8aTfANnF1iB | **Non** (reste sur l'ancien compte). Son contenu est résumé en section 6. Le nouveau compte peut en refaire un, ou s'en passer et tenir `CHANTIERS.md` à jour. |
| **Projet claude.ai « chatterville »** (7 notes : brief-suite, missions, meshy-prompts, concept, instagram, reprise, réseaux sociaux) | ancien compte | **Non.** Le brief est dans le dépôt ; les prompts Meshy aussi (`outils/meshy/`). Pour Instagram et les réseaux sociaux, les recopier à la main si besoin. |
| **Compétence « chatterville-reprise »** (la procédure de début de séance) | ancien compte | **Non** : la procédure est recopiée en section 4. |
| **Concept, modèle économique** | `Documents\Chatterville - reprise\LISEZ-MOI-REPRISE.md` (sur le PC) | Oui, si le PC est relié |
| **Modèles Meshy à intégrer, sons, voix** | `Documents\Chatterville - reprise\modeles`, `sons`, `voix` (PC) | Oui, si le PC est relié |
| **Supabase** (comptes, micro) | projet `pafnoukayvgibwixqsgl` ; clé publique dans `config.js` ; fonction `ecoute` dans `supabase/functions/ecoute/` | Oui : c'est le compte Supabase de l'utilisateur, pas celui de Claude |
| **ElevenLabs** (voix, micro, bruitages) | compte de l'utilisateur ; clé posée par lui dans les secrets Supabase (`ELEVENLABS_API_KEY`) | Oui. **Ne jamais taper une clé à sa place.** Le connecteur ElevenLabs de Claude est à reconnecter sur le nouveau compte si on veut générer depuis Claude. |

## 3. Où on en est (2 décembre 2026)

Version en ligne : commit `099167d`. Les 4 tests sans écran passent.

**Fait le 1er décembre, à valider en jouant (rien n'est encore validé par l'utilisateur) :**
- **Chantier 1 : le chapitre 1 au propre.**
  - On entre dans la cabine pour téléphoner, sous une grande affiche orange.
  - Pemberton passe avant le chat au toucher et reste devant le café ; Maya dit « in front of the café ».
  - La photo de Maya est une image fixe, et les voix ne sont plus coupées.
  - Petits bugs : béret, « Let's wait for a customer », écran d'entrée de la boulangerie, croix « Retour » du mode photo.
  - La carte postale est expliquée en 3 étapes.
  - Textes : « ton grand-père » à côté d'Arthur, Tom raconte qu'il était le meilleur ami d'Arthur, la brosse à dents est justifiée, la fin est plus lente, un peu de mystère en plus (un homme posait des questions sur la maison).
- **Chantier 2 : le chapitre 2 renouvelé.**
  - Une nuit passe entre les chapitres, et on se réveille devant la boulangerie.
  - Matinée chez Tom avec de nouveaux clients : Mr Fraser, Mrs MacLeod, et Ewan pour s'entraîner.
  - **Mrs MacLeod a perdu Biscuit**, petit chien blanc au collier rouge : 3 affiches « Lost dog » à coller (c'est la « Mission 1 — Où est Biscuit ? » du Doc histoire).
  - Mrs Brodie explique la poste, et on peut envoyer de nouvelles cartes postales.
  - Teaser du chapitre 3.
- **Toutes les nouvelles répliques anglaises sont à valider avant de générer des voix** (la liste est dans la fiche, sections du 1er/12).

**Prochain chantier : le chantier 3 du brief.** Tous les personnages en Meshy : dire à l'utilisateur lesquels générer en premier (Mrs MacLeod comprise), puis intégrer les `.glb` qu'il dépose. Les prompts sont dans `outils/meshy/PROMPTS-PERSONNAGES.md` et `PROMPTS-OBJETS.md`, les règles dans `outils/meshy/REGLES.md`.

**Bon à savoir :**
- Le **sapin et le marché de Noël** viennent d'une séance du 26/11 (commit `6366e33`). Ils s'allument tout seuls du 1er décembre au 6 janvier (bloc `NOEL` dans `town.js`). L'utilisateur a demandé d'où venait le sapin le 2/12 ; on ne lui a pas encore demandé s'il voulait le garder.
- **Renommer le dépôt en `chatterville`** et **acheter chatterville.com** : à faire par l'utilisateur, pas faits.

## 4. Comment reprendre (procédure de début et de fin de séance)

**Au début :**
1. Cloner `https://github.com/hbasch/petite-ville` (branche `main`).
2. Lire `CLAUDE.md`, `FICHE-REPRISE.md`, `CHANTIERS.md`, `BRIEF-SUITE.md` (et `HISTOIRE-DOC.md` pour l'histoire).
3. Si le PC est relié, comparer avec `Documents\Chatterville - reprise\FICHE-REPRISE.md` et signaler tout écart.
4. Si un fichier cité est introuvable, le dire tout de suite, sans décider à la place de l'utilisateur.
5. Résumer en 3 à 5 lignes : le chantier, son objectif, sa vérification, la première action. Puis commencer.

**Pendant :**
- Un seul chantier par conversation. Les autres idées vont dans `CHANTIERS.md`.
- **Valider l'angle avant toute dépense** : crédits ElevenLabs ou Meshy, longues générations, gros changement difficile à défaire. Une seule prise.
- Vérifier par le code et par des rendus sans écran (`outils/tests`), avec peu de captures. Répondre en français.
- Pousser souvent, par petites étapes : l'utilisateur teste en ligne, souvent sur iPhone. Changer les `?v=` des fichiers modifiés dans `index.html` pour casser le cache.
- Ne rien publier sur les réseaux sociaux sans son accord.

**À la fin :**
1. Mettre à jour `FICHE-REPRISE.md` (date, état, à valider, prochaines étapes, leçons) et la ligne du chantier dans `CHANTIERS.md`.
2. Pousser sur GitHub.
3. Copier `FICHE-REPRISE.md` dans `Documents\Chatterville - reprise\` si le PC est relié.
4. Dire en une phrase ce qui reste à valider et quel chantier ouvrir la prochaine fois.

## 5. Les tests sans écran (indispensables)

- Mode d'emploi : `outils/tests/harnais/LISEZMOI.md`.
- Mise en place : copier `outils/tests/harnais/dlg.py` dans `/tmp/t2/dlg.py` (les tests le lisent là). Il faut Chrome (`/usr/bin/google-chrome`, en swiftshader) et Playwright pour Python. three.js 0.128 se télécharge depuis le CDN.
- Les quatre tests à faire passer avant de pousser : `chapitre1.py`, `chapitre2.py`, `interface.py`, `a_cote.py` (de 3 à 8 minutes chacun, le jeu tourne à environ 5 images par seconde sans écran).
- Une légende ajoutée à l'histoire demande un `cap()` de plus dans les tests concernés.
- Les autres outils :
  - `outils/tests/harnais/photo-maya.py` refait l'image `assets/photo-maya.jpg` ;
  - `outils/meshy/outils/` contient l'analyse et l'optimisation des `.glb` (`npm install` d'abord).

## 6. Ce que contenait le tableau blanc (résumé au 2/12)

- **À faire** :
  - fabriquer le chapitre 3 « Le faux de Crane » (script validé dans le Doc), puis la maison d'Arthur en 3D ;
  - intérieurs de la boutique de souvenirs (avec caisse) et de la poste ;
  - voix en dernier, avec le cri « Oh no!! » et la fuite du voleur ;
  - international : traduire dialogues et histoire, puis un jeu espagnol (Mexico) et un jeu français ;
  - place plus petite : choisir la piste.
- **En cours / à essayer** : la rangée du haut de l'écran, le sac 🎒, la musique, le chat ; Rosa (jambes, gestes, lumière du soir) ; le micro ElevenLabs sur iPhone et Brave.
- **À valider** :
  - le brief 1 et le brief 2 (1/12) ;
  - plus anciens : la caméra fixe, les discussions immobiles, la nouvelle place, le test de niveau, la révision du jour.
- **Tableau de bord** :
  - Meshy déjà faits : Rosa, Tom, le joueur, Maya, Okafor, Leo, le chat, la cabine, le vélo, le train, la porte de la mairie ; les passants sont Maya recolorée ;
  - prompts en attente : Pemberton, Jones, Brodie, Fiona, Mrs MacLeod, Mr Fraser, Ewan ; fontaine, buisson, caisse et 7 objets ;
  - micro ElevenLabs en ligne (réponse en 1 s) ; 13 bruitages ; 758 répliques de voix en attente ;
  - police d'écriture à choisir (`?police=conte` / `main` / `edito`).
- **Décisions** : les mêmes que la section « Décisions en vigueur » de la fiche. On y ajoute :
  - on entre dans la cabine pour téléphoner ;
  - Pemberton reste devant le café ;
  - un homme (Crane, pas nommé) posait des questions sur la maison avant ton arrivée ;
  - Biscuit est perdu au chapitre 2 et retrouvé plus tard.

## 7. Liens qui ne marcheront que sur l'ancien compte

- Tableau blanc : https://claude.ai/artifact/9FS4Z8vL2jR8aTfANnF1iB
- Doc histoire : https://claude.ai/artifact/TwXzEiacf8UC5SQWs4ogH6 (copié dans `HISTOIRE-DOC.md`)
- Flows ElevenLabs cités dans la fiche (bruitages) : ils sont dans le compte ElevenLabs de l'utilisateur, donc toujours accessibles par lui.
