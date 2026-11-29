# Chantiers (un seul à la fois)

Vue d'ensemble : tableau blanc « Carte de Chatterville » https://claude.ai/artifact/9FS4Z8vL2jR8aTfANnF1iB (à tenir à jour avec ce fichier).

Règle : on ne passe au chantier suivant que quand l'utilisateur a validé le précédent dans le jeu.
Chaque chantier : ce qu'on veut obtenir, comment on vérifie, son état. À mettre à jour à la fin de chaque séance.

| # | Chantier | Objectif | Vérification | État |
|---|----------|----------|--------------|------|
| 1 | Sensations | Caméra qui suit le joueur comme dans Animal Crossing, marche douce et lisible, joueur immobile pendant les dialogues | Vidéo de référence comparée à une capture du jeu ; essai sur téléphone | Caméra fixe et joueur immobile en dialogue en ligne le 28/11 : à valider sur téléphone |
| 2 | Place | Sol continu jusqu'aux boutiques, herbe chaleureuse, décors propres, bouts de rue vivants | Rendus sans écran (outils/tests/rue.py) + essai | Chats à caresser et nourrir, étiquettes plus visibles, vitre de la mairie corrigée, s'asseoir au café (28-29/11) ; arbre devant Rosa déplacé, pièces par terre, boutique de souvenirs (29/11). Style « papier » écarté pour l'instant. Carnet compact, moins de superpositions, carte de la ville, perso plus rapide, sons, chat à adopter (29/11 après-midi) : à essayer. **À faire : place plus petite** (choisir : bâtiments plus étroits, moins de bâtiments, ou seconde rangée) ; améliorer les bâtiments faits en code |
| 3 | Personnages | Règles Meshy (outils/meshy/REGLES.md), test de Rosa animée, puis 5 ou 6 personnages | Rosa testée dans le jeu, validée | Rosa : jambes, gestes en parlant, lumière du soir corrigée, bouche retirée (28/11) : **à regarder**. Prompts des 8 autres prêts (tableau blanc, `outils/meshy/PROMPTS-PERSONNAGES.md`) : **Tom d'abord**, à déposer dans `Documents\Chatterville - reprise\modeles` |
| 4 | Histoire | Chapitre 1 cohérent, anglais juste ; chapitre 2 | Tests chapitre1.py et chapitre2.py | Chapitre 1 : Maya présentée par le policier, photo montrée, répliques uniques après coup (29/11). **Chapitre 2 « Le double des clés »** (29/11, remplace les garants ; lunettes de Leo visibles sous le banc) : à valider. **Script du chapitre 3 validé le 29/11 : à fabriquer (prochaine séance).** À côté : carte postale pour maman, boutique, argent (test `a_cote.py`). Suite rédigée dans le Doc (chapitres 3 à 7). Reste : la maison d'Arthur en 3D et sa collection de souvenirs, puis le chapitre 3 « Le faux de Crane » |
| 1b | Micro | Reconnaissance vocale qui marche sur tous les navigateurs (Brave, Safari, Firefox) | Essai sur iPhone Safari et Brave | En ligne et testé pour de vrai le 28/11 (ElevenLabs Scribe via la fonction Supabase `ecoute`, 1,0 s aller-retour) ; comparaison plus indulgente (« Got it », « I'm trying »). **À valider** : iPhone Safari et Brave avec ta voix. Idées : resserrer la règle RLS de `scores` pour les invités anonymes ; mode « en direct » si l'attente gêne |
| 5 | Voix | Voix ElevenLabs du chapitre 1, une prise par personnage | Seulement quand 3 et 4 sont validés | En attente. À prévoir : cri « Oh no!! » du joueur au vol et bruit de fuite du voleur ; répliques nouvelles du 28/11 |
| 6 | Révision du jour, vocabulaire Cambridge, chapitre 2 | Voir la fiche de reprise | | Plus tard |
| 8 | Intérieurs | Boutique de souvenirs (caisse, Fiona derrière le comptoir) et poste (Mrs Brodie au guichet), sur le modèle de la boulangerie | Rendus sans écran + essai | Demandé le 29/11 ; en attendant, les deux commerçantes sont devant leur porte |
| 7 | International | Le jeu anglais dans plusieurs langues d'interface, puis l'espagnol (Mexico) et le français pour les anglophones | Captures sans écran dans chaque langue ; essai de l'utilisateur | Interface et mots en es, pt, it, de (+ en) faits le 29/11. **À faire** : traduire les aides des dialogues et l'histoire (puis ouvrir l'histoire à ces langues) ; choisir la piste du jeu mexicain ; le jeu français |

## Idées notées (29/11)
- Les habitants offrent des vêtements spéciaux (une casquette de Sam, un tablier de Tom…) qu'on porte : plus intéressant qu'un inventaire. (Fait en partie : accessoires achetés à la boutique.)
- La maison d'Arthur = la collection : un souvenir par quête sur les étagères (toucher = réentendre la phrase), une armoire pour les accessoires.
- Le jardin (légumes qui poussent en temps réel) et le restaurant (commander, vendre ses légumes à la cheffe) : chapitres 5 et 6 du Doc.
- Zones pas encore visitées dessinées au crayon, qui se colorient quand on y va (vu dans l'essai « papier »).
