# Chantiers (un seul à la fois)

Vue d'ensemble : tableau blanc « Carte de Chatterville » https://claude.ai/artifact/9FS4Z8vL2jR8aTfANnF1iB (à tenir à jour avec ce fichier).

Règle : on ne passe au chantier suivant que quand l'utilisateur a validé le précédent dans le jeu.
Chaque chantier : ce qu'on veut obtenir, comment on vérifie, son état. À mettre à jour à la fin de chaque séance.

| # | Chantier | Objectif | Vérification | État |
|---|----------|----------|--------------|------|
| 1 | Sensations | Caméra qui suit le joueur comme dans Animal Crossing, marche douce et lisible, joueur immobile pendant les dialogues | Vidéo de référence comparée à une capture du jeu ; essai sur téléphone | Caméra fixe et joueur immobile en dialogue en ligne le 28/11 : à valider sur téléphone |
| 2 | Place | Sol continu jusqu'aux boutiques, herbe chaleureuse, décors propres, bouts de rue vivants | Rendus sans écran (outils/tests/rue.py) + essai | Corrigée et en ligne le 28/11 : à valider. Boulangerie refaite, s'asseoir aux tables (28/11). Boulangerie Meshy retirée : prochain pas = améliorer les bâtiments faits en code |
| 3 | Personnages | Règles Meshy (outils/meshy/REGLES.md), test de Rosa animée, puis 5 ou 6 personnages | Rosa testée dans le jeu, validée | Rosa : jambes, gestes en parlant, lumière du soir corrigée, bouche retirée (28/11) : **à regarder**. Prompts des 8 autres prêts (tableau blanc, `outils/meshy/PROMPTS-PERSONNAGES.md`) : **Tom d'abord**, à déposer dans `Documents\Chatterville - reprise\modeles` |
| 4 | Histoire | Chapitre 1 cohérent, anglais juste | Relecture + test automatique chapitre1.py | Tranché et appliqué le 28/11 : Édimbourg, Pemberton au café, pas de double des clés, cassette d'Arthur au début et à la fin du chapitre 1. Reste : début du chapitre 2 (maison vue de près, Marmalade), choix à une seule option, Maya peu motivée (voir docs/rapport-test-2026-11-28.md) |
| 1b | Micro | Reconnaissance vocale qui marche sur tous les navigateurs (Brave, Safari, Firefox) | Essai sur iPhone Safari et Brave | En ligne et testé pour de vrai le 28/11 (ElevenLabs Scribe via la fonction Supabase `ecoute`, 1,0 s aller-retour) ; comparaison plus indulgente (« Got it », « I'm trying »). **À valider** : iPhone Safari et Brave avec ta voix. Idées : resserrer la règle RLS de `scores` pour les invités anonymes ; mode « en direct » si l'attente gêne |
| 5 | Voix | Voix ElevenLabs du chapitre 1, une prise par personnage | Seulement quand 3 et 4 sont validés | En attente. À prévoir : cri « Oh no!! » du joueur au vol et bruit de fuite du voleur ; répliques nouvelles du 28/11 |
| 6 | Révision du jour, vocabulaire Cambridge, chapitre 2 | Voir la fiche de reprise | | Plus tard |
