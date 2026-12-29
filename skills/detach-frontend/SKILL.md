---
name: detach-frontend
description: "Écrire, corriger, refactorer et vérifier le front-end d’un produit : composants, styles et tokens, états et chargement, requêtes concurrentes, menus et surcouches, premier affichage, animations, tests, et interface en français (typographie, dates, prix, tri). À utiliser dès qu’une tâche touche au code front-end. Pas pour choisir une direction visuelle, concevoir un parcours, ni pour le build, le déploiement, les dépendances, la sécurité ou le back-end seuls."
license: MIT
metadata:
  version: "0.1.0"
---

# Detach-frontend

Faire entrer dans le code, de façon solide et facile à maintenir, un parcours et un aspect déjà décidés. Ce skill ne choisit ni le style ni le parcours : il suit la maquette, les règles du projet ou la demande.

Répondre dans la langue de l’utilisateur. Écrire les textes de l’interface dans la langue du produit.

## Principes

- Suivre le parcours validé, les règles du projet ou un écran voisin du même type.
- Une donnée a une seule source de référence. En cas d’échec, l’utilisateur garde son objet, sa position et ce qu’il a saisi.
- Réutiliser les tokens, composants, hooks et fonctions du projet. Si l’existant est faux, le réparer à la source. Ne pas ajouter une dépendance pour quelques lignes.
- Le temps de l’utilisateur, les appels d’outils et le contexte ont un coût. Chercher la preuve utile, regrouper les modifications et les vérifications, s’arrêter quand la preuve suffit.

## Réparer sans ajouter de machinerie

- Corriger le code qui produit le problème, pour que tous les cas semblables soient traités. Pas de cas particulier pour un nom, un identifiant ou une page. Le déplacer dans un fichier de configuration ne règle rien.
- Pas d’option, de couche ou de solution de secours « au cas où ».
- Ne pas écrire de script de contrôle si un outil présent suffit. Une enquête ne laisse pas forcément un test, encore moins un blocage en CI.
- Contrôler ce que l’utilisateur voit et obtient. Renommer une fonction, corriger un texte ou mettre à jour une donnée ne doit pas faire échouer un test sans rapport, sauf si ce contenu ou ce format est un engagement explicite.
- Se demander comment éviter la récidive, puis corriger d’abord le code ou la règle en place. Ne pas ajouter une consigne à chaque incident.
- Garder les valeurs fixes légitimes (règle métier, protocole, token) et les contrôles qui empêchent un accès interdit, une saisie invalide, une perte de données ou un double paiement.

## Que lire, et quand

1. Commencer par les éléments fournis et le code concerné. Situer le résultat attendu et ce qui sera touché, avant toute référence.
2. Avant de modifier ou de donner un avis, lire **une** règle principale, choisie d’après le comportement en cause. Si la demande couvre deux sujets, lire les deux règles. Il n’est pas nécessaire d’avoir prouvé la cause complète.
3. Lire une autre règle seulement si un problème distinct apparaît. Sur un gros chantier, lire étape par étape.

Une réparation mécanique, comme un chemin d’import faux, ne demande aucune référence. La présence d’un mot (CSS, transition, formulaire) ne suffit pas à choisir une règle.

| Ce qu’il faut changer | Règle principale | À compléter seulement si |
| --- | --- | --- |
| Découpage, composants, hooks, fonctions, types, place des styles, vieux code | [Composants](references/composants.md) | les tokens changent aussi : [Style](references/style.md) |
| Appliquer une maquette ou des tokens, composants inégaux, texte coupé, contrôle qui saute | [Style](references/style.md) | on découpe un style partagé ou crée une variante : [Composants](references/composants.md) |
| Textes français : espaces, dates, prix, pluriels, tri, recherche, saisie | [Interface en français](references/francais.md) | le texte déborde : [Style](references/style.md) |
| Chargement, vide, erreur, traitement en cours, confirmation, booléens contradictoires | [États et chargement](references/etats.md) | la portée d’une requête ou d’un enregistrement est en cause : [Données](references/donnees.md) |
| Résultats, pagination, réponses dans le désordre, portée d’une action, enregistrement | [Données et portée](references/donnees.md) | les états changent aussi : [États](references/etats.md) |
| Menu, liste déroulante, calendrier, infobulle : position, coupure, superposition | [Surcouches](references/surcouches.md) | le composant partagé change de place : [Composants](references/composants.md) |
| Animation, transition, glisser, effet au défilement, saccades | [Mouvement](references/mouvement.md) | la cause est un état asynchrone : [États](references/etats.md) |
| Premier affichage lent, trop de JavaScript, LCP, chargement différé, polices | [Premier affichage](references/chargement.md) | un squelette ou un saut de page est en jeu : [États](references/etats.md) |
| Écrire, trier ou supprimer des tests, lint, CI | [Tests](references/tests.md) | un vrai défaut apparaît : la règle qui le concerne |

