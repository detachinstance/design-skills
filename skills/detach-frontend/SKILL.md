---
name: detach-frontend
description: "Réparer ou construire l’interface d’un site ou d’une application, dans le code, et prouver le résultat à l’écran. À utiliser pour : un bouton, un formulaire ou une page qui marche mal ; un texte qui déborde ; une mise en page cassée sur téléphone ; un message d’erreur qui manque ; des données affichées trop tôt ou périmées ; une page lente ; un menu, une fenêtre ou une animation ; une relecture de code d’interface ; des prix, dates, pluriels ou accents français. Ne pas utiliser pour inventer une identité visuelle, ni pour un travail limité au serveur, à l’hébergement ou aux dépendances."
license: Licence Detach Instance, voir LICENSE
metadata:
  version: "0.3.0"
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

Entrer par le problème ou par le sujet, selon ce que dit la demande. Ouvrir une page par symptôme ou par sujet, pas toutes d’avance.

**Quelque chose ne va pas**

| Le problème | Lire |
| --- | --- |
| On ne sait pas encore d’où il vient | [La cause](references/cause.md) |
| Un envoi se perd, se double ou laisse sans réponse | [Formulaires](references/formulaires.md) |
| Des données arrivent tard, manquent ou se contredisent | [Attente](references/attente.md) |
| Ça déborde, se chevauche ou casse sur téléphone | [Mise en page](references/mise-en-page.md) |
| Un menu, une fenêtre ou un bouton répond mal | [Gestes](references/gestes.md) |
| La page est lente ou saute en s’ouvrant | [Ouverture](references/ouverture.md) |

**On sait ce qu’on veut construire ou changer**

| Le sujet | Lire |
| --- | --- |
| Créer, découper, étendre un composant | [Composants](references/composants.md) |
| Maquette, couleurs, textes, règles CSS | [Styles](references/styles.md) |
| Ranger une information, l’adresse, le stockage | [État](references/etat.md) |
| Ajouter ou régler un mouvement | [Animations](references/animations.md) |
| Écrire, réparer ou retirer un test | [Tests](references/tests.md) |
| Remplacer du code, relire un changement | [Le changement](references/changement.md) |
| Textes, prix, dates, tri ou saisie en français | [Interface en français](references/francais.md) |

Avant d’annoncer un résultat visible, lire [Vérifier à l’écran](references/verifier.md).

## Pendant le travail

- Suivre les habitudes du projet : ses composants, ses noms, ses couleurs, sa façon de tester.
- Changer ce que la tâche demande. Signaler le reste sans le corriger.
- Garder les modifications que l’utilisateur a en cours dans les mêmes fichiers.
- Pour une relecture, donner les problèmes et leurs preuves, sans modifier les fichiers.
- Ne pas envoyer d’essai à un vrai service : inscription, paiement, e-mail. Utiliser une fausse réponse.

## Contrôler la mise en page

Après un changement visible, si Node.js et Playwright sont disponibles, lancer le contrôle depuis le projet :

```sh
node <dossier du skill>/scripts/controler.mjs http://localhost:3000/page --textes-longs --captures <dossier temporaire>
```

Il cherche à trois tailles les débordements, textes coupés ou superposés, boutons recouverts ou sans nom et images absentes. `✗` est un problème à regarder, un avis se discute. Ouvrir les captures : il ne juge ni l’alignement ni l’allure. S’il ne peut pas tourner, le dire et regarder autrement ; ne pas installer Playwright sans accord. S’il est ailleurs que dans le projet, donner son dossier avec `--playwright`. Si les données arrivent tard, ajouter `--pause 2000`.

## Pour finir

Refaire l’observation notée au début. Puis répondre en peu de mots :

1. ce qui marche maintenant ;
2. comment cela a été vérifié ;
3. ce qui n’a pas pu l’être, ou ce qui demande une décision.
