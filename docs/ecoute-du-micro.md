# Qui écoute le micro ? Comparaison du 25/12/2026

But donné par l'utilisateur : « 1000 crédits ca va mais a long terme faudrait trouver une solution quasi gratuite et locale ». Aucun choix n'est encore fait ; Claude recommande Cloudflare, avec le navigateur en secours.

| Solution | Coût | À télécharger | iPhone, Brave, Firefox | La voix va |
|---|---|---|---|---|
| **Cloudflare Workers AI**, Whisper large v3 turbo | Gratuit jusqu'à 10 000 « neurons » par jour, soit environ 214 minutes ou 2 500 phrases de cinq secondes. Au-delà, l'offre gratuite s'arrête sans facturer ([prix](https://developers.cloudflare.com/workers-ai/platform/pricing/)) | rien | oui, le jeu envoie un enregistrement | chez Cloudflare, qui dit ne pas la garder et ne pas s'en servir pour entraîner des modèles ([données](https://developers.cloudflare.com/workers-ai/platform/privacy/)) |
| **Petit modèle dans la page** (Whisper, transformers.js) | gratuit | 41 Mo (tiny), 77 Mo (base), 249 Mo (small), plus le moteur | Brave et Firefox oui ; iPhone risqué : Safari peut fermer la page quand la mémoire grimpe ([défaut ouvert](https://bugs.webkit.org/show_bug.cgi?id=304810)) | nulle part |
| **Navigateur** (déjà en ligne, en secours) | gratuit | rien | Brave et Firefox non ; iPhone sous iOS 27 peu fiable ([défaut ouvert](https://bugs.webkit.org/show_bug.cgi?id=321436)) | chez Google, Microsoft ou Apple, selon le navigateur |
| **Google**, Gemini Transcribe | environ 0,0032 $ la minute, soit 3 700 phrases pour 1 $ ; 5 $ prépayés ([prix](https://aistudio.google.com/docs/pricing)) | rien | oui | chez Google ; conditions dans `supabase/LISEZMOI.md` |
| **ElevenLabs** (en place) | crédits partagés avec les autres projets | rien | oui | chez ElevenLabs |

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

**Pas mesuré** : la vitesse sur un téléphone, ElevenLabs, Google et Cloudflare sur ces mêmes phrases. La règle du jeu pour le chinois n'existait pas encore, d'où les signes faux.

Refaire la mesure : `nouveau/atelier/ecoute/` (`donnees.py`, puis `banc.mjs`).
