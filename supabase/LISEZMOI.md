# La fonction « ecoute » : qui reconnaît la voix du joueur

Le micro du jeu envoie chaque phrase à la fonction Supabase `ecoute` (`functions/ecoute/index.ts`), qui essaie dans l'ordre les services dont la clé est posée dans les secrets Supabase :

1. **Cloudflare Workers AI**, Whisper large v3 turbo (choix de l'utilisateur, 25/12, 20 h 36 : « ok go cloudflare alors ») : secrets `CLOUDFLARE_ACCOUNT_ID` et `CLOUDFLARE_API_TOKEN` ;
2. **Google**, modèle Gemini Transcribe : secret `GEMINI_API_KEY` (pas posé) ;
3. **ElevenLabs**, Scribe v2 : secret `ELEVENLABS_API_KEY` (posé depuis le 28/11, plafond de 1 000 crédits par période).

Si l'un refuse, la même phrase part chez le suivant. Si tous refusent, le jeu passe à la reconnaissance du navigateur. Comparaison et prix : `docs/ecoute-du-micro.md`.

**Une clé ne se colle jamais dans une conversation, un fichier du dépôt ou un message.** Elle va directement du service à Supabase, posée par l'utilisateur.

## Brancher Cloudflare (une seule fois)

1. **Créer la clé.** Compte gratuit sur https://dash.cloudflare.com . Dans le menu, « Workers AI », puis « Use REST API », puis « Create a Workers AI API Token » et « Create API Token ». La page montre deux valeurs : le jeton (« API Token ») et l'« Account ID » ([mode d'emploi de Cloudflare](https://developers.cloudflare.com/workers-ai/get-started/rest-api)).
2. **Les poser dans Supabase**, page https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions/secrets : `CLOUDFLARE_API_TOKEN` avec le jeton, `CLOUDFLARE_ACCOUNT_ID` avec l'« Account ID ». Enregistrer. Ne pas toucher à `ELEVENLABS_API_KEY`.
3. **Mettre le nouveau code** : https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions/ecoute , onglet du code. Remplacer tout `index.ts` par https://raw.githubusercontent.com/hbasch/petite-ville/main/supabase/functions/ecoute/index.ts , puis « Deploy updates ». Laisser la vérification JWT désactivée.

La réponse de la fonction dit quel service a répondu (`par`) et en combien de temps (`ms`). Un refus s'écrit dans le journal de la fonction avec le nom du service, jamais la clé.

## Google : ce qu'il faut savoir avant (documentation lue le 25/12/2026)

- **Langues** : anglais, français, italien, suédois, turc, portugais du Brésil et chinois mandarin sont dans la liste de Google ; l'espagnol du Mexique y figure sous « Amérique latine » ([liste](https://aistudio.google.com/docs/transcribe.md)).
- **Prix** : environ 0,0032 $ la minute de voix ([prix](https://aistudio.google.com/docs/pricing)), donc environ 3 700 phrases de cinq secondes pour 1 $. Crédit prépayé de 5 $ au minimum, valable douze mois.
- **Offre gratuite** : Google demande l'offre payante dès que des joueurs de l'Union européenne, de Suisse ou du Royaume-Uni utilisent l'application, et les phrases de l'offre gratuite servent à améliorer ses produits ([conditions](https://ai.google.dev/gemini-api/terms)). Elle convient pour un essai personnel, pas pour le jeu public.
- **Âge** : les mêmes conditions excluent les applications destinées aux moins de 18 ans, ou susceptibles d'être utilisées par eux. À trancher avant une vente aux écoles.

## Brancher Google (une seule fois)

1. **Créer la clé** : https://aistudio.google.com/api-keys , « Create API key ». Sur la même page, « Set up billing » pour l'offre payante, puis un plafond de dépense mensuel dans la page « Spend ».
2. **La poser dans Supabase** : https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions/secrets . Nom : `GEMINI_API_KEY`. Valeur : la clé. Enregistrer.
3. **Mettre le nouveau code**, si ce n'est pas déjà fait : étape 3 de Cloudflare.

Ensuite, rouvrir le jeu dans un nouvel onglet et dire une phrase. Si le micro refuse encore, le journal de la fonction écrit le nom du service et sa réponse, jamais la clé.

## Essayer sans dépenser

`node outils/tests/ecoute_services.mjs` : la vraie fonction, avec de faux services et un faux Supabase.

# Les parties sauvegardées : `sql/parties.sql`

Une table `parties` et trois fonctions (`partie_lire`, `partie_garder`, `partie_effacer`) que le jeu appelle avec la clé publique et le code du joueur.

**Installer (une seule fois)** : ouvrir https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/sql/new , coller tout le fichier, « Run ». La page doit répondre « Success ». Le relancer ne perd rien.

**Ce qui est stocké** : l'empreinte du code (pas le code), l'avancée par ville, les mots appris, l'argent, la maison, les chats, la langue d'aide, le niveau, le prénom et le pays donnés dans l'histoire, et deux dates. Ni e-mail, ni compte. Le joueur peut tout effacer dans « Ma partie ». Un code perdu ne se retrouve pas.

**La boutique, plus tard** : une table des achats qui pointe vers `parties.id`. Le code du joueur rouvrira alors aussi ses villes ; l'e-mail reste chez Stripe ou dans cette table d'achats, pour retrouver un code perdu. Avant de vendre, décider ce que devient un achat quand le joueur efface sa partie.

# La boutique : fonction `boutique` et `sql/achats.sql`

La fonction ouvre la page de paiement de Stripe, vérifie qu'une ville est payée et reçoit les messages de Stripe. Pas encore installée : la boutique tourne en répétition (`boutique/LISEZMOI.md`).

**Une clé ne se colle jamais dans une conversation, un fichier du dépôt ou un message.** Elle va de Stripe à Supabase, posée par l'utilisateur.

## Brancher Stripe en test (une seule fois)

1. **La table des achats** : https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/sql/new , coller tout `sql/achats.sql`, « Run ». À faire après `parties.sql`.
2. **La fonction** : https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions , en créer une nommée `boutique`, y coller `functions/boutique/index.ts`, et désactiver la vérification JWT (Stripe et la page n'en envoient pas ; la fonction vérifie elle-même la signature de Stripe).
3. **La clé de test** : dans Stripe en mode test, https://dashboard.stripe.com/test/apikeys , copier la clé secrète (`sk_test_…`). La poser dans https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions/secrets sous le nom `STRIPE_SECRET_KEY`.
4. **Les messages de Stripe** : https://dashboard.stripe.com/test/webhooks , ajouter l'adresse `https://pafnoukayvgibwixqsgl.supabase.co/functions/v1/boutique` avec les événements `checkout.session.completed`, `checkout.session.async_payment_succeeded` et `charge.refunded`. Copier le secret de signature (`whsec_…`) dans les secrets Supabase, sous le nom `STRIPE_WEBHOOK_SECRET`.
5. Passer `service` à `true` dans `boutique/config.js` et dans `config.js`.

Essai : carte 4242 4242 4242 4242, une date future, trois chiffres au choix.

## Les chapitres payants

La fonction les lit dans l'espace de stockage privé « chapitres », créé par `achats.sql`, et ne les envoie qu'avec un achat valable. Remplissage et ordre des étapes : `outils/site/LISEZMOI.md`.

**Un achat d'auteur**, pour jouer à tout sans payer : dans le SQL Editor, avec une suite de lettres et de chiffres impossible à deviner à la place de `XXXX`, à garder pour soi.

```sql
insert into public.achats (id, ville, test) select 'cs_auteur_XXXX_' || v, v, false
from unnest(array['edimbourg','coyoacan','paris','perouse','paraty','suzhou','stockholm','istanbul']) v;
```

Puis ouvrir `https://hadrienbasch.com/chatterville/play/#achat=cs_auteur_XXXX_paris`, une fois par ville.

## Plus tard

- `BOUTIQUE_URL` : l'adresse de la boutique (avec la barre finale) quand elle change de site.
- `STRIPE_GERE` à `1` : Stripe Managed Payments, qui s'occupe de la TVA, après activation dans https://dashboard.stripe.com/settings/managed-payments (Stripe accepte ou non chaque compte).
- Le jour de l'ouverture : la clé réelle et un second message Stripe hors du mode test. Un achat de test n'ouvre rien avec la clé réelle.
