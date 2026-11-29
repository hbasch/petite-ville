# Tests automatiques (Playwright + Chrome headless)

Ils servent le dépôt sur http://pv.test/ en interceptant les requêtes : rien n'est mis en ligne.

Préparation (une fois) :
- `pip install playwright` et Chrome dans /usr/bin/google-chrome (ou `playwright install chromium`).
- three.js r128 en local : `mkdir -p /tmp/review/three && cd /tmp/review/three && npm pack three@0.128.0 && tar xzf three-0.128.0.tgz` (le test lit `/tmp/review/three/package`).
- Dans chaque script, `ROOT` = le dossier du dépôt.

Scripts :
- `dialogue_micro.py` : dialogue avec Rosa sur téléphone et ordinateur, micro simulé (relance, module figé).
- `chapitre1.py` : joue tout le chapitre 1 en version débutant et prend des captures (`/tmp/t2/st_*.png`). Il lit les réglages de `dialogue_micro.py` : le copier dans /tmp/t2/dlg.py, ou adapter le chemin.
- `chapitre2.py` : chapitre 2 « Le double des clés » à partir d'un chapitre 1 terminé (état injecté) : Pemberton, Tom, Rosa, Leo, les légendes et la carte de fin.
- `a_cote.py` (29/11) : les lunettes de Leo sous le banc, une pièce ramassée, la boutique (acheter l'écharpe, trop cher), le salaire chez Tom, la carte postale (photo, poste, écriture, boîte rouge), le courrier du lendemain, la vraie photo de Maya. Captures `/tmp/t2/side_*.png`.
- `interface.py` (29/11) : sur iPhone simulé, carnet compact et bouton photo visible, feuille « bakery » à un seul bouton, carte de la ville (aller à la pharmacie), policier qui reste, adopter un chat qui suit, acheter sa pâtée et le nourrir. Captures `/tmp/t2/ui_*.png`.
- `rue.py` : captures de la rue de jour (centre, arrêt de bus, barrière du parc).
- `chargement.py tel|pc|both` : temps de chargement (construction de la ville, première image, nombre de shaders, étapes de `PVDBG.times()`). `N=5` pour une médiane sur 5 essais (les mesures sans écran varient beaucoup d'un essai à l'autre).
- `node comparaison.js ../../app.js` et `node comparaison_naturelles.js ../../app.js` : bancs de la comparaison des phrases dites (micro).

Attention : en headless, le jeu tourne à environ 5 images par seconde, donc le temps du jeu passe environ 4 fois plus lentement. Les attentes des scripts en tiennent compte.
- `micro_elevenlabs.py` : le micro ElevenLabs (enregistrer puis envoyer) avec le faux micro de Chrome (`micro/voix.wav`, ou `WAV=…/voix_direct.wav` pour une voix dès l'appui). Avant : `python3 micro/faux_serveurs.py &` (faux Supabase + faux ElevenLabs, port 9999) puis, dans `supabase/functions/ecoute`, `SUPABASE_URL=http://127.0.0.1:9999 SUPABASE_ANON_KEY=x ELEVENLABS_API_KEY=cle-test ELEVENLABS_URL=http://127.0.0.1:9999 deno run --allow-net --allow-env index.ts &` (port 8000). La page est servie sur http://localhost:8765 (le micro n'existe que sur une adresse sûre). Le faux ElevenLabs note ce qu'il reçoit dans `/tmp/micsrv/el.log` et répond le texte de `/tmp/micsrv/say.txt`.
