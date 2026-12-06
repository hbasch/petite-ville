# Chatterville : les deux histoires (Édimbourg et Wrocław)

*Résumé du 6 décembre 2026, pour reprendre le projet avec une autre IA. Dépôt : https://github.com/hbasch/petite-ville (branche `main`). Les fichiers de référence restent `HISTOIRE-DOC.md` (Édimbourg), `HISTOIRE-POLONAIS.md` et `HISTOIRE-POLONAIS-JOUR2.md` (Wrocław), `FICHE-REPRISE.md` (état et décisions), `CHANTIERS.md`.*

## Le cadre commun

- **Le jeu** : on apprend une langue en vivant dans une petite ville 3D (style pâte à modeler, caméra façon Animal Crossing), en parlant aux habitants. Navigateur, pensé pour le téléphone (iPhone Safari).
- **Une ville par langue apprise** : Édimbourg pour l'anglais, Wrocław pour le polonais.
- **Les mêmes personnages dans les deux villes** (mêmes modèles 3D Meshy) : Maya, Tom, Rosa, Leo, Mr Okafor, Mr Pemberton, Sam, Fiona, Mrs Brodie. Seuls la ville, les commerces, la monnaie (£ / zł) et leur rôle dans l'histoire changent.
- **Le joueur** : un jeune Français qui arrive seul, sans parler la langue.
- **Les deux histoires ne se ressemblent pas exprès.** Édimbourg est une intrigue longue (héritage, faux document, enquête), pour un public qui a déjà des bases ou qui veut une vraie histoire. Wrocław est volontairement simple, pour de vrais débutants dans une langue peu familière : pas de méchant, pas de paperasse.
- **Deux versions du code coexistent** :
  - le **jeu principal** (racine du dépôt : `town.js`, `story.js`, `jour1-pl.js`…) : c'est lui qui contient les histoires décrites ici ;
  - un **prototype « v2 »** (dossier `v2/`), commencé le 5/12 par une autre session pour la fluidité sur mobile : il n'a qu'une version raccourcie de chaque début d'histoire (voir la fin de ce fichier).
- **Décision de l'utilisateur (6/12) : on continue sur le code v2, mais avec les histoires du jeu principal décrites ici.** Les versions raccourcies de v2 sont à remplacer par ces histoires (Édimbourg chapitres 1 et 2, puis la suite ; Wrocław jours 1 et 2, puis la suite). Les voix polonaises déjà enregistrées (`audio/pl/`, index `audio/pl/index.json`, clés `qui|texte`) sont à réutiliser telles quelles.

---

## 1. Édimbourg (anglais) : « La maison d'Arthur »

### La prémisse

Tu es le petit-enfant français d'**Arthur**, un Écossais qui a vécu 50 ans à Édimbourg et qui vient de mourir. Il te lègue sa maison sur la colline. Ta grand-mère, française, vivante, à Lyon avec ta mère, a connu Arthur à Édimbourg dans les années 70, puis est rentrée en France avec le bébé (ta mère) : c'est pour ça que tu connais à peine Arthur et que tu ne parles pas anglais.

