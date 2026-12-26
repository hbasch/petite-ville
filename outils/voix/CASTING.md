# Voix anglaises : distribution et budget (29/11, offre Starter)

Inventaire : `node outils/voix/inventaire.js` liste toutes les répliques du mode libre **et de l'histoire** (chapitres 1 et 2, boutique, poste) et les compare à `audio/en/index.json`.

- 758 répliques, 23 840 caractères. Déjà enregistrées : 331 (offre gratuite, donc **pas utilisables pour vendre ni pour la promotion**).
- Coût mesuré : eleven_v4 = 1 crédit par caractère ; flash (mots) ≈ 0,5.
- Tout refaire : environ 22 800 crédits (sur 30 534 par mois). Seulement les manquantes : environ 14 100.
- Les répliques avec ton prénom ({n}, épellation) restent en voix du navigateur (11 répliques).

| Qui | Voix ElevenLabs | voice_id | Répliques | Caractères |
|---|---|---|---|---|
| Tom (boulanger, `tom` et `baker`) | Pete Gates, Glaswegian chaleureux | eVKQybPTL0poBPxBa8L6 | 80 | 3 144 |
| Rosa | Anna, Édimbourg | uNrshbzdyxF1WMdteTyB | 49 | 2 013 |
| Leo | Sinclair, calme et posé | s4PhRwAGIyeEpXr8rZJf | 46 | 1 973 |
| Maya | Piper Monroe, jeune et douce | InE4naNnowIxWA78Z5kE | 46 | 1 910 |
| Sam | Kev, enjoué | EGujxig4hSterFerZs3X | 37 | 1 471 |
| Passants | Jenny | VGEVi3E0hARQ99wIXvJG | 5 | 58 |
| Mots (flash) | John | h194bY5xBKzOKQYzA1N5 | 120 | 2 148 |
| Joueur (`you`, `me`) | Steven | wnbtVuRBgnPmE1cCeLUN | 173 | 3 939 |
| **Nouveaux** | | | | |
| Mr Pemberton (notaire) | Angus, calme et mesuré | lpJ712UnnFDmLdkFINx5 | 48 | 2 191 |
| PC Jones (policier) | Derek Robinson, Glasgow, direct | 7sZVLqr2ZW4afp4vkx7N | 48 | 1 711 |
| Mr Okafor (pharmacien) | Obinna, nigérian, posé | ideEOMYLgcyF9rr94ycz | 43 | 1 473 |
| Fiona (souvenirs) | Alba Mac, Édimbourg, animée | eh9GHWIaYsZB3Alk8wrY | 20 | 584 |
| Mrs Brodie (poste) | Iona, chaleureuse, humour | r3jX8PdCqoCV8ddsyMEg | 15 | 525 |
| Mrs Patel (cliente) | Tina, indienne, accent britannique | KrfvGW2D1x6nS5QnRj2q | 8 | 247 |
| L'opératrice | Isla Skye, claire | TVmbglAk3F1GkiCoOq47 | 7 | 185 |
| Le voleur (ciré jaune) | Ewan, jeune écossais | vMIed7vJke9L7ACW0REf | 7 | 134 |
| Jack (petit garçon) | voix du navigateur (pas de voix d'enfant dans la bibliothèque) | | 6 | 134 |

## Méthode (voir aussi `outils/README.md`)
1. Une prise par personnage, toutes ses répliques séparées par une ligne vide, une seule variation.
2. Transcription Scribe de chaque prise (heure de chaque mot).
3. Récupération : le site elevenlabsusercontent.com est bloqué depuis l'espace de travail et depuis le shell du PC. Passer par Chrome (onglet sur un des fichiers, `fetch` de tous, un seul fichier JSON en base64 téléchargé), puis **le dossier Téléchargements doit être connecté** à la conversation (bouton « Ajouter un dossier » de l'appli Claude), ou déplacer le fichier dans `Documents\Chatterville - reprise\`.
4. `align.py` coupe et recale chaque réplique, écrit `audio/en/<qui>-NN.mp3` et `index.json`.

## 10/12 : voix de l'histoire (chapitres 1 et 2), offre Starter (usage commercial OK)
- 338 répliques des habitants (Tom, Pemberton, Jones, Okafor, Rosa, Leo, Maya, Fiona, Brodie, Patel, opératrice, voleur, MacLeod, Fraser, Ewan), eleven_v4, une prise par personnage : **7 550 crédits** (0,5 crédit par caractère).
- Nouveaux : Mrs MacLeod = Laura, conteuse écossaise (XoCXkGhESdrCEEK4uJOV) ; Mr Fraser = Simon (7IXILmY64QeWUY7Ybhi9) ; Ewan = Jamie, jeune Glaswegian (4CYjTRGWz7CuLeT8ERKF).
- Fichiers `audio/en/<qui>-hNN.mp3` (h = histoire, pour ne pas écraser les anciennes voix du mode libre). Flow ElevenLabs « Chatterville – voix histoire Édimbourg ch. 1-2 ».
- Méthode qui marche : `creative_generate_speech` (generations_count 1) renvoie l'heure des mots pour les prises courtes ; pour les longues, `creative_transcribe_audio` (Scribe, 0 crédit) relié au nœud. Récupération : onglet du navigateur intégré sur un des mp3, `fetch` de tous + base64 dans un seul JSON téléchargé, dossier Téléchargements connecté, `align.py` dans un dossier vide puis fusion dans `audio/en/index.json`.
- Restent muets : réponses du joueur (`you`), Jack (pas de voix d'enfant), chapitre 3.

## 22/12 : chapitres 1 du nouveau jeu, niveau débutant (accord de l'utilisateur, 22/12)
- eleven_v4, une prise par habitant, une seule variation, environ 3 700 crédits. Flow « Chatterville – voix chapitres 1, niveau débutant (22/12) » (sXBVcTdTYgk4eFMKRBsH). Liste des répliques : `python3 outils/voix/prises.py`. Niveau « Je me débrouille » : après le 29/12, mêmes voix.
- **Attention au tarif** : Tom et Maya de Montmartre (Julien, Philippine) coûtent 2,25 fois le tarif normal (1,125 crédit par caractère au lieu de 0,5). `estimate_only` le montre ; le champ « price » d'une génération lancée ne le montre pas. Toutes les autres voix sont au tarif normal (vérifié le 22/12).
- Trois générations à la fois au plus, sinon certaines échouent (sans être facturées). L'erreur « Query rejected by admin query settings » (411) vient d'ElevenLabs et n'est pas facturée : réessayer plus tard.
- Ranger une prise : `<dossier>/<ville>/<qui>.mp3` et les mots horodatés à côté en `.json`, puis `python3 outils/voix/decouper.py <dossier>` et `python3 nouveau/atelier/chapitres.py`.
- Fait le 22/12 : Montmartre, Édimbourg sauf Mrs Patel, et Lupita, Maya, Meche à Coyoacán. Reste au niveau débutant : `python3 outils/voix/prises.py`.
- Édimbourg : mêmes voix que plus haut. Jack = Piku (EeQEodFZVtBkjtgK3HBc).

| Montmartre | Voix | voice_id |
|---|---|---|
| Tom | Julien, enjoué | papd083UqIoSWdSkh3fG |
| Maya | Philippine, jeune et vive | Yx2a8qp2EqI9c5i8MzBo |
| Rosa | Corinne, posée | b9MUGtGAP6nQ8OvTjnzf |
| M. Okafor | Kareem | 3Dkeuu9k6wXNzRODPRj4 |
| Leo | Michel, éraillé | L8phDrTxRtCrTSWMqqk2 |
| M. Pemberton | Olivier, vieux bougon | GFj5Qf6cNQ3Lgp8VKBwc |
| Agent Morel | Étienne, direct | boxDtkT7vIGPntTHe9Ei |
| Sam | Romain, jeune | IcwCKufwWtWEBFbnNWbF |
| Fiona | Nathalie, voix basse | vJIkU9VKgBTSARRTRRcn |
| Mme Brodie | Grandma Clo | EMuO6fFLrXKOryHzij6K |

| Coyoacán | Voix | voice_id |
|---|---|---|
| Lupita | Carla, expressive | zToyonfw32ISLhxKO61A |
| Maya | Marlene, jeune | JYyJjNPfmNJdaby8LdZs |
| Dr. Okafor | Julián A, calme | JgmJ33RuT4tPQOENamHR |
| Sam | MexiTony, drôle | lRf3yb6jZby4fn3q3Q7M |
| Doña Meche | Azu, douce | D3ws14YxTqcjPaXEOehR |
| Rosa | Liza, naturelle | kl7d390GatBPfqhRTyAl |
| Don Leo | Aurelio, vieux monsieur | PHNjiQZ95SnMQ7rDQsXz |
| Oficial Juárez | Carlos Corella, grave | LnGOA2SxH2fX1e1iNzEp |
| Don Ernesto | Francisco, mûr | tI1Rufka5gOIKze9KhpE |

## 24/12 : Stockholm, chapitre 1 (accord de l'utilisateur, 24/12 : seulement les habitants)
- eleven_v4, une prise par habitant, environ 906 crédits pour 79 répliques. Flow 1gu637m19x1W3D1zgGBQ. Les phrases du joueur ne sont pas enregistrées (sa décision).
- `creative_generate_speech` a rendu l'heure de début et de fin de chaque réplique, sans le détail des mots : répartir les mots d'une réplique entre les deux suffit à `decouper.py`.

| Stockholm | Voix | voice_id |
|---|---|---|
| Maya | Saga | tPrL2xYfkQnwJhHMMdRM |
| Tom | Johnny | 7gRDYTFXA6VOkqGHQyNC |
| Leo | Bertil | 1YQIr4lPAfxMwOCTwqAb |
| Sam | Sam | hEY7iwvy8xiSt9L5crUT |
| Rosa | Stella | 9fK0keAumlIiFbAVbyo9 |
| Birgitta | Karin | 2z4pujvcLHrr5ilDhLnD |

## 25/12 : Stockholm, chapitre 2, sans nouvelle voix (aucun crédit)
- L'utilisateur n'a pas donné son accord pour de nouvelles voix : 28 phrases reprennent un enregistrement du chapitre 1, les autres restent muettes.
- Sept fichiers sont découpés dans une prise plus longue du même habitant, avec un fondu aux deux bouts : `birgitta-h11` (« Du kan svenska! », dans h07), `tom-h28` (« Hej hej! », h25), `tom-h29` (« Bra! », h23), `tom-h30` (« Men det är fika! », h06), `tom-h31` (« Kan du räkna? », h12), `tom-h32` (« Du bor här. », h11), `leo-h11` (« Tack! », h09).
- Contrôle : reconnaissance vocale sur la machine (faster-whisper, modèle « small », suédois), les sept retrouvés mot pour mot. Personne ne les a écoutés à l'oreille.
- S'il donne son accord : `python3 outils/voix/prises.py 2 stockholm` donne les 53 phrases qui manquent, environ 650 crédits, mêmes voix que ci-dessus.

## 25/12 : Gemini, pour toutes les répliques encore muettes (décisions de l'utilisateur, 25/12)
- « je veux que toutes les voix soient faites », « pas besoin de refaire les voix deja faites », et sur la carte : « Gratuit, par ton Chrome ». Cela remplace Istanbul et Édimbourg 2 « sans voix ». Les phrases du joueur restent muettes.
- Modèle `gemini-3.8-flash-tts`, page https://aistudio.google.com/generate-speech, compte Google déjà ouvert dans son Chrome. Deux voix par prise, environ 2 500 signes (3 min 30). Le 25/12, la limite gratuite est tombée après une quinzaine de prises ; avec son compte Pro, le 26/12, elle est tombée après une cinquantaine de prises, une par minute. Les villes japonaise et chinoise demandent `pip install pypinyin pykakasi`, et les nombres `num2words`.
- Chaîne : `gemini_liste.py <dossier privé>`, `gemini_studio.js`, `gemini_couper.py <prise> <langue> <ville> <qui:chapitres> …`, `gemini_ranger.py <dossier privé>`, puis `nouveau/atelier/chapitres.py`. La découpe suit la reconnaissance vocale (faster-whisper « small », avec `HF_HUB_DISABLE_XET=1`) et signale les répliques douteuses ; un nombre écrit en chiffres est une fausse alerte. « MANQUE » : écouter la réplique voisine, qui peut contenir les deux ; toute une fin de liste manquante veut dire une prise coupée (Tom et Maya, le 25/12 : 24 répliques de Maya à refaire).
- Les voix des chapitres 2 et 3 ne vont pas dans ce dépôt public : `/mnt/project-files/voix/chapitres-2-3/<langue>/`.
- Fin des consignes, partout : « native … accent, clear and unhurried ».

| Coyoacán | Voix Gemini |
|---|---|
| Lupita | Sulafat |
| Don Leo | Charon |
| Sam | Puck |
| Rosa | Despina |
| Oficial Juárez | Orus |
| Doña Meche | Vindemiatrix |
| Tom | Achird |
| Maya | Leda |
| Dr. Okafor | Sadaltager |
| Don Ernesto | Algenib |

| Istanbul | Voix Gemini |
|---|---|
| Belkıs | Gacrux |
| Levent | Charon |
| Cihan | Orus |
| Nermin | Kore |
| Pertev | Algenib |
| Figen | Aoede |

| Même voix dans les autres villes (26/12) | Voix Gemini |
|---|---|
| Maya, Xiao Xue | Leda |
| Tom (Édimbourg : Algenib), Okan | Achird |
| Leo, Arthur | Charon |
| Rosa | Despina |
| Sam, Selim | Puck |
| Okafor | Sadaltager |
| Pemberton et ses équivalents | Algenib |
| Jones et ses équivalents | Orus |
| Fiona et ses équivalentes | Aoede |
| Brodie et ses équivalentes, Belkıs, Carmen, Birgitta | Gacrux |
| Tahsin, Don Beto, Garnier, Fraser | Schedar |
| Mrs Patel, MacLeod, Eleni, A Yue | Vindemiatrix |
| Basile, Diego, Finn, Niko | Zubenelgenubi |
| Xiao Long et Sora (enfants) | Zephyr |
| Delage, la mère de Xiao Long | Kore |
| Sacha, Turista | Achernar |
| Mr Crane | Iapetus |
