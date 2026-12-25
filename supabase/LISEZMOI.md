# La fonction « ecoute » : qui reconnaît la voix du joueur

Le micro du jeu envoie chaque phrase à la fonction Supabase `ecoute` (`functions/ecoute/index.ts`), qui essaie dans l'ordre les services dont la clé est posée dans les secrets Supabase :

1. **Google**, modèle Gemini Transcribe : secret `GEMINI_API_KEY` ;
2. **ElevenLabs**, Scribe v2 : secret `ELEVENLABS_API_KEY` (posé depuis le 28/11, plafond de 1 000 crédits par période).

Si l'un refuse, la même phrase part chez l'autre. Si tous refusent, le jeu passe à la reconnaissance du navigateur.

**Une clé ne se colle jamais dans une conversation, un fichier du dépôt ou un message.** Elle va directement du service à Supabase, posée par l'utilisateur.

## Google : ce qu'il faut savoir avant (documentation lue le 25/12/2026)

- **Langues** : anglais, français, italien, suédois, turc, portugais du Brésil et chinois mandarin sont dans la liste de Google ; l'espagnol du Mexique y figure sous « Amérique latine » ([liste](https://aistudio.google.com/docs/transcribe.md)).
- **Prix** : environ 0,0032 $ la minute de voix ([prix](https://aistudio.google.com/docs/pricing)), donc à peu près 3 000 phrases de cinq secondes pour 1 $. Crédit prépayé de 5 $ au minimum, valable douze mois.
- **Offre gratuite** : Google demande l'offre payante dès que des joueurs de l'Union européenne, de Suisse ou du Royaume-Uni utilisent l'application, et les phrases de l'offre gratuite servent à améliorer ses produits ([conditions](https://ai.google.dev/gemini-api/terms)). Elle convient pour un essai personnel, pas pour le jeu public.
- **Âge** : les mêmes conditions excluent les applications destinées aux moins de 18 ans, ou susceptibles d'être utilisées par eux. À trancher avant une vente aux écoles.

## Brancher Google (une seule fois)

1. **Créer la clé** : https://aistudio.google.com/api-keys , « Create API key ». Sur la même page, « Set up billing » pour l'offre payante, puis un plafond de dépense mensuel dans la page « Spend ».
2. **La poser dans Supabase** : https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions/secrets . Nom : `GEMINI_API_KEY`. Valeur : la clé. Enregistrer.
3. **Mettre le nouveau code** : https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions/ecoute , onglet du code. Remplacer tout `index.ts` par https://raw.githubusercontent.com/hbasch/petite-ville/main/supabase/functions/ecoute/index.ts , puis « Deploy updates ». Laisser la vérification JWT désactivée.

Ensuite, rouvrir le jeu dans un nouvel onglet et dire une phrase. Si le micro refuse encore, le journal de la fonction écrit le nom du service et sa réponse, jamais la clé.

## Essayer sans dépenser

`node outils/tests/ecoute_services.mjs` : la vraie fonction, avec de faux services et un faux Supabase.
