# Qui écoute le micro ? Comparaison du 25/12/2026

But donné par l'utilisateur : « 1000 crédits ca va mais a long terme faudrait trouver une solution quasi gratuite et locale ». **Choix de l'utilisateur (25/12, 20 h 36) : « ok go cloudflare alors »**, avec ElevenLabs puis le navigateur en secours.

| Solution | Coût | À télécharger | iPhone, Brave, Firefox | La voix va |
|---|---|---|---|---|
| **Cloudflare Workers AI**, Whisper large v3 turbo | Gratuit jusqu'à 10 000 « neurons » par jour, soit environ 214 minutes ou 2 500 phrases de cinq secondes. Au-delà, l'offre gratuite s'arrête sans facturer ([prix](https://developers.cloudflare.com/workers-ai/platform/pricing/)) | rien | oui, le jeu envoie un enregistrement | chez Cloudflare, qui dit ne pas la garder et ne pas s'en servir pour entraîner des modèles ([données](https://developers.cloudflare.com/workers-ai/platform/privacy/)) |
| **Petit modèle dans la page** (Whisper, transformers.js) | gratuit | 41 Mo (tiny), 77 Mo (base), 249 Mo (small), plus le moteur | Brave et Firefox oui ; iPhone risqué : Safari peut fermer la page quand la mémoire grimpe ([défaut ouvert](https://bugs.webkit.org/show_bug.cgi?id=304810)) | nulle part |
| **Navigateur** (déjà en ligne, en secours) | gratuit | rien | Brave et Firefox non ; iPhone sous iOS 27 peu fiable ([défaut ouvert](https://bugs.webkit.org/show_bug.cgi?id=321436)) | chez Google, Microsoft ou Apple, selon le navigateur |
| **Google**, Gemini Transcribe | environ 0,0032 $ la minute, soit 3 700 phrases pour 1 $ ; 5 $ prépayés ([prix](https://aistudio.google.com/docs/pricing)) | rien | oui | chez Google ; conditions dans `supabase/LISEZMOI.md` |
| **ElevenLabs** (en place) | crédits partagés avec les autres projets | rien | oui | chez ElevenLabs |

## Après la partie gratuite

Cloudflare : 5 $ par mois au minimum, puis environ 1 $ les 23 000 phrases de cinq secondes ([offre payante](https://developers.cloudflare.com/workers/platform/pricing/)). ElevenLabs : environ 1 $ les 2 900 phrases, avec les mots attendus ([prix](https://elevenlabs.io/pricing/api)).

## La rapidité

- ElevenLabs : 1,0 s aller-retour, mesuré dans le jeu le 28/11.
- Cloudflare : pas encore mesuré dans le jeu. Un [banc d'essai extérieur](https://opentranscription.io/en/models/cloudflare/whisper-large-v3-turbo) donne 5,3 s en moyenne, 2,9 s au plus vite, sans dire la longueur des extraits. La fonction renvoie le temps de chaque réponse (`ms`) : à lire dès que la clé est posée. Au-delà de 7 s, elle passe au service suivant.

## La mesure

272 phrases passées dans les modèles, puis dans les règles du jeu (`nouveau/moteur/comprendre.js`). « Seule » : la phrase attendue est reconnue. « Parmi 3 » : la bonne réponse est choisie parmi trois.

| Voix | tiny, 41 Mo | base, 77 Mo | small, 249 Mo |
|---|---|---|---|
| Jeu, anglais (40) : seule / parmi 3 | 95 % / 90 % | 100 % / 100 % | 100 % / 100 % |
| Jeu, espagnol (40) | 88 % / 75 % | 95 % / 85 % | 95 % / 93 % |
| Jeu, français (40) | 80 % / 63 % | 95 % / 88 % | 98 % / 98 % |
| Jeu, suédois (40) | 65 % / 43 % | 73 % / 58 % | 98 % / 90 % |
| **Apprenants d'anglais (60)** | 53 % / 42 % | 77 % / 67 % | 77 % / 72 % |
| Chinois (20), signes faux | 48 % | 40 % | 22 % |

Turc (17), italien (7) et portugais (8) : trop peu de phrases, longues et lues, pour conclure ; « base » reconnaît 94 à 100 % des phrases seules.

**Ce que cela dit** : les voix du jeu sont des comédiens, donc un cas facile. La ligne qui compte est celle des apprenants (locuteurs du chinois, jeu [speechocean762](https://huggingface.co/datasets/mispeech/speechocean762)) : un petit modèle rate environ une phrase sur quatre, et le plus gros des trois ne fait pas mieux pour une phrase seule.

**Donner les réponses attendues au modèle aide beaucoup** (réglage `initial_prompt`, gardé dans la fonction). Mesuré avec « base », la bonne réponse parmi trois :

| Voix | sans | avec | mauvaise réponse acceptée, sans / avec |
|---|---|---|---|
| Apprenants d'anglais (60) | 40 | 56 | 0 / 0 |
| Jeu, suédois (40) | 23 | 35 | 1 / 2 |

Le revers : sur 3 secondes de silence ou de bruit, le modèle répète parfois une réponse attendue (3 essais sur 12 en anglais, 0 sur 12 en suédois). Le jeu n'envoie pas un extrait où personne ne parle (`micro.js`), donc le risque reste un bruit fort sans voix. Si cela arrive en jouant : `vad_filter: true` dans la demande à Cloudflare.

**Pas mesuré** : la vitesse sur un téléphone, ElevenLabs, Google et Cloudflare sur ces mêmes phrases. La règle du jeu pour le chinois n'existait pas encore, d'où les signes faux.

Refaire la mesure : `nouveau/atelier/ecoute/` (`donnees.py`, puis `banc.mjs`).
