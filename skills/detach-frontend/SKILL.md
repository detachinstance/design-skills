---
name: detach-frontend
description: "Réparer ou construire l’interface d’un site ou d’une application, dans le code, et prouver le résultat à l’écran. À utiliser pour : un bouton, un formulaire ou une page qui marche mal ; un texte qui déborde ; une mise en page cassée sur téléphone ; un message d’erreur qui manque ; des données affichées trop tôt ou périmées ; une page lente ; un menu, une fenêtre ou une animation ; une relecture de code d’interface ; des prix, dates, pluriels ou accents français. Ne pas utiliser pour inventer une identité visuelle, ni pour un travail limité au serveur, à l’hébergement ou aux dépendances."
license: Licence Detach Instance, voir LICENSE
metadata:
  version: "0.2.0"
---

# Detach-frontend

Une interface est réparée quand la personne qui l’utilise peut finir ce qu’elle voulait faire. Un code propre ou un test vert ne suffit pas.

## Avant de coder

Écrire pour soi trois lignes :

- **Ce qui se passe** : l’écran, l’action, le résultat obtenu.
- **Ce qui devrait se passer** : la demande, la maquette ou l’usage du reste du produit.
- **Ce qui le prouvera** : l’observation à refaire à la fin.

Si la deuxième ligne dépend d’un choix que seul l’utilisateur peut faire, lui poser une question. Sinon, avancer.

## Choisir sa lecture

Ouvrir la page qui correspond au problème. Une seule suffit souvent.

| Le problème | Lire |
| --- | --- |
| On ne sait pas encore d’où il vient | [La cause](references/cause.md) |
| Quelqu’un remplit, envoie, paie, s’inscrit | [Formulaires](references/formulaires.md) |
| Des données arrivent tard, manquent ou se contredisent | [Attente](references/attente.md) |
| Ça déborde, se chevauche ou casse sur téléphone | [Mise en page](references/mise-en-page.md) |
| Menu, fenêtre, clavier, survol, animation | [Gestes](references/gestes.md) |
| La page est lente ou saute en s’ouvrant | [Ouverture](references/ouverture.md) |
| Où ranger le code, quoi tester, relire un changement | [Le changement](references/changement.md) |
| Textes, prix, dates, tri ou saisie en français | [Interface en français](references/francais.md) |
| Le résultat se voit à l’écran | [Vérifier à l’écran](references/verifier.md) |

## Pendant le travail

- Suivre les habitudes du projet : ses composants, ses noms, ses couleurs, sa façon de tester.
- Changer ce que la tâche demande. Signaler le reste sans le corriger.
- Garder les modifications que l’utilisateur a en cours dans les mêmes fichiers.
- Pour une relecture, donner les problèmes et leurs preuves, sans modifier les fichiers.
- Ne pas envoyer d’essai à un vrai service : inscription, paiement, e-mail. Utiliser une fausse réponse.

## Pour finir

Refaire l’observation notée au début. Puis répondre en peu de mots :

1. ce qui marche maintenant ;
2. comment cela a été vérifié ;
3. ce qui n’a pas pu l’être, ou ce qui demande une décision.