Avant de déclarer qu’un résultat visible est bon, suivre [Vérifier à l’écran](references/verifier.md). Une relecture du code seul s’en passe et le dit.

## Déroulé

N’appliquer que les étapes utiles. Une demande de relecture reçoit des preuves et des conseils, sans modification de fichier.

### 1. Comprendre

- Préciser le problème, le point d’entrée et le résultat attendu.
- Partir du code le plus proche, puis remonter les appels si la preuve manque. Réutiliser captures et journaux existants. Ne pas parcourir tout le projet pour « avoir une vue d’ensemble ».
- Si rien ne permet de trancher, reproduire le problème au minimum, avec une question précise.
- Pour une donnée : quel objet, quel ensemble, quelle portée, à quel moment c’est enregistré. Pour une mise en page : le parent, la zone qui défile, la fenêtre.
- Chercher tous les usages d’un élément partagé avant de le modifier.
- Poser une question seulement si la réponse change la direction et ne se trouve pas dans le projet.

### 2. Corriger au bon endroit

- Distinguer la donnée, le parent, le composant partagé et l’appel. Modifier celui qui se trompe.
- Si aucune maquette ni règle ne tranche un choix visuel, suivre l’écran voisin. Si le parcours lui-même est défaillant, le signaler avant de coder.
- Un bouton visible fait vraiment ce qu’il annonce. Une action impossible n’est pas présentée comme disponible.
- Migrer tous les usages touchés, puis supprimer l’ancien code. Ce qui reste hors du périmètre est nommé, sans être étendu.
- Relire ses ajouts : ce cas particulier, cette option, ce contrôle servent-ils seulement à faire passer l’exemple du jour ? Si oui, les remplacer par une vraie correction.

### 3. Vérifier

- Décider au départ du comportement à prouver et du plus petit ensemble de contrôles. Terminer les modifications liées, puis vérifier en une fois. Découper un gros chantier en étapes vérifiables.
- Lancer plus tôt un contrôle rapide, ou le navigateur, quand sa réponse peut changer la suite.
- Suivre le vrai parcours depuis son entrée. Pour un enregistrement, relire la donnée après coup : une requête partie ne prouve rien.
- Lancer les contrôles obligatoires du projet et ceux qui concernent la modification.
- Réutiliser la même session de navigateur. Ne prendre que les captures et journaux nécessaires, puis fermer ce qu’on a ouvert.
- Après une retouche, refaire seulement les contrôles touchés. Un résultat obtenu avant une modification qui le concerne ne compte plus.

## Relecture indépendante

La demander quand un comportement partagé sert plusieurs usages, quand un état traverse plusieurs modules ou quand une règle large change. Le nombre de fichiers ne suffit pas.

Le relecteur reçoit l’objet à contrôler, la portée, la demande, les critères et ce skill. Il ne reçoit ni la conversation, ni les conclusions, ni les soupçons. Sans relecteur isolé, se relire soi-même et le dire.

## Compte rendu

Dire ce qui a changé ou ce qui a été trouvé, sur quelle preuve, ce qui a été vérifié et ce qui ne l’a pas été. Distinguer lecture du code, essai local et mise en ligne. Mentionner suppressions et restes seulement s’il y en a. « Plus moderne » ou « 40 tests ajoutés » ne sont pas des preuves.

## Limites

Pas d’audit d’accessibilité sans demande. En revanche, utiliser les éléments natifs, conserver le focus, le clavier, les libellés et l’ARIA présents, et corriger ce qui empêche de terminer la tâche en cours.

Pour une direction visuelle, passer à un skill de design. Pour un parcours à concevoir, à un skill d’UX. Aucun n’est obligatoire.
