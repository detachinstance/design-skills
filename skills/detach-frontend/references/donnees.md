# Données et portée des actions

> À lire pour un ensemble de données, une recherche, une réponse périmée, la portée d’une action, un enregistrement ou la suite d’un parcours.

## Répondre d’abord à six questions

| Sujet | Question |
| --- | --- |
| Objet | Lequel est consulté ou modifié ? |
| Données | Ensemble complet, partie visible ou résultat de recherche ? |
| Action | Un élément, une sélection, la liste ou tout ? |
| Occupation | Quelle est la plus petite zone à bloquer ? |
| Enregistrement | Immédiat, automatique, à la validation, ou simple aperçu ? |
| Résultat | Que devient l’objet, où va-t-on, que garde-t-on ? |

Chercher les réponses dans la demande et le code. Demander si une réponse manquante change l’objet, le moment de l’enregistrement ou le résultat. En attendant, avancer sur le reste sans deviner la portée d’une écriture.

## Ensemble complet

- Une liste à parcourir peut être paginée. Un sélecteur doit proposer **tous** les choix, ou une recherche serveur qui les couvre tous. La page affichée n’est pas la liste des choix.
- Un élément choisi absent de la page ou du filtre reste identifiable.
- Distinguer rien du tout (`empty`), rien pour ce filtre (`filtered-empty`) et échec (`error`), avec l’action adaptée.
- Filtrer change la vue, jamais les relations enregistrées.

## Résultats cohérents

Distinguer la recherche demandée et le dernier résultat reçu.

- Liste, total, pagination et critères du résultat viennent de la même réponse et changent ensemble.
- L’ancien résultat peut rester visible pendant l’attente, marqué `refreshing`.
- Un filtre peut afficher aussitôt le nouveau choix s’il montre aussi l’attente. Sinon, il garde l’ancien.
- En cas d’échec, garder l’ancien résultat et dire l’échec à côté. Ne pas afficher « 0 ».
- Quand les critères changent vite, seule la dernière demande compte. Une réponse périmée est ignorée.

## Portée et occupation

- Une requête sur un élément bloque cet élément, pas ses voisins ni la navigation.
- Envoi, enregistrement, nouvel essai et suppression ne partagent pas un `busy` global.
- Une action groupée porte sur la sélection visible. Si des éléments sélectionnés sont masqués, les retirer ou afficher leur nombre et la portée.
- Deux actions simultanées gardent chacune leur état.
- Au retour d’une réponse, vérifier que l’objet et le contexte sont encore les mêmes.

## Envoi sur un réseau incertain

- **Réponse perdue** : une requête sans réponse a peut-être réussi. Ne pas écrire « Votre demande n’est pas partie » sans le savoir. Écrire : « Nous n’avons pas reçu de confirmation. »
- **Nouvel essai** : le proposer directement si le serveur reconnaît une demande déjà reçue (contrainte unique, clé d’idempotence). Sinon, vérifier d’abord le résultat. Un bouton désactivé ne protège pas des doublons à lui seul.
- **Attente** : fixer un délai maximal adapté à l’action, par exemple avec `AbortSignal.timeout()`, puis rendre la main sans effacer la saisie. Interrompre l’attente n’annule pas ce que le serveur a commencé.
- **Avant le JavaScript** : un formulaire peut être envoyé avant que son script soit prêt. Sans `method` ni `action`, le navigateur recharge la page et met les champs dans l’adresse. Prévoir un envoi natif qui fonctionne, ou garder le bouton désactivé jusqu’à ce que le script soit prêt.
- **Pendant l’envoi** : si l’utilisateur peut changer d’objet, la réponse reste attachée à celui qui a été envoyé.

## Des actions réelles

Une action visible produit au moins un effet réel : donnée enregistrée, aperçu annoncé comme tel, avancement visible d’une tâche, navigation, détail ouvert, copie, téléchargement, lecture ou erreur réparable.

À ne pas faire :

- proposer de modifier, valider ou supprimer sans pouvoir l’enregistrer ;
- afficher « Non enregistré » alors que l’enregistrement automatique a eu lieu ;
- écrire « Enregistré » pour un changement en mémoire ;
- créer une seconde copie de l’objet après un succès ;
- laisser un bouton désactivé en guise d’explication.

## Données d’exemple

Elles se distinguent des vraies. Sans écriture réelle, masquer les actions qui écrivent. Quand les vraies données reviennent, les exemples ne comptent plus dans les sélections, les totaux ni les actions groupées. Dates, prix, avis et compteurs inventés ne partent pas en ligne.

## Suite du parcours

- Tant que c’est le même objet, le mettre à jour d’étape en étape. Une vraie version ou publication peut être un nouvel objet, relié à son origine.
- Les choix faits passent à l’étape suivante.
- Fermer un détail ramène au même endroit, avec l’état à jour.
- Après l’action, l’utilisateur n’a pas à rechercher ni à sélectionner de nouveau.
