# Publier le site sans les chapitres payants

Aujourd'hui tout le dépôt est public : n'importe qui peut lire les chapitres 2 et 3, sur le site, sur GitHub et dans l'historique. **Rien n'a encore été retiré.** Tout ce qui suit est prêt et essayé. **Accord de l'utilisateur le 26/12, 1 h 07** : dépôt privé, ancien jeu retiré du site. À lancer une fois Stripe branché en test, dans l'ordre ci-dessous.

## Le montage

| Où | Quoi | Qui le voit |
|---|---|---|
| Dépôt `petite-ville`, rendu privé | Tout, avec son historique | L'utilisateur et Claude |
| Site public | Chapitres 1, jeu, boutique (`publier.mjs`) | Tout le monde |
| Espace privé « chapitres » de Supabase | 14 chapitres payants et 59 voix, 3 Mo (`chapitres.mjs`) | Les acheteurs, par la fonction `boutique` |

Rendre le dépôt privé cache aussi l'historique, sans le réécrire ni rien supprimer. Ce qu'une personne aurait déjà copié ne se rattrape pas ; le dépôt n'avait aucune copie (« fork ») le 26/12.

**Conséquence** : avec un compte GitHub gratuit, un dépôt privé n'a plus de site ([GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)). Il faut donc publier la copie ailleurs. Prévu : le dossier `petite-ville/` du dépôt public `hbasch.github.io`, pour garder les mêmes adresses et les parties en cours. À vérifier en le faisant.

## Les outils

- `node outils/site/chapitres.mjs <dossier vide>` : les fichiers à déposer dans Supabase.
- `node outils/site/publier.mjs <dossier vide>` : le site public. Ne part que ce qui est nommé dans le script. Il cherche ensuite chaque phrase payante dans ce qui part, et s'arrête en erreur s'il en trouve une.
- L'ancien jeu ne part pas : il raconte une bonne part du chapitre 2 d'Édimbourg. Son adresse mène au nouveau jeu.

## L'ordre, le jour venu

0. Attendre que Wrocław (polonais) soit repris dans le nouveau jeu : ses textes sont encore dans l'ancien. L'ajouter aussi à la boutique (`nouveau/LISEZMOI.md`, « Les villes achetées »).
1. Installer la boutique avec Stripe en test (`supabase/LISEZMOI.md`). `achats.sql` crée l'espace privé « chapitres ».
2. Lancer `chapitres.mjs`, puis déposer **le contenu** du dossier dans https://supabase.com/dashboard/project/pafnoukayvgibwixqsgl/storage/buckets/chapitres (glisser les fichiers et le dossier `audio`).
3. Passer `prives` à `true` dans `config.js`. Essayer un achat en test, jusqu'au chapitre 3.
4. Lancer `publier.mjs`, copier le résultat dans `hbasch.github.io/petite-ville/`, pousser.
5. L'utilisateur rend `petite-ville` privé : https://github.com/hbasch/petite-ville/settings , « Danger Zone », « Change visibility ».
6. Vérifier : le jeu, la boutique, et l'erreur 404 sur `nouveau/histoires/paris-2.json`.

Ensuite, un changement du jeu demande de refaire l'étape 4 ; un changement d'un chapitre payant, l'étape 2. La boutique chez Cloudflare lit le dépôt privé sans rien changer.

## Les chapitres écrits depuis le 26/12

Tant que le dépôt est public, un chapitre payant nouveau ne s'y pousse pas, même sur une branche. Il attend dans le dossier du projet, `chapitres-prives/<ville>/`, avec les mêmes chemins que le dépôt. `nouveau/histoires/chapitres.json` garde le nombre de chapitres présents dans le dépôt. Une fois le dépôt privé : copier ces dossiers, corriger ce nombre, ajouter la ville à la boutique si elle est nouvelle, puis refaire les étapes 2 et 4.

## Pour jouer soi-même aux chapitres payants

`?complet` ne marche plus une fois `prives` à `true`. Poser un achat d'auteur : voir `supabase/LISEZMOI.md`.

## Essais

`outils/tests/boutique.mjs`, et `outils/tests/boutique_navigateur.js "" privé` : le site publié et le service, du chapitre 1 au chapitre 3.