Référence de ton : **Kingdom Come: Deliverance** (on part de rien, on survit, on se fait accepter, on enquête, chaque action a un sens dans l'histoire). Chaleureux malgré le deuil : souvenirs drôles d'Arthur, pas de date limite, on ne peut pas échouer.

### Le fil rouge

- **Mr Crane**, promoteur immobilier pompeux et un peu ridicule (son chien porte un manteau écossais), veut raser la maison et le jardin pour construire des immeubles. Arthur a toujours refusé.
- À ton arrivée, **Finn**, l'apprenti de Crane (en **ciré jaune**), vole ta valise : clés, lettre du notaire, papiers, portefeuille, téléphone. Crane lui a fait croire que la valise lui appartenait. Finn n'est pas méchant, on pourra le convaincre de témoigner.
- Crane sort une **« promesse de vente » soi-disant signée par Arthur** : c'est un faux. Tout le jeu consiste à le prouver.
- **La cassette d'Arthur** : écoutée dans le bus à l'arrivée sans rien comprendre ; à la fin de chaque chapitre, on la réécoute et on comprend quelques mots de plus ; à la toute fin, on comprend tout. C'est la scène qui résume le jeu.
- Arthur animait le **Chatter Club**, des cours du soir gratuits pour les nouveaux arrivants : Rosa, Maya et Sam sont arrivés comme toi, sans parler anglais.
- La maison devient ta **collection** (façon musée d'Animal Crossing) : chaque quête laisse un souvenir sur une étagère ; le toucher fait réentendre la phrase anglaise liée.
- Le **niveau de langue est un réglage**, pas une étape : la même histoire pour tous, seules les phrases changent. Les pensées du héros et son carnet sont en français ; les scènes clés se jouent en images.

### Chapitre par chapitre

**Chapitre 1 · Sans rien** (fait, dans le jeu)
- Le vol de la valise sur la place, en images, sans paroles.
- Mr Pemberton, le notaire, ne peut rien remettre sans papiers et n'a pas de double des clés.
- Tom loge le joueur dans le grenier de la boulangerie contre du travail : servir au comptoir, compter, rendre la monnaie.
- Les démarches : la police (épeler son nom, décrire la valise ; le policier présente Maya, qui a pris une photo), la pharmacie de Mr Okafor, la cabine rouge pour appeler maman en PCV.
- Une première petite enquête : « Qui savait que j'arrivais ? » (Pemberton a bavardé au café).
- Fin : le ciré jaune aperçu, la cassette réécoutée le soir (« house », « bakery », « thank you »).

**Chapitre 2 · Le double des clés** (fait le 1/12, à valider dans le jeu)
- La nuit entre les chapitres, réveil devant la boulangerie.
- Une matinée chez Tom avec de nouveaux clients (Mr Fraser, Mrs MacLeod ; Ewan pour s'entraîner).
- Mrs MacLeod a perdu son chien Biscuit : on colle trois affiches « Lost dog ».
- Mrs Brodie explique la poste.
- La chasse au double des clés : Tom, puis Rosa, puis Leo, qui l'avait. Leo a perdu ses lunettes sous le banc (running gag).
- Fin : on entre dans la maison, Marmalade le chat d'Arthur, la cassette (« my dear… the garden… yellow roses »), et une lettre de Crane.

**À côté de l'histoire** (fait le 29/11)
- La carte postale pour maman : la photo, le timbre à la poste, l'écrire en anglais, la poster dans la boîte rouge. Le lendemain, épeler son nom au guichet pour retirer sa réponse et un billet de 5 £.
- La boutique de souvenirs : demander un prix, « I'll take it », « It's too expensive ».
- Les pièces par terre et le salaire chez Tom.
- On peut adopter un des chats de la place.

**Chapitre 3 · Le faux de Crane** (script validé le 29/11, pas encore dans le jeu)
- Crane vient à la maison avec son chien et montre la promesse, datée du **vendredi 14 mars, 15 h**.
- Rosa ouvre son carnet de commandes : chaque vendredi, « yellow roses, Arthur », sauf le 14 mars, le seul vendredi manqué en vingt ans.
- Mr Okafor se souvient : cette semaine-là, Arthur était à l'hôpital, il lui portait ses médicaments.
- Pemberton : « A doubt is not a proof. » Il faut un document.
- Langue : jours, mois, dates, heures, « Where was he on Friday? », calendriers, horaires d'ouverture.
- Cassette : « hospital »… « the box »…

**Chapitre 4 · Les papiers** (brouillon)
- Le passeport était dans la valise : sans pièce d'identité, impossible d'obtenir le dossier de l'hôpital ou de retirer le colis de maman.
- Au consulat : la cabine photo (« Look at the camera. Don't smile. »), le formulaire (date de naissance, nationalité, nouvelle adresse), épeler, signer.
- Le colis arrive : des vêtements, donc une armoire dans la maison.

**Chapitre 5 · Le jardin d'Arthur** (brouillon ; peut passer avant le 4)
- Sam vend des graines au marché. On plante, et les légumes poussent en temps réel.
- Tom, Rosa et Leo, anciens élèves du Chatter Club, détiennent chacun un morceau du plan du jardin.
- Sous le rosier jaune, une boîte : les lettres d'Arthur à ta grand-mère et son journal : « 14 March: still in hospital. Crane sent grapes. Ha! ». **C'est la preuve.**

**Chapitre 6 · Le restaurant** (brouillon)
- Le pub de la place, The Thistle Inn, rouvre en restaurant avec la cheffe Isla, qui achète tes légumes (« Alex's carrot soup » sur la carte).
- Langue : lire un menu, une allergie, « Could I have the bill, please? », le pourboire.
- Finn y fait la plonge ; au dîner, il avoue que Crane lui a menti et accepte de témoigner.

**Chapitre 7 · La réunion à la mairie** (brouillon)
- On présente les trois preuves devant tout le monde : le carnet de Rosa, le journal d'Arthur, le témoignage de Finn. Il faut parler en public, contredire poliment, convaincre.
- Crane se rachète en finançant le club de jardinage. Pemberton remet le titre de propriété.
- Fête dans la maison, avec ta grand-mère. On comprend enfin toute la cassette d'Arthur.

**Plus tard** (idées) : le train pour la mer, le médecin, la visite de maman, le festival d'Édimbourg.

---

## 2. Wrocław (polonais) : « La valise perdue »

### La prémisse et la méthode

- **Prémisse volontairement simple** (décidée le 4/12, après qu'une première version calquée sur Édimbourg a été jugée trop compliquée) : en arrivant à Wrocław, tu descends du train, et **ta valise reste à bord**. Pas de voleur, pas de notaire, pas de papiers.
- **Méthode TPR / ALG** : comprendre et agir avant de parler. Les habitants parlent, montrent, font des gestes ; le joueur répond **en touchant** un geste, un objet ou une image, ou en suivant quelqu'un. Le polonais écrit est caché par défaut (bouton pour l'afficher). Chaque soir, l'écran **« Your first words » / « Your new words »** montre pour la première fois, écrits, les mots entendus dans la journée.
- **Interface en anglais** dans la version polonaise (décision du 4/12), traductions affichables en anglais ou en français.
- **Exigence narrative** (retour de l'utilisateur, référence Kingdom Come) : chaque action doit faire avancer l'histoire. C'est pour ça que la chasse aux 3 krasnale (les nains de bronze de Wrocław) a été **retirée du jour 1** : elle ne racontait rien. Les krasnale restent une collection libre dans la ville.
- **La ville** a son identité depuis le 4/12 : façades colorées du Rynek, place pavée de granit, fontaine avec un grand krasnal de bronze, ratusz gothique avec horloge astronomique, lanternes à gaz, bar mleczny (cantine populaire).

### Jour 1 · « Zgubiona walizka » (la valise perdue) : fait, avec les voix

- **La gare** : le train repart avec ta valise. Maya arrive : « Cześć! Jestem Maya. Walizka? Twoja walizka? » ; « Walizka jest w pociągu. Pociąg wróci jutro. Nie martw się! » (la valise est dans le train, il reviendra demain). « Chodź! » : on la suit jusqu'au Rynek.
- **Le Rynek** : Maya demande « Chcesz jeść? Chodź! » (tu veux manger ?) et t'emmène à la boulangerie.
- **Chez Tom** : il te fait choisir entre rogalik (croissant), chleb (pain) et gâteau, en reprenant gentiment les erreurs (« Nie, nie. Rogalik! »).
  - Premier mot à dire : « Dziękuję! » (au micro, ou en touchant).
  - Puis c'est toi qui lui tends le pain.
  - Il comprend que tu n'as pas de lit et t'en propose un : « Tu jest łóżko. Dobranoc! ».
- **La nuit**, puis l'écran **« Your first words »** : cześć, dzień dobry, tak, nie, chodź, walizka, pociąg, rogalik, chleb, proszę, dziękuję, dobranoc.

### Jour 2 · « Czerwona walizka » (la valise rouge) : fait, avec les voix

Il commence au réveil, juste après le jour 1. Rappel au début : ta valise est **grande et rouge**.

- **Le matin chez Tom** : « Dzień dobry! Kawa? Rogalik? » ; « Pociąg! Pociąg jest tu. Szybko! ». Maya vient te chercher : « Chodź, szybko! ».
- **La gare** : le train revient, mais pas la valise. Mr Okafor, ici contrôleur du train : « Walizka? Nie ma. » Il regarde ton billet : « Walizka jest w ratuszu. Tam! » (aux objets trouvés du ratusz).
- **Le guichet devant le ratusz** (Rosa) : quatre valises.
  - « Duża? Mała? » (grande, petite) puis « Czerwona? Niebieska? » (rouge, bleue) : il reste **deux grandes valises rouges**.
  - Rosa lit ton numéro de billet à voix haute : « Trzy, jeden, dwa ». Il faut choisir l'étiquette **3 · 1 · 2** à l'oreille (l'autre est 2 · 1 · 3).
  - Les mauvais choix sont repris gentiment : « Mała? Nie ma. » ; « Nie, nie. Trzy, jeden, dwa! ».
- **La carte postale** : dans ta valise, une vieille carte du Rynek et la photo d'une vieille dame. Écrit à la main : « Kochanie, czekam na ciebie. Babcia » et une adresse, « ul. Kuźnicza 7 ». Maya : « Babcia? Babcia jest tu, we Wrocławiu? » ; « Jutro, chodź! ».
- **Le soir au bar mleczny** : pierogi avec Maya et Tom, « Smacznego! ».
- **« Your new words »** : kawa, szybko, nie ma, tam, gdzie, duża, mała, czerwona, niebieska, bilet, jeden-dwa-trzy, smacznego.
- Message de fin : « Demain, l'adresse de ta grand-mère… (le jour 3 arrive bientôt) ».

### Le fil rouge de Wrocław (ouvert, pas encore écrit)

**La grand-mère (Babcia)** et son adresse, ul. Kuźnicza 7 : c'est la vraie raison du voyage et l'enjeu des jours suivants. Rien n'est décidé au-delà : qui elle est, si elle vit encore, ce qu'on trouve à l'adresse. **Le jour 3 est à écrire**, et à faire valider avant toute voix.

### Voix (ElevenLabs, une prise par personnage)

- Maya = Olenka, Tom = Maciek (jours 1 et 2), Mr Okafor = Kris, Rosa = Kinga (jour 2).
- La promenade libre en dehors des deux jours reste **sans voix** : c'est un choix de l'utilisateur.
- Le polonais n'a **pas été relu par un natif**.

### Petites incohérences connues

- Mr Okafor est contrôleur de train au jour 2, mais pharmacien dans la promenade libre.
- La valise que le joueur porte en 3D est petite, alors que l'histoire dit « grande ».
- Les quatre valises du guichet ne sont montrées qu'en émojis, pas en 3D.

---

## 3. Les règles à respecter pour continuer les histoires

1. **Valider avant de dépenser** : écrire les répliques, les faire valider par l'utilisateur, et **seulement ensuite** générer les voix (une seule prise). Toute réplique changée après coup est à refaire, donc payante.
2. **Wrocław reste simple** : phrases courtes, beaucoup de répétitions, réponses par gestes et objets, environ 25 répliques et une douzaine de mots nouveaux par jour, chaque mot entendu au moins trois fois.
3. **Chaque action doit raconter quelque chose** (pas de corvée de collection sur le chemin de l'histoire).
4. **Ne pas réécrire une réplique polonaise déjà enregistrée** sans prévoir de la réenregistrer.
5. Mettre à jour `FICHE-REPRISE.md` et `CHANTIERS.md` à chaque décision.

## 4. Le prototype v2 (dossier `v2/`) : versions raccourcies

Le prototype v2, fait le 5/12 pour un jeu plus fluide sur mobile, n'a **pas** les histoires ci-dessus. Il a seulement :
- **Édimbourg, « Chap. 1 · La valise d'Arthur »** : quatre étapes (Tom à la boulangerie, Leo à la fontaine, Maya au café avec sa photo, Sam devant la maison d'Arthur), puis la cassette (« my dear… the bakery… the keys… ») ;
- **Wrocław, « Jour 1 · Walizka na Rynku »** : quatre étapes (Tomek à la piekarnia, Róża à la kwiaciarnia, Leon à la fontaine, Maja au café, où l'on retrouve sa valise rouge) ;
- des mini-jeux de service en boulangerie et au café, dans les deux langues.

Ces versions v2 **contredisent** les histoires principales : à Wrocław, la valise y est retrouvée chez Maya dès le jour 1. **Décision du 6/12 : on garde le code v2 et on y porte les histoires du jeu principal** (sections 1 et 2 de ce fichier) à la place de ces versions raccourcies. Les mini-jeux de service de v2 peuvent rester, en lien avec l'histoire (par exemple le travail chez Tom au chapitre 1 d'Édimbourg).
