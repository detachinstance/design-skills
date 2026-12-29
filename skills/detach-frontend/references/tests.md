# Tests

> À lire pour concevoir, compléter ou supprimer des tests, un lint ou un contrôle en CI. Lancer les contrôles existants ne demande pas cette page.

## Ce test mérite-t-il de rester ?

1. Quel problème réel trouve-t-il ? Le résultat attendu vient de la demande ou du métier, pas d’une copie du code.
2. Un test présent le trouve-t-il déjà ? S’il manque un cas, compléter ce test.
3. Échouera-t-il si on renomme une fonction sans changer le comportement ? Si oui, tester le résultat.
4. Le problème risque-t-il de revenir ? Un essai suffit pour une petite retouche.

Sans réponse claire, ne pas l’ajouter. Les scripts d’enquête restent dans le dossier de travail.

Garder un test n’oblige pas à bloquer la livraison. Pour un blocage, dire quelle erreur grave il arrête, pourquoi une modification normale passe et ce qui manque aux contrôles actuels.

## Choisir le bon niveau

Utiliser d’abord les commandes et outils présents. Ne pas installer un cadre de test ni toucher à la CI du seul fait que ce skill est actif.

| À prouver | Moyen |
| --- | --- |
| On choisit, on envoie, on enregistre et on retrouve | quelques parcours réels, avec le résultat final |
| Modules, requêtes et états travaillent ensemble | test d’intégration depuis l’appel réel |
| Calcul, conversion, transition, limite d’un composant partagé | test unitaire, attente fixée par le métier |
| Mise en page, coupure, alignement, mouvement | vrai contenu, vrai rendu, quelqu’un regarde |
| Types, imports, fichiers produits | compilateur ou lint présent |

Un test de bout en bout traverse l’écran et le vrai enregistrement. Un clic, un code 200 ou des dépendances toutes simulées ne prouvent pas le parcours. Une doublure est acceptable à une limite claire, si elle ne remplace pas ce qu’on veut prouver. Dire ce qui était simulé.

## Tests à éviter

Ne pas en ajouter. Dans le périmètre de la tâche, supprimer ou fusionner ceux dont l’inutilité est établie.

- Recopier l’algorithme pour comparer deux fois la même logique.
- Vérifier seulement qu’une fonction a été appelée ou un état modifié.
- Chercher un nom de classe ou de variable dans le code pour conclure que l’écran est juste.
- Figer tout le DOM, un paragraphe, le nombre de données du jour ou l’empreinte d’une image ordinaire.
- Répéter la même vérification à chaque niveau, ou croiser toutes les pages, tailles et langues.

Un nom, un texte ou un nombre peut être testé s’il fait partie d’un engagement public : nommer cet engagement. Une image de référence se garde si l’aspect doit rester stable et si quelqu’un examine les différences.

Avec des données de test, fixer l’entrée et calculer l’attente. Avec des données vivantes, vérifier que l’affichage correspond à l’entrée du moment : ne pas exiger qu’une formation garde toujours douze inscrits.

## Quand un test échoue

Chercher si c’est une régression, un changement voulu ou un test trop lié au code. Corriger alors le produit, l’attente ou le test. Ne pas baisser l’exigence pour obtenir du vert.

## Lint et CI

- Ajouter une règle si l’entrée, l’échec et les exceptions sont stables. Le goût et la clarté ne se notent pas par mots-clés.
- Passer par les outils et commandes du projet, sans doublon.
- Essayer un cas fautif et un cas correct. Si la règle force des contournements, la resserrer ou l’enlever.
- Ne pas contourner un contrôle parce qu’il est lent ou rouge. Retirer seulement ce qui est prouvé inutile, dans le périmètre.
