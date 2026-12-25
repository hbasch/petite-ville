# La fonction « ecoute » et les comptes ElevenLabs

Le micro du jeu envoie chaque phrase à la fonction Supabase `ecoute` (`functions/ecoute/index.ts`), qui la fait reconnaître par ElevenLabs. Elle connaît jusqu'à trois comptes, dans cet ordre : `ELEVENLABS_API_KEY`, `ELEVENLABS_API_KEY_2`, `ELEVENLABS_API_KEY_3`. Quand un compte n'a plus de crédits ou refuse, la même phrase part chez le suivant. Quand tous refusent, le jeu passe à la reconnaissance du navigateur.

**Une clé ne se colle jamais dans une conversation, un fichier du dépôt ou un message.** Elle va directement d'ElevenLabs à Supabase, posée par l'utilisateur.

## Ajouter le deuxième compte (une seule fois)

1. **Créer la clé.** Connecté au nouveau compte ElevenLabs : https://elevenlabs.io/app/developers/api-keys . Créer une clé limitée à « Speech to Text », avec un plafond de crédits pour elle seule (5 000 par exemple), puis la copier.
2. **La poser dans Supabase.** https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions/secrets . Nom : `ELEVENLABS_API_KEY_2`. Valeur : la clé. Enregistrer. Ne pas toucher à `ELEVENLABS_API_KEY`, qui reste celle de l'ancien compte.
3. **Mettre le nouveau code.** https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/functions/ecoute , onglet du code. Remplacer tout le contenu de `index.ts` par celui de https://raw.githubusercontent.com/hbasch/petite-ville/main/supabase/functions/ecoute/index.ts , puis « Deploy updates ». Laisser la vérification JWT désactivée.

Ensuite, fermer l'onglet du jeu, le rouvrir et dire une phrase. Une clé posée sert tout de suite, sans rien d'autre à relancer.

## Si le micro refuse encore

Le journal de la fonction (même page, onglet des journaux) écrit le nom du secret et la réponse d'ElevenLabs, jamais la clé. Permission « speech_to_text » manquante : modifier la clé dans ElevenLabs. Crédits épuisés : attendre la remise à zéro ou relever le plafond de la clé.

## Essayer sans dépenser

`node outils/tests/ecoute_comptes.mjs` : la vraie fonction avec un faux ElevenLabs et un faux Supabase.
