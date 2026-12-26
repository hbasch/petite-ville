# Chatterville : document maître (PRD)

> **Lecture obligatoire** avant de toucher au dépôt, avec `CLAUDE.md`, `FICHE-REPRISE.md` et `CHANTIERS.md`.
> Nouveau départ validé par l'utilisateur le 22 décembre 2026. Une décision datée et plus récente dans `FICHE-REPRISE.md` l'emporte, et on corrige ce fichier dans la même séance.
> Le jeu actuellement en ligne et sa technique sont décrits dans `docs/PRD-ancien-jeu.md`.
> Version complète, avec coûts et sources : https://claude.ai/artifact/XH6iqQaBSJ11i4CmL7u7GF (privée).

## Vision et promesse

**Tu arrives sans rien dans une ville dont tu ne parles pas la langue. À la fin, tu y as un travail, des voisins, une maison, et tu sais leur parler.**

**Pour qui.** D’abord les adultes débutants qui comprennent l’anglais et veulent apprendre l’espagnol ou le français. Ensuite les francophones et les hispanophones qui veulent apprendre l’anglais. Beaucoup ont déjà essayé Duolingo et s’en sont lassés.

**Face à Duolingo.** Le concurrent est énorme et gratuit : 64,9 millions de joueurs par jour et 13,1 millions d’abonnés au [troisième trimestre 2026](https://www.sec.gov/Archives/edgar/data/1562088/000162828026069474/q3fy26duolingo9-30x26share.htm). Il propose déjà la conversation avec une IA. Chatterville ne gagnera donc ni sur le nombre d’exercices ni sur l’IA. Il gagne sur ce qu’une application d’exercices n’a pas : un lieu où l’on a envie de revenir, des gens que l’on connaît et une raison de parler.

**Face au jeu le plus proche.** [Noun Town](https://store.steampowered.com/app/2313720/Noun_Town_Language_Learning/) coûte 19,99 $ en achat unique, enseigne 12 langues et affiche 83 % d’avis positifs sur 742. Il prouve que des joueurs paient pour apprendre dans un monde en 3D. Il repose surtout sur le vocabulaire et des mini-jeux. Notre différence sera l’histoire et une vraie ville par langue.

**La limite à assumer.** Cambridge compte [90 à 100 heures guidées](https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours) pour atteindre le niveau A1. Trois chapitres et la vie quotidienne en offriront 12 à 15. On ne promet donc pas un niveau. On promet que le joueur saura tenir les conversations de tous les jours vécues dans le jeu.

## Langue apprise et langue d’aide

L’accueil pose deux questions, dans cet ordre. Les réponses se changent à tout moment dans les réglages.

1. **« Je parle quelle langue ? »** Anglais, français, espagnol, ou turc (pour apprendre le français seulement, ajouté le 24 décembre). L’espagnol n’est pas proposé pour apprendre le turc, faute de traduction. C’est la langue d’aide : traductions, menus et objectifs. Celle du navigateur est déjà sélectionnée.
2. **« Je veux apprendre quelle langue ? »** Espagnol, français ou anglais, sans celle que l’on parle déjà. Ce choix détermine la ville.

Les habitants parlent toujours la langue apprise. La langue d’aide est écrite, jamais parlée.

### Le problème de l’anglais, et trois solutions

Un joueur qui parle déjà anglais n’a rien à apprendre à Édimbourg. Cette ville a donc besoin d’un autre public.

| Solution | Avantage | Inconvénient |
| --- | --- | --- |
| **A. Aide en anglais, français et espagnol dès le lancement (retenue le 22 décembre)** | Édimbourg s’adresse aux francophones et aux hispanophones ; les deux autres villes s’adressent d’abord aux anglophones | Chaque réplique est traduite dans deux langues d’aide |
| B. Aide en anglais seulement | Le moins de travail | Édimbourg n’a presque plus de public |
| C. Vendre d’abord Mexico et Paris, Édimbourg plus tard | Tout l’effort va au public anglophone | On laisse de côté la ville la plus avancée |

### Ce que l’accueil propose avec la solution A

| Je parle | Villes proposées en premier | Aide affichée en |
| --- | --- | --- |
| Anglais | Coyoacán, puis Montmartre | Anglais |
| Français | Édimbourg, puis Coyoacán | Français |
| Espagnol | Édimbourg, puis Montmartre | Espagnol |
| Turc | Montmartre seulement | Turc |
| Autre | Les trois villes | Anglais |

### Pendant un dialogue

Le joueur règle l’aide sur trois positions : **toujours affichée**, **au toucher** (réglage de départ après le premier jour) ou **cachée**. Toucher un mot donne son sens et le fait réentendre.

**Règle d’écriture.** Chaque histoire est écrite directement dans la langue de sa ville, pour sonner juste. La traduction anglaise vient ensuite, et les autres langues d’aide partent de l’anglais.

## Boucle de jeu et apprentissage

Une journée de jeu dure 15 à 25 minutes et se termine toujours chez soi.

1. **Le matin, à la maison.** On arrose le potager, ce qui fait réviser les mots appris.
2. **Une mission.** Un habitant a besoin de quelque chose. On écoute, on se déplace, on parle.
3. **Un métier.** Servir, préparer, livrer. On gagne de l’argent en comprenant des demandes.
4. **Une dépense.** On achète un meuble ou des graines, en parlant au marchand.
5. **Le soir.** On pose son achat, on réécoute les mots du jour, on dort.

### Ce qu’on reprend de Kingdom Come: Deliverance 2

- **Partir de rien.** Ni lit, ni argent, ni mots.
- **Une réputation de voisinage.** Trois paliers : inconnu, connu, voisin. Saluer, rendre service et tenir parole ouvrent des portes, des prix et des confidences.
- **Un monde qui vit sans toi.** Les commerces ont des horaires et les habitants des habitudes.
- **La manière de parler compte.** Tutoyer un inconnu à Paris ou oublier « please » à Édimbourg change la réaction.
- **Plusieurs chemins.** Une mission se règle en payant, en rendant service ou en convainquant.

Il n’y a ni violence ni échec définitif. Une erreur fait réagir le personnage, puis on réessaie.

### Comment on apprend

- **Comprendre avant de parler.** On répond d’abord par un geste ou un objet, puis par une phrase, puis au micro.
- **On touche un mot, on a son sens** (fait le 25 décembre dans les trois villes : environ 3 000 mots, avec une règle en une ligne quand elle aide). Le sens montré est toujours celui du mot dans la phrase touchée, jamais une liste de dictionnaire : dans « you're on the till », « till » est la caisse.
- **On reconstruit la phrase.** Plusieurs fois par chapitre, le joueur remet lui-même dans l’ordre une phrase déjà vue, ou la dit au micro, au lieu de la lire (123 phrases sur les neuf chapitres). Se tromper ne coûte rien. Un réglage permet de s’en passer.
- **La traduction s’efface** quand tous les mots d’une réplique ont déjà été vus ; on la touche pour vérifier.
- **La fin d’un chapitre dit ce qu’on sait faire**, en quatre points, avant la liste des mots.
- **Chaque mot revient.** Il est entendu au moins trois fois dans son chapitre, réutilisé au suivant et révisé au potager.
- **Deux niveaux pour une même histoire.** « Je débute » utilise des phrases courtes, « Je me débrouille » des phrases naturelles. Dans un même chapitre, les répliques importantes ont deux versions ; les plus simples sont communes.
- **On suit toujours l’histoire.** Chaque chapitre s’ouvre sur « L’histoire jusqu’ici » en quelques phrases, et toucher l’objectif ouvre le journal : ce qui est fait, ce qui reste.
- **Un bilan utile.** Chaque chapitre se termine par une conversation sans aide. Le jeu affiche ce que le joueur sait maintenant faire, par exemple « commander à manger ».
- **Pas de punition.** Ni vies, ni série perdue, ni relance culpabilisante.

## Les trois villes et leurs neuf chapitres

Chaque ville raconte une histoire complète en trois chapitres : **survivre, se faire accepter, avoir sa place**. Un chapitre dure environ trois heures, avec 80 mots nouveaux et 200 à 250 répliques.

Les personnages actuels reviennent dans les trois villes avec un rôle adapté, comme aujourd’hui entre Édimbourg et Wrocław. Maya est le visage commun. Chaque ville ajoute trois ou quatre habitants à elle.

### Édimbourg · « La maison d’Arthur » · anglais

Ton grand-père écossais t’a légué sa maison, mais ta valise et tes papiers sont volés à l’arrivée. L’histoire prévue en sept chapitres est resserrée en trois.

| Chapitre | Ce qu’on vit | Ce qu’on sait dire à la fin | État |
| --- | --- | --- | --- |
| 1. Sans rien | Le vol, un lit chez Tom contre du travail au comptoir, la police, la pharmacie, l’appel à maman | Se présenter, épeler son nom, compter, acheter, décrire un objet | Jouable, avec voix |
| 2. Le double des clés | Le chien perdu, les affiches, la chasse aux clés, le voleur retrouvé, l’entrée dans la maison d’Arthur | Demander son chemin, rendre service, poser une question, parler de ses habitudes | Jouable dans `nouveau/` (24/12), une partie des voix |
| 3. La fête d’Arthur | Le promoteur Crane et son faux papier, la fête et ses souvenirs, le journal d’Arthur sous les roses, la cassette enfin comprise, Finn à la boulangerie | Dates et heures, inviter, raconter au passé, contredire poliment | Jouable dans `nouveau/` (24/12), sans voix |

La cassette d’Arthur, que Tom donne au joueur le premier soir, est incompréhensible au début et réécoutée à chaque chapitre. Tous les mots reconnus en route (« garden », « bakery », « in hospital », « the box under the roses »…) se retrouvent dans l’écoute complète de la fin. À la fin, le joueur comprend tout. C’est la meilleure preuve de progrès du jeu.

### Coyoacán, Mexico · « La fonda de tía Lupita » · espagnol

Tu viens aider ta tante, qui tient une petite cantine au marché. Elle se blesse le premier jour et te tend son tablier. On garde l’essai existant, dont les deux premiers jours sont écrits.

| Chapitre | Ce qu’on vit | Ce qu’on sait dire à la fin |
| --- | --- | --- |
| 1. La fonda | La première salsa, le marché avec Maya, le premier service seul | Saluer, commander, nombres, couleurs, tailles, remercier |
| 2. Les voisins du marché | Le fournisseur à payer, un client fâché à reconquérir, une recette à retrouver chez trois voisins | Négocier un prix, donner un ordre de cuisine, s’excuser, s’orienter |
| 3. L’ofrenda | Les souvenirs sur Carmen à recueillir chez les voisins, l’homme en jaune et sa bande de radio, la lettre perdue depuis cinquante ans, l’autel du Jour des morts, la chanson entière, le tablier pour de bon | Parler de sa famille, décrire quelqu’un, raconter au passé, rapporter ce que dit une lettre |

### Montmartre, Paris · « La loge » · français

Tu arrives de l’étranger avec les clés d’un appartement qui n’existe pas : l’annonce était fausse. Dans l’immeuble, la loge du gardien est vide. Les habitants t’y laissent dormir si tu tiens la semaine.

**Pourquoi Montmartre.** Le quartier a gardé des ruelles, des escaliers, des commerces, [une vigne](https://www.paris.fr/lieux/clos-montmartre-2697) et une [fête des vendanges](https://www.sortiraparis.com/en/what-to-visit-in-paris/walks/articles/54579-montmartre-harvest-festival-2026-in-paris-here-s-what-s-in-store-for-you). C’est un village reconnaissable au premier regard.

**Pourquoi une loge.** Un gardien parle à tout le monde, chaque jour, pour des choses concrètes. Chaque étage devient une histoire.

| Chapitre | Ce qu’on vit | Ce qu’on sait dire à la fin |
| --- | --- | --- |
| 1. Rien à louer | La fausse annonce, le premier café, la loge, les colis à distribuer au bon étage | Bonjour et politesse, étages et nombres, se présenter, acheter du pain |
| 2. Les gens de l’escalier | La fuite d’eau du troisième, le bruit du quatrième, les clés perdues, le marché | Expliquer un problème, « tu » ou « vous », prendre rendez-vous, calmer une dispute |
| 3. Les vendanges | L’homme en ciré jaune retrouvé et innocenté, la preuve contre Mme Delage, l’ascenseur promis et les voisins à convaincre, les vendanges, le dîner et le vote, un nouveau venu à accueillir | Inviter, donner son avis, convaincre, raconter ce qu’on a fait |

**Autres quartiers envisagés.** Belleville est plus populaire et plus mélangé, mais moins reconnaissable pour un étranger. Le canal Saint-Martin est très beau, mais a moins l’esprit village.

### Stockholm · « Vem tog bullen? » (Qui a pris la brioche ?) · suédois

Ville ajoutée le 24 décembre à la demande de l'utilisateur, **pour lui-même** : il ne connaît aucun mot de suédois et veut voir si le jeu suffit pour apprendre. Elle ne remplace rien dans le plan des trois villes et n'est pas dans l'offre de vente.

| Chapitre | Ce qu'on vit | Ce qu'on sait dire à la fin | État |
| --- | --- | --- | --- |
| 1. La brioche disparue | Un pari avec Maya : une journée entière en suédois. La fika chez Tom, le premier client, les bougies de Sam, la pâte avec Rosa, l'enquête chez Birgitta | Saluer, remercier, se présenter, commander, compter jusqu'à cinq, trois couleurs, le chemin, « où est… ? », « je ne comprends pas » | Jouable, voix des habitants |
| 2. Le paquet sans nom | Le matin de Noël, le dernier paquet de Birgitta n'a plus de nom : l'encre a coulé. On demande à toute la place « C'est pour toi ? ». Chacun dit non, chacun parle de trois heures, Misse vole le paquet, et Leo passe Noël tout seul. À trois heures, la table de six devient une table de sept, et le paquet a un destinataire : toi | Demander à qui est quelque chose et de la part de qui, compter jusqu'à dix, dire l'heure, dire où on habite, inviter quelqu'un, le froid et le chaud | Jouable le 25 décembre, à juger par l'utilisateur ; 28 phrases ont une voix |

**Ce qui change pour un débutant complet :** un seul niveau, des phrases de deux à cinq mots, chaque mot repris au moins trois fois, la prononciation écrite sous chaque phrase, un bouton pour réécouter lentement, et une dernière scène sans traduction pour mesurer ce qui est resté.

**Ce qui aide à retenir** (ajouté le 24 décembre au soir, quand l'utilisateur a demandé d'améliorer encore ; choix de Claude, à juger par lui) :

- **Le mot à mot.** On touche un mot suédois : son sens, sa prononciation, parfois une règle en une ligne. Les 138 mots des deux chapitres y sont.
- **La phrase à retrouver.** Dix-neuf fois dans le chapitre 1, dix fois dans le chapitre 2, le joueur reconstruit lui-même une phrase déjà vue, avec les mots mélangés ou au micro, au lieu de la lire. Se tromper ne coûte rien, et la réponse est toujours à portée.
- **La traduction qui s'efface.** Quand tous les mots d'une réplique ont déjà été vus, la traduction se cache ; on la touche pour vérifier.
- **Les sept bougies.** Une révision d'une à deux minutes, tirée du chandelier que les Suédois mettent à leur fenêtre en décembre : sept phrases, une bougie chacune. Une phrase sue revient de plus en plus tard. Un jour manqué n'enlève rien.

**Règle d'écriture des chapitres suivants :** l'histoire repart de la dernière scène du chapitre d'avant, et rappelle en une carte ce qui s'est passé. Une trentaine de mots nouveaux au plus, chacun repris au moins trois fois ; tout le reste vient des chapitres d'avant. Une seule phrase clé porte l'intrigue (« Är det till dig? » au chapitre 2). La dernière scène se joue sans aide.

Les trois premières aides servent aussi à Édimbourg, Coyoacán, Montmartre et Istanbul depuis le 25 décembre (choix de Claude après « Continue à améliorer globalement », à juger par l'utilisateur). Les sept bougies restent à Stockholm.

Un relecteur mexicain et un relecteur français vérifieront la langue et les détails culturels avant toute voix.

### Perugia · « La cioccolateria chiusa » · italien

Ville ajoutée le 25 décembre à la demande de l'utilisateur (« fais-moi une version italienne avec 3 chapitres et une ville genre Perugia, petite ville »). Quartier inventé, Borgo Sant'Angelo, inspiré de Pérouse : palais, marches en éventail, arc étrusque, tour de l'horloge, collines d'Ombrie. Aides en français, anglais et espagnol. Un seul niveau, débutant. La ville, l'histoire, le niveau et l'absence de voix sont des choix de Claude, à juger par lui.

| Chapitre | Ce qu'on vit | Ce qu'on sait dire à la fin | État |
| --- | --- | --- | --- |
| 1. La chocolaterie fermée | Une lettre sans nom promet un travail chez Rosa, mais la chocolaterie est fermée et Rosa n'a rien écrit. Papier bleu, trois acheteurs, trois écritures, et un cachet daté d'un dimanche, jour où la poste est fermée : c'est Brunella, la sœur de Rosa. Elles ne se parlent plus depuis dix ans | Se présenter, tu et vous, commander, un prix, qui, où, quoi, pourquoi | Jouable, sans voix |
| 2. Les deux sœurs | La recette du « Grifo » est déchirée en deux, chaque sœur accuse l'autre d'avoir pris la casserole de leur mère. On porte les messages. Le bruit des nuits de pluie, entendu au chapitre 1, mène à la tour : Leo avait emprunté la casserole pour une fuite, puis n'a plus osé le dire | Porter un message, raconter au passé, décrire un objet, suivre un chemin | Jouable, sans voix |
| 3. Le Griffon | Il manque « le secret ». Chacun se souvient d'un goût différent : la mère demandait « Come stai? » et faisait le chocolat pour la personne. Au dos des deux moitiés réunies : « Chiedi. E ascolta. » On ouvre le jour de la fête, et une dernière lettre dit « Resta » | Demander et dire comment on va, les goûts, servir des clients, les jours | Jouable, sans voix |

**Pas fait :** maison à meubler, voix, essai sur un vrai téléphone, micro avec une vraie voix italienne.

### Paraty · « A luz na ilha » · portugais du Brésil

Ville ajoutée le 25 décembre à la demande de l'utilisateur (« fais-le en brésilien portugais »). Un quai de petit port colonial inspiré de Paraty : maisons blanches aux cadres de couleur, gros pavés, église au bord de l'eau, barques, montagne de forêt, une île avec une petite lampe. Aides en français, anglais et espagnol. Un seul niveau, débutant. La ville, l'histoire, le niveau et l'absence de voix sont des choix de Claude, à juger par lui.

| Chapitre | Ce qu'on vit | Ce qu'on sait dire à la fin | État |
| --- | --- | --- | --- |
| 1. La lumière sur l'île | On arrive avec un billet de bateau pour neuf heures, mais le bateau de Seu Leo n'a plus d'hélice. Chaque nuit, trois éclairs sur l'île : pirate, lune, lucioles, enseigne ? Chacun a son explication, toutes fausses. Leo répond à une amie : trois veut dire « tout va bien », deux « à l'aide ». Cette nuit, il y en a deux | Se présenter, saluer, commander, un prix, l'heure, compter, où et qui | Jouable, sans voix |
| 2. La grande marée | Rosa avait caché l'hélice : son frère Leo voit mal et ne le dit pas. On trouve ses lunettes, on part à la pleine lune chercher Bia et 112 œufs de tortue que la mer allait prendre. On les met à l'abri derrière l'église ; ils écloront samedi, le soir de la fête | Parler du corps et des sentiments, demander de l'aide, raconter au passé, les jours | Jouable, sans voix |
| 3. La nuit sans lumière | Les petites tortues suivent la lumière : il faut éteindre tout le quai le soir de la fête. On demande à chacun « Pode apagar a luz, por favor? », l'hôtelier en dernier. La dernière lumière est la lanterne du joueur. Les 112 tortues rejoignent la mer, et le billet du premier jour sert enfin | Demander poliment, expliquer pourquoi, accepter et refuser, le futur proche | Jouable, sans voix |

**Mécanique nouvelle :** la ville peut s'éteindre lampe par lampe (`noir`), et une lampe au loin peut envoyer un signal (`signal`) que le joueur compte.

**Pas fait :** maison à meubler, voix, essai sur un vrai téléphone, micro avec une vraie voix brésilienne.

### Suzhou · 《你在哪里》 « Où es-tu ? » · chinois avec pinyin

Ville ajoutée le 25 décembre à la demande de l'utilisateur (« et le chinois avec une transcription lettres européennes »). Un quai de canal inspiré de Suzhou : maisons blanches aux tuiles noires, pont de pierre en demi-lune, barque, pagode sur la colline, saules et lanternes rouges. Mandarin, caractères simplifiés. Aides en français, anglais et espagnol. Un seul niveau, débutant. La ville, l'histoire, le niveau et l'absence de voix sont des choix de Claude, à juger par lui.

| Chapitre | Ce qu'on vit | Ce qu'on sait dire à la fin | État |
| --- | --- | --- | --- |
| 1. Les lanternes du canal | Chaque soir à huit heures, une vieille lanterne arrive par le canal, avec un seul caractère. Li nainai, qui tient la maison de thé, pâlit en la voyant. Au quatrième soir, elles se lisent ensemble : 你在哪里, « Où es-tu ? ». Xiao Long, neuf ans, les avait trouvées dans une boîte sous le pont et les envoyait à sa mère, partie travailler loin. Elles sont signées A Yue, l'amie perdue de Li nainai | Se présenter, commander des nouilles, un prix, compter, l'heure, lire quatre caractères | Jouable, sans voix |
| 2. La lettre jamais arrivée | Au fond de la boîte, une lettre fermée depuis cinquante-cinq ans : A Yue attendait son amie sur le pont. Lao Zhou, dix ans alors, l'avait oubliée. On retrouve A Yue : elle arrive samedi à trois heures. Mais Li nainai, fatiguée, prend ce jour-là le train de trois heures | Les jours, un rendez-vous, gauche et droite, téléphoner, d'où l'on vient et où l'on va | Jouable, sans voix |
| 3. Je suis ici | Toute la rue prépare en secret cent lanternes qui répondent 我在这里, « Je suis ici », et cent tangyuan pour retenir Li nainai. Elle disparaît, on la retrouve dans la barque, et les deux amies se revoient sur le quai à huit heures. La mère de Xiao Long revient aussi | Proposer, décrire quelqu'un par ses vêtements, « le meilleur » et « trop », dire où l'on est | Jouable, sans voix |

**Mécanique nouvelle :** la prononciation (pinyin, avec les tons) est écrite sous chaque phrase, sous chaque réponse et sur chaque mot à remettre en ordre, dans toutes les langues d'aide, et même dans les scènes sans traduction. Le micro compare les sons sans juger les tons.

**Pas fait :** maison à meubler, voix, essai sur un vrai téléphone, micro avec une vraie voix chinoise.

### Onomichi · « Le parapluie rouge » · japonais avec romaji

Ville ajoutée le 26 décembre à la demande de l'utilisateur (« ok japonais ca fera dix comme ça »). Un port de la mer intérieure inspiré d'Onomichi : passage à niveau et train jaune, torii, grand escalier vers le temple, maisons accrochées à la colline, cerisiers, bateaux et chats partout. Aides en français, anglais et espagnol. Un seul niveau, débutant. La ville, l'histoire et le niveau sont des choix de Claude, à juger par lui.

| Chapitre | Ce qu'on vit | Ce qu'on sait dire à la fin | État |
| --- | --- | --- | --- |
| 1. Le parapluie rouge | À la gare, un panier de parapluies à emprunter. On prend le plus vieux, et l'on cherche à qui il est : chacun dans la rue l'a emprunté un jour de pluie, et réparé, de plus en plus loin dans le passé. Sur l'étiquette déchirée, on lit son premier mot : はる. À l'auberge, le téléphone sonne chaque soir à neuf heures, et personne ne parle | Se présenter, commander, un prix, l'heure, « à qui est… ? », lire ses deux premiers hiragana | Jouable, sans voix |

Les chapitres 2 et 3 sont réservés aux acheteurs : ils ne sont ni dans ce dépôt ni racontés ici.

**Mécanique :** comme à Suzhou, la prononciation en lettres européennes (romaji) est toujours visible sous la phrase, les réponses, les mots à toucher. Peu de kanji, des espaces entre les groupes de mots. Le micro compare les sons, quelle que soit l'écriture choisie par la reconnaissance.

### Wrocław · « Czerwona walizka » (La valise rouge) · polonais

Ville revenue le 26 décembre à la demande de l'utilisateur (« remet aussi le polonais et l'italien dans le site »). Le polonais n'existait que dans l'ancien jeu. La place du marché (Rynek) au printemps, inspirée de vraies photos : maisons colorées à pignons, hôtel de ville de brique avec sa grande horloge, gare orange et son train, statue d'Aleksander Fredro, étals de fleurs, petits nains de bronze. Aides en français, anglais et espagnol. Un seul niveau, débutant. Le décor et la réécriture sont des choix de Claude, à juger par l'utilisateur.

| Chapitre | Ce qu'on vit | Ce qu'on sait dire à la fin | État |
| --- | --- | --- | --- |
| 1. La valise rouge | On vient voir sa grand-mère par surprise, et la valise repart avec le train, l'adresse dedans. Tom prête un lit au-dessus du four. Le lendemain, aux objets trouvés, on décrit sa valise, on lit la carte postale, on trouve Kuźnicza 7 : personne. La deuxième valise du bureau est celle de la grand-mère, montée dans le train d'hier. Elle rentre à sept heures | Se présenter, commander, un prix, compter, l'heure, décrire un objet, demander une adresse | Jouable, 38 anciennes voix, le reste muet |

Reprise des jours 1 à 3 de l'ancien jeu, réunis en une histoire complète : il n'y a pas de suite, donc rien à vendre pour cette ville.

## La maison et le potager

La maison montre les progrès, et le potager fait réviser. Les deux font partie de l’apprentissage.

|  | Édimbourg | Coyoacán | Montmartre |
| --- | --- | --- | --- |
| Au chapitre 1 | Le grenier de Tom | Une chambre au-dessus de la fonda | La loge vide |
| À la fin | La maison d’Arthur | La chambre et le patio rénovés | La loge et la cour |
| On fait pousser | Carottes, poireaux, roses jaunes | Tomates, piments, cempasúchil | Radis, haricots, herbes, un pied de vigne |

### Meubler

- **On gagne chaque meuble en parlant.** On le demande, on en discute le prix, on se le fait livrer.
- **Les meubles arrivent au fil des missions** (demande de l’utilisateur, 22/12). Presque chaque mission du chapitre en donne un, offert par la personne aidée. Quelques objets viennent des récoltes et du jeu de Maya.
- **La maison s’ouvre quand l’histoire loge le joueur** : étape 2 à Édimbourg, 3 à Montmartre, 4 à Coyoacán.
- **On déménage avec l’histoire.** À Édimbourg, la fin du chapitre 2 ouvre la maison d’Arthur ; les meubles déjà posés suivent.
- **On place librement** sur une grille : déplacer, tourner, changer la couleur.
- **Chaque objet parle.** Le toucher redit son nom et la phrase qui l’a fait gagner. La maison devient un carnet de vocabulaire en trois dimensions.
- **Les voisins réagissent.** Ils viennent dîner et commentent ce qu’ils voient, ce qui crée une conversation différente chez chaque joueur.
- **Au lancement :** 40 objets par ville, dont 15 communs aux trois.

### Cultiver

- **Une plante porte un petit groupe de mots.** L’arroser, c’est retrouver ces mots à l’oreille ou à la voix.
- **Elle pousse au rythme de la mémoire.** Les arrosages utiles reviennent après 1, 3, 7 puis 14 jours.
- **Elle ne meurt jamais.** Après une absence, elle attend.
- **La récolte sert.** On la cuisine pour un voisin, on la vend au marché ou on l’utilise dans l’histoire.

**Pas au lancement :** construire des murs, gérer les besoins d’un personnage, visiter la maison d’un autre joueur.

### Acheter

*Demande de l’utilisateur (24/12) : des magasins avec des objets à acheter, et des chats à adopter et à nourrir. Sans voix pour l’instant. En place dans les six villes.*

- **Deux magasins par ville**, ouverts dès le début : les affaires de chat, et le bazar (habits à porter, objets pour la maison une fois logé).
- **On achète en parlant.** On demande le prix, on l’entend en toutes lettres, on choisit la couleur, on compte les pièces.
- **On arrive sans argent.** Chaque mission en rapporte. On peut aussi servir au magasin : quatre clients demandent un objet, il faut donner le bon.
- **Rejouer un chapitre n’enlève rien** : ni argent, ni achats, ni chats.
- **Les prix ne bloquent jamais l’histoire.** Aucune mission ne demande un achat.
- **La bourse suit l’histoire.** Quand un personnage remet une somme au joueur, elle arrive vraiment dans sa bourse (la matinée chez Tom, le colis de la mère, les 400 € de la fausse annonce). L’argent de la fonda, lui, n’est pas celui du joueur : Lupita refuse ses économies.

### Adopter un chat

- **Trois ou quatre chats errants par place.** On leur parle dans la langue apprise, on les nourrit, on joue avec eux. À trois cœurs, on peut leur demander de vivre avec soi, et on leur choisit un nom.
- **Facile à trouver et à faire** (demande du 25/12 : dans toutes les villes, avec la nourriture et le nom, « et après il nous suit »). Un cœur flotte au-dessus des chats errants, un conseil explique l’adoption une fois par ville, et trois paquets de croquettes sont déjà dans le sac.
- **Un chat adopté suit le joueur** sur la place et dans les magasins, son nom au-dessus de lui, et vit dans la maison du joueur. On peut en adopter plusieurs.
- **Il a faim chaque jour, mais rien de triste n’arrive.** Il attend, il ne part pas, il ne tombe pas malade.
- **Les chats de l’histoire** (Marmalade, le chat de la loge) ne s’adoptent pas ici : ils s’installent chez le joueur quand l’histoire le dit.

### Les activités et les quartiers (essai sur Édimbourg, 26/12)

Demande de l'utilisateur (26/12, 11 h 14) : des activités plus variées, dont continuer à vendre à la boulangerie ; un lieu qui s'agrandit et s'explore au fur et à mesure ; de vraies boutiques ou au moins de vrais stands dehors. **Essai sur Édimbourg seulement** ; les autres villes attendent son avis.

- **Stands** : pain, tourtes, livres, fleurs, cadeaux, thé, tissus et légumes, devant ou près des magasins. On peut toujours entrer dans les deux magasins.
- **Cinq activités qu'on refait quand on veut**, chacune sur trois niveaux qui montent à chaque fois ; la traduction est cachée d'abord, comme au niveau intermédiaire :
  - *vendre* au stand de Tom : comprendre la commande, puis dire le prix, puis suivre un client qui change d'avis et rendre la monnaie ;
  - *livrer* trois colis pour la poste : trouver la porte d'après un indice (ce qu'on y vend, entre quoi et quoi, la couleur), demander son chemin aux passants ;
  - *pêcher* avec Angus : comprendre un ordre et agir, puis contre la montre ; le poisson se vend ou se garde pour le chat ;
  - *compter* les canards avec Isla ; *cueillir* les fleurs demandées par Hamish (couleurs et nombres).
- **Deux quartiers qui s'ouvrent** : Dean Village, au bord de la rivière, pendant le chapitre 1 ; les Meadows, le parc, après deux activités différentes. Une barrière ferme le chemin avant, une annonce le dit quand il s'ouvre.
- **Règles** : une activité ne bloque jamais l'histoire ; se tromper fait seulement gagner moins ; une étiquette jaune montre chaque activité sans explication ; les gains restent petits (2 à 9 livres).

## Images, voix et technique

### Graphismes et fluidité

La ville est entièrement refaite et les personnages sont gardés. Le style sera choisi sur le test jouable en préparation. Quel que soit ce choix :

- chaque ville a sa lumière, ses matières et ses sons, avec la même interface ;
- chaque place mérite une capture d’écran, de jour comme de nuit ;
- la lumière du décor est calculée à l’avance, pour être belle sans ralentir le jeu ;
- le jeu tourne à 60 images par seconde sur ordinateur et à 30 au moins, sans saccade, sur l’iPhone 13 mini de référence ;
- au téléphone, on marche en glissant le doigt n'importe où sur la place ; un appui court mène à l'endroit ou à la personne touchés, deux doigts zooment.

### Voix

- **Tous les habitants sont doublés** avec ElevenLabs : accent écossais, mexicain ou parisien selon la ville.
- **Une seule prise, une fois les textes validés et joués sans voix.** Une réplique changée est une réplique à refaire.
- **Jamais de voix robot.** Une réplique non enregistrée reste muette.
- **À refaire avant la vente :** les anciennes voix anglaises créées avec l’offre gratuite d’ElevenLabs, [interdites d’usage commercial](https://elevenlabs.io/docs/overview/administration/billing). Celles de l’histoire d’Édimbourg, chapitres 1 et 2, viennent de l’offre payante et sont utilisables.

### Musique et bruits de la ville

Le nouveau jeu reprend la musique et les bruits du jeu d’origine : un air en ville, un autre pendant une conversation, la fontaine quand on s’en approche, le chat, la clochette et la caisse des boutiques. Ils s’effacent sous une voix et se taisent quand on parle au micro. La musique se coupe dans les réglages.

### Micro

La fonction actuelle est reprise telle quelle : enregistrement court, reconnaissance par ElevenLabs, comparaison indulgente, clé protégée côté serveur. On y ajoute l’espagnol et le français. Le micro reste facultatif et le jeu se termine entièrement sans lui. Quand le service n’a plus de crédits, le navigateur du joueur écoute à sa place s’il sait le faire ; sinon le bouton du micro se cache et on touche les réponses. **But à long terme (utilisateur, 25/12) : une écoute quasi gratuite et locale.** Premier pas choisi le même jour : Cloudflare, gratuit jusqu’à environ 2 500 phrases par jour (`docs/ecoute-du-micro.md`).

### La partie du joueur

La partie se sauvegarde en ligne toute seule dès la première étape réussie (demandé le 25/12). Pas de compte ni d'e-mail : un code de 12 signes, ou un lien, la rouvre sur un autre appareil ou quand le navigateur l'a effacée. Le jeu continue sans connexion et rattrape ensuite. Le joueur voit ce qui est gardé et peut l'effacer. La boutique rattachera les achats à ce même code.

### Une structure en briques

Le moteur ne connaît aucune langue. Ajouter une ville revient à ajouter un dossier, sans toucher au code commun. La structure détaillée est préparée avec le test graphique.

| Brique commune | Contenu propre à chaque ville |
| --- | --- |
| Déplacement, caméra, lumière | Décor et sons |
| Dialogues, micro, aide | Répliques, voix, traductions |
| Missions, réputation, métiers | Histoire des trois chapitres |
| Maison, potager, argent | Meubles, plantes, monnaie |
| Compte, sauvegarde, achat | Page de vente et prix |

## Barre de qualité

Un chapitre n’est livré que si les huit points sont vrais :

1. On peut le jouer du début à la fin sans blocage, avec et sans micro.
2. Toutes les répliques sont validées par l'utilisateur (22/12 : pas de relecture par un natif).
3. Tous les habitants ont leur voix.
4. L’aide est complète en anglais, en français et en espagnol.
5. Chaque action fait avancer l’histoire, la maison ou une relation.
6. La fluidité est mesurée sur l’iPhone de référence et sur ordinateur.
7. Cinq débutants l’ont joué sans explication, et au moins quatre sont allés au bout.
8. Tu l’as joué et validé.

### Ce qu’on mesurera

Ces objectifs sont des paris de départ, à corriger après les premiers tests.

| Question | Mesure | Objectif |
| --- | --- | --- |
| Le début accroche-t-il ? | Joueurs qui finissent le premier jour | 60 % |
| L’histoire tient-elle ? | Joueurs qui finissent le chapitre 1 | 30 % |
| Reviennent-ils ? | Joueurs présents sept jours après | 20 % |
| Apprennent-ils ? | Mots du chapitre encore compris une semaine après | 70 % |
| Parlent-ils ? | Joueurs qui utilisent le micro au moins une fois | 50 % |
| Achètent-ils ? | Joueurs du chapitre 1 qui achètent | 3 % |

## Modèle économique

**Rien n’est encore en vente.** Le site ne propose que les chapitres 1 (décision de l’utilisateur, 25/12) ; les chapitres 2 et 3 doivent aussi quitter ce dépôt public avant la vente.

- Chapitre 1 gratuit dans chaque ville, puis achat unique : **7,99 € la ville sur sa page** (utilisateur, 25/12), 9,99 $ sur itch.io (utilisateur, 25/12, 21 h 35). Finir les voix avant de vendre. Ni publicité ni abonnement. Prix pour toutes les villes ensemble : 19,99 € proposé, pas décidé.
- Vente sur le site d'abord, puis Steam, puis les applications mobiles si le site prouve que les gens achètent.
- Paiement : Stripe Managed Payments conseillé, Paddle en repli.
- GitHub Pages interdit les sites de vente : changer d'hébergeur avant de vendre.
- Ce dépôt est public : les chapitres payants et leurs voix n'y seront pas déposés.
- Baisser le plafond quotidien du micro pour les joueurs gratuits (400 phrases aujourd'hui).

### Vente sur itch.io (25/12)

Décisions de l'utilisateur : itch.io plutôt que Steam (100 $ d'inscription) ; les gens doivent pouvoir acheter une ville ; la page explique le principe du jeu, puis liste les villes avec des exemples de missions. Une page principale gratuite (chapitre 1 de chaque ville dans le navigateur) mène à une page de vente par ville, car itch.io ne sait pas vendre séparément des fichiers au même prix. Une page par ville, donc par langue : les huit existent, privées (sa demande, 25/12). Versions à télécharger : Windows et Mac (sa demande, 25/12), légères (16 à 25 Mo : le jeu s'affiche avec le moteur web de l'ordinateur), sans signature payante pour l'instant, donc avec un avertissement au premier lancement. Date de mise en vente : à confirmer par lui, après les voix. Mode d'emploi : `outils/itch/LISEZMOI.md`.

### Vente sur une page internet, en plus d'itch.io (25/12)

Il demande aussi une vente sur une page internet, et à plusieurs endroits à la fois. Rien ne l'interdit dans les conditions d'itch.io.

- **Montage conseillé** : la page internet vend l'accès à une ville, jouée dans le navigateur (téléphone et micro compris) ; itch.io vend les versions Windows et Mac et fait connaître le jeu. Prix plus bas sur la page.
- **Paiement** : Stripe Managed Payments. France et jeux vidéo acceptés, TVA et litiges gérés par Stripe, qui valide chaque compte ([conditions](https://docs.stripe.com/payments/managed-payments/eligibility)). Environ 0,90 € de frais sur 12,99 € avec une carte européenne (1,5 % + 0,25 € + 3,5 %), contre environ 2 € sur itch.io au partage habituel de 10 %. Paddle en repli (5 % + 0,50 $).
- **Hébergement** : Cloudflare, gratuit à cette taille, car GitHub Pages interdit les sites de vente. Dépôt privé pour les chapitres payants, servis seulement après vérification de l'achat (Supabase).
- **Acheteurs d'itch.io** : leur achat peut être vérifié par le service d'itch.io, donc la même ville peut aussi s'ouvrir sur la page.
- **Décidé par lui (25/12, 20 h 41)** : itch.io d'abord ; prix plus bas sur sa page que sur itch.io, et le dire ; seul le chapitre 1 reste proposé sur le site public (fait) ; il a une micro-entreprise.
- **À décider ou à faire par lui** : le prix de toutes les villes, compte Stripe, paiement itch.io, licences Suno et Meshy.

**Boutique construite en mode test le 25/12**, à la demande de l'utilisateur : « construis la boutique sur un autre site comme on avait fait pour dumbphones ». Dossier `boutique/`, indépendant du jeu, publié à terme sur **boutique.hadrienbasch.com** (choix de l'utilisateur, 25/12), chez Cloudflare.

- Parcours : fin du chapitre 1, « Continuer l'histoire · 7,99 € », paiement, retour au chapitre 2. Ni compte ni mot de passe : l'achat est relié au code de la partie, qui le rouvre sur cinq parties au plus. Pas de remboursement pour un changement d'avis (utilisateur, 26/12) : une case à cocher avant de payer, comme la loi le demande ; une ville qui ne marche pas reste remboursée, et se referme.
- Les chapitres payants : envoyés par le service aux seuls acheteurs, depuis un stockage privé ; le dépôt devient privé et le site public n'en est qu'une copie filtrée. Prêt le 26/12, accord de l'utilisateur donné, à lancer une fois Stripe branché en test (`outils/site/LISEZMOI.md`).
- Aujourd'hui : répétition sans Stripe, bouton d'achat visible seulement avec `?boutique`. Installation et liste avant l'ouverture : `boutique/LISEZMOI.md`.

## Étapes de fabrication

| Étape | Ce qui permet de passer à la suite |
| --- | --- |
| 1. PRD et modèle économique | Validé le 22 décembre 2026 |
| 2. Style graphique, sur le test jouable | L'utilisateur choisit, la fluidité est mesurée |
| 3. Socle commun : accueil, dialogues, micro, missions, maison, potager | Une journée complète est jouable |
| 4. Chapitre 1 d'Édimbourg, modèle de qualité | 4 débutants sur 5 vont au bout |
| 5. Chapitre 1 de Coyoacán et de Montmartre, puis sortie publique des trois chapitres gratuits | On sait quelle ville plaît le plus |
| 6. Chapitres 2 et 3, en commençant par la ville la plus jouée | Les huit points de qualité sont vrais |
| 7. Vente et lancement | Un achat réel fonctionne de A à Z |

Pour chaque chapitre : écrire, faire valider, mettre en jeu sans voix, enregistrer les voix en une prise, tester avec des débutants.

Les chapitres 1 se jouent dans `nouveau/` depuis le 22/12. Demande de l'utilisateur du 22/12 : reprendre les scénarios et les missions du jeu d'origine (racine du dépôt), et donner le même genre de missions, inspirées de Kingdom Come: Deliverance 2, à Coyoacán et à Montmartre. Les trois villes l'ont : une enquête avec déclaration à la police, preuve, mensonge et plusieurs solutions, une matinée de travail, une carte postale. Les meubles de la maison se gagnent au fil de ces missions (demande de l'utilisateur, 22/12). Leurs répliques sont dans `histoires/` : niveau « Je débute » (`*-1.md`), niveau « Je me débrouille » (`*-niveau2.md`) et bavardages (`*-bavardages.md`). L'avancement se lit dans l'outil [Fabrication de Chatterville](https://claude.ai/artifact/DheybNEdScQX5xPtRuGHXA).

## Risques

| Risque | Réponse |
| --- | --- |
| Neuf chapitres, c’est beaucoup | Chapitre modèle d’abord, structure en briques, une ville terminée à la fois |
| Beau mais lent sur téléphone | Mesure sur l’iPhone 13 mini à chaque étape |
| Langue fausse ou clichés | Relecture attentive par Claude, puis correction selon les retours des joueurs (22/12 : pas de relecteur natif) |
| Peu de joueurs | Chapitres gratuits publics avant de finir le contenu payant |
| Droits d’usage | Vérifier avant la vente la licence des musiques Suno et des modèles Meshy ; ne pas vendre les anciennes voix de l’offre gratuite. Les voix des chapitres et les 13 bruits viennent de l’offre payante (vérifié dans les fiches le 25/12) |

## Règles qui restent vraies

- Valider avant de dépenser : textes et angle validés, puis une seule prise de voix.
- Pas de voix robot : une réplique sans enregistrement reste muette.
- Aucune clé secrète dans le dépôt ni dans la page ; ne jamais en taper une à la place de l'utilisateur.
- Rien n'est publié sur les réseaux sans son accord.
- **Wrocław (polonais, 26/12)** : revenu dans le nouveau jeu à la demande de l'utilisateur, un chapitre pour débutant. Voir « Wrocław » plus haut.
- **Perugia (italien, 25/12)** : ville ajoutée à la demande de l'utilisateur, trois chapitres pour débutant, sans voix. Voir « Perugia » plus haut.
- **Paraty (portugais du Brésil, 25/12)** : ville ajoutée à la demande de l'utilisateur, trois chapitres pour débutant, sans voix. Voir « Paraty » plus haut.
- **Onomichi (japonais avec romaji, 26/12)** : ville ajoutée à la demande de l'utilisateur, pour débutant, sans voix. Chapitre 1 en ligne. Voir « Onomichi » plus haut.
- **Suzhou (chinois avec pinyin, 25/12)** : ville ajoutée à la demande de l'utilisateur, trois chapitres pour débutant, sans voix. Voir « Suzhou » plus haut.
- **Istanbul (turc, 24/12)** : ville ajoutée à la demande de l'utilisateur, pour lui-même, au niveau intermédiaire seulement. Quartier de Kuzguncuk, deux chapitres : « Le secret du samovar » (vu ou entendu dire, -di et -miş) et « La boîte fermée à clé » (25/12 : rapporter fidèlement les paroles des autres). Sans voix, sa décision. Elle ne change pas l'offre des trois villes tant qu'il ne le décide pas.
