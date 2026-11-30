# Brief pour la prochaine conversation (rédigé le 30/11 à 21 h 15)

À lire **avec** `FICHE-REPRISE.md` (l'historique), `CHANTIERS.md` et le tableau blanc « Carte de Chatterville » (https://claude.ai/artifact/9FS4Z8vL2jR8aTfANnF1iB).
Pour démarrer : `/chatterville-reprise`, ou coller : « Reprends Chatterville : lis FICHE-REPRISE.md, BRIEF-SUITE.md et CHANTIERS.md, puis attaque le chantier 1 du brief. »

## Où on en est

- **En ligne** : https://hbasch.github.io/petite-ville/ (dépôt hbasch/petite-ville, dernière version : « Vélo Meshy de retour », 30/11 21 h 10). Tests sans écran verts : `outils/tests/interface.py`, `chapitre1.py`, `chapitre2.py`, `a_cote.py` (lancer depuis `/tmp/t2` ; sur une nouvelle machine, réinstaller le harnais : `outils/tests/harnais/LISEZMOI.md`).
- **Modèles Meshy dans le jeu** : Tom, Rosa, le joueur, Maya, Mr Okafor, Leo, le chat, la cabine, le vélo, le train, la porte de la mairie. Les passants reprennent Maya recolorée (`GLB_VARS` / `recolorMap`).
- **Faits ce jour (30/11)** : fontaine théière soignée, ligue de la semaine, carte peinte avec les personnages par-dessus, place en ligne d'essai (testée à 2 onglets), étal de la boutique de souvenirs (objets à toucher), place dégagée, Réglages dans le menu du bas, fondu crème place ↔ boulangerie, fin d'histoire, musique allégée, version polonaise retirée, bouton retour du navigateur.
- **En attente de l'utilisateur** : choisir la police (`?police=conte` / `main` / `edito`, `?police=base` pour revenir ; Claude conseille « conte ») ; tester le jeu à 2 entre PC et iPhone (déplacements pas encore vérifiés) ; les voix ElevenLabs (après validation des textes, voir plus bas).

## Les retours du 30/11 au soir, à traiter (par chantier, un par conversation)

### Chantier 1 : chapitre 1 au propre (bugs et textes) — **fait le 1er/12, à valider** (voir la fiche)

**Bugs**
1. **Cabine téléphonique** : l'étiquette de mission n'est pas orange, on voit juste « 👆 phone box ». La remplacer par une **grande affiche simple et orange** au-dessus de la cabine, toujours visible pendant l'étape `phone`, qui ne dépende pas de l'étiquette de proximité (`updWordTag`, `questIds`, `TAG_KEEP` dans town.js). Et **le personnage entre dans la cabine pour téléphoner** : il marche jusqu'à la porte, la porte s'ouvre, il se place dedans, combiné à l'oreille, puis ressort.
2. **Mr Pemberton** :
   - le toucher ouvre le menu du chat (Caresser / Nourrir / Adopter), car un chat est près de lui ; éloigner les chats des personnages de l'histoire, et donner la priorité au personnage quand on touche ;
   - il **disparaît aussitôt** après lui avoir parlé (fin du chapitre 1) et **au début du chapitre 2** : il doit partir en marchant, ou rester ;
   - texte : il doit dire **« in front of the café »** (vérifier la réplique dans story-data.js).
3. **La photo de Maya** montre un mur et un cadre vide au lieu de Mr Pemberton avec l'homme en ciré jaune, et met longtemps à s'afficher. Faire une vraie image (scène posée et rendue une fois, ou image fixe préparée) qui s'affiche tout de suite (`A().photoCard(S1().photo)` dans story.js, `flag('photo')`).
4. **Voix coupées** :
   - la fin de « Here is five pounds for you » ne s'entend pas ;
   - si on clique vite, les personnages ne disent pas leur texte (ex. : le policier qui parle de Maya). Ne plus couper la voix au clic : finir la phrase ou la mettre en file. À revoir avec `say()` / `shush()` dans app.js.
5. **Le béret** : Fiona dit « It looks lovely on you! » avant que le béret soit sur la tête. Mettre le béret d'abord (`applyLook`), puis la réplique (`SD().thanks.wear`, `buy()` dans story.js).
6. **Phrase coupée** : « Here comes a customer » / « Here is a customer! » → **« Let's wait for a customer. »** (story-data.js, dialogues `shop` et `rework`).
7. **Écran de chargement de la boulangerie** : à la première entrée, le fondu crème reste blanc pendant la construction (capture de l'utilisateur). Ajouter « La boulangerie ouvre ses portes… » avec une petite animation, ou construire la boulangerie en douce pendant qu'on est sur la place (`enterBakeryNow`, `veil` dans app.js ; scene.js).
8. **Mode photo** : une **croix plus grosse** (avec « Retour ») pour revenir au menu d'avant.
9. **Carte postale du chapitre 1** : l'utilisateur n'a pas vu l'écran où l'on choisit les mots de la carte (`cardStep`, `postOffice`, `writeCard` dans story.js). Il faut d'abord une photo : rendre ça clair, et remettre le choix des mots.

**Textes et histoire du chapitre 1**
- À chaque fois qu'on dit **Arthur**, ajouter **« ton grand-père »** (beaucoup de personnages à retenir).
- **Tom** : « But you work here now » est trop brutal. Tom doit plutôt **parler de son amitié avec ton grand-père Arthur** (souvenirs, ce qu'Arthur faisait à la boulangerie) : plus intéressant, et ça installe le mystère.
- **La brosse à dents** : pourquoi l'acheter ? Soit la justifier (tout est resté dans la valise volée : Mr Okafor le dit), soit la remplacer par un achat utile à l'intrigue.
- **La fin du chapitre 1** passe vite au niveau de l'explication (« pas si mal ») : un peu plus de temps pour comprendre.
- **Rendre le scénario plus mystérieux**, plutôt qu'aller d'un endroit à l'autre : indices, objets d'Arthur, questions sans réponse, petits secrets des habitants.

### Chantier 2 : passage au chapitre 2, et chapitre 2 renouvelé — **fait le 1er/12, à valider** (voir la fiche)
- **Transition** : fondu, la nuit passe, c'est le matin, on se réveille devant la maison où on a dormi (la chambre au-dessus de la boulangerie).
- **Mêmes clients, mêmes demandes qu'au chapitre 1** : écrire de nouveaux clients et de nouvelles commandes, avec des modèles Meshy.
- **Mrs Brodie (la poste)** : expliquer pourquoi envoyer une carte : « La poste sert à envoyer tes photos en carte postale, et tu peux écrire une nouvelle carte postale. »
- **Le chien** : plutôt « une dame a perdu son chien ». On l'aide à coller des affiches « Lost dog », et ça mène à d'autres aventures dans la suite de l'histoire.
- **Teaser du chapitre 3** en fin de chapitre 2. Le script du chapitre 3 est validé (dans le Doc, chapitres 3 à 7) mais **pas encore fabriqué**.
- Toute nouvelle réplique en anglais : à faire valider avant d'enregistrer les voix (règle : pas de dépense ElevenLabs avant validation).

### Chantier 3 : tous les personnages en Meshy
- **Restent en code** : Mr Pemberton, PC Jones, Mrs Brodie, Fiona, Sam, le voleur, Rosie (café), les clients Jack et Mrs Patel, et les nouveaux clients du chapitre 2.
- **Prompts prêts** dans `outils/meshy/PROMPTS-PERSONNAGES.md` (Pemberton, Jones, Sam, voleur, Brodie, Fiona) ; à écrire : Rosie, les clients.
- **L'utilisateur a peu de crédits Meshy** : lui dire lesquels générer en priorité, et réutiliser un modèle recoloré quand c'est possible (tenues unies, `recolorMap`).
- **Pour en ajouter un** : optimiser (`outils/meshy/outils/optimise-batiment.mjs entrée sortie 1 1024 82`), mesurer le profil (nez, menton, épaules), ajouter dans `GLB_CHARS` (town.js).

### Plus tard
- Fontaine, buisson, caisse, arbre, banc, réverbère, étal, jardinière, boîte aux lettres, four en Meshy (prompts dans `outils/meshy/PROMPTS-OBJETS.md`).
- Regrouper le décor fixe quand il sera figé (performance) ; minifier le code ; modèles des habitants chargés quand on s'approche ; ambiances en mono.
- Domaine chatterville.com, renommage du dépôt GitHub (à faire par l'utilisateur).

## Leçons techniques du 30/11 (pour ne pas retomber dedans)
- **`bigBake` (town.js) emporte les morceaux visibles du décor** dans un grand groupe, même si leur groupe parent est caché. Pour remplacer un objet en code par un modèle : cacher **chaque morceau** (`m.visible = false`) avant le regroupement. `glbProp` le fait tout seul, mais **il faut l'appeler après avoir construit l'objet en code** (bug du vélo resté en code).
- **Les modèles se chargent un par un** (`qLoad` dans town.js, `PVGlbQ` pour la boulangerie) : passer par là pour tout nouveau modèle.
- **Habitants cachés** : leur obstacle ne compte plus (`c.o` dans `colliders`). Un habitant qu'on fait venir pour l'histoire et qui doit rester : `approach(id, cb, true)`.
- **Aides de débogage** (`?debug`) : `PVDBG.cols()` (obstacles), `doorGlb()`, `meInst()`, `trainG()`, `cat(i)`, `net()`, `bpos()`, `go()`, `s2w()`, `W2S()`.
- **Vérifier par des rendus sans écran** et des scripts (peu de captures demandées à l'utilisateur), pousser souvent, mettre à jour la fiche, `CHANTIERS.md` et le tableau blanc à la fin de chaque séance.
