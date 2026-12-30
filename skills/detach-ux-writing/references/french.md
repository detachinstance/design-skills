# French in an interface

> Read when the interface text is in French.

Write it in French from the facts. An English string gives the meaning, never the sentence.

## Address

- Take « vous » or « tu » from the existing screens and hold it everywhere: buttons, errors, emails, notifications, server messages. If the product is new, ask; « vous » is the safe start.
- A button is an infinitive: « Enregistrer », « Réserver ma place ». The infinitive has no « tu » or « vous », so it also serves a product that hesitates.
- An instruction in a sentence is an imperative: « Choisissez une date. » An errand on the screen, such as a title, is an infinitive: « Choisir une date ».
- « Mon », « ma » suit a button that people press for themselves (« Réserver ma place »). The page speaks with « votre ». One habit for all buttons.
- « Nous » for the team, « on » only if the brand speaks that way. Never both on one screen.
- The first person belongs to people, not to software: « Le fichier n’a pas pu s’ouvrir », not « Je n’ai pas réussi à… ».

## Nobody's gender

Turn the sentence before adding a bracket or a middle dot.

| Avoid | Write |
| --- | --- |
| Vous êtes connecté(e) | Connexion réussie, or nothing: the account is on screen |
| Êtes-vous sûr ? | Supprimer ces 3 fichiers ? |
| Vous êtes inscrit | Votre inscription est enregistrée |
| Bienvenue parmi nos abonnés | Votre abonnement commence aujourd’hui |
| Vous avez été déconnecté | Votre session a expiré |

If the product already has a rule for inclusive writing, follow it everywhere.

## Everyday written French

Neither office French nor chat.

| Avoid | Prefer | Because |
| --- | --- | --- |
| Veuillez saisir votre e-mail | Indiquez votre e-mail | direct, and polite enough |
| Merci de patienter | Chargement de vos photos… | says what is going on |
| Oups ! Un problème est survenu | La photo n’a pas été envoyée. Réessayez. | the fact helps, the joke does not |
| Nous sommes sincèrement désolés | one « Désolé » at most, for our own serious fault | the way out matters more |
| Votre demande a été effectuée avec succès | Votre demande est envoyée | |
| Soumettre, Valider | Envoyer, Payer, Enregistrer, Publier | the real act |
| Champ obligatoire, saisie invalide | Indiquez votre nom | says what to do |
| Aucune donnée | Aucune facture pour le moment | names the thing |
| Cliquez ici | Consulter le plan d’accès | |
| Téléverser | Ajouter, Importer, Envoyer un fichier | the usual word, unless the product has chosen it |
| les gens | les utilisateurs, les clients, les participants | written register |

Look for the phrase French already has. « Prendre une décision », not « faire une décision ». « Quand le besoin se fait sentir », not « quand il en a besoin » for a tool. « On ne dirait pas que le bouton a réagi », not « on ne sent pas que… ». « Corrige ça », not « arrange ça ».

False friends seen in translated screens: « supporté » for *supported* (« accepté », « pris en charge »), « librairie » for *library* (« bibliothèque »), « éditer » for *edit* (« modifier »), « sauver » for *save* (« enregistrer »), « compléter » for *complete* (« terminer », « remplir »), « adresse invalide » for a typing mistake (« Il manque le @ »), « appliquer » for *apply* to a job (« postuler »).

## Pairs of buttons

| Situation | Act | Way back |
| --- | --- | --- |
| Changes not saved | Quitter sans enregistrer | Continuer la modification |
| Ending a subscription | Résilier l’abonnement | Garder l’abonnement |
| Cancelling a booking | Annuler la réservation | Garder la réservation |
| Removing someone's access | Retirer l’accès | Conserver l’accès |
| A small choice | Appliquer | Annuler |

« Annuler » alone means « ne rien faire » in a dialog. It cannot also mean « résilier » or « annuler la réservation » on the same screen.

## Numbers and agreement

- Zero and one are singular: « 0 place », « 1 place », « 2 places ». Zero often deserves its own sentence: « Il ne reste plus de place ».
- Make the whole phrase agree: « 1 fichier importé », « 2 fichiers importés ». Two complete sentences beat an added « s » or « (s) ».
- « 1er mars », « 14 h 30 », « 1 234,50 € », « 12 % ». Let the code format them.
- Say HT or TTC. A price for a consumer is shown TTC.

## Typography

- Capital on the first word only: « Mes commandes », not « Mes Commandes ». Accents on capitals: « Équipe », « À venir ».
- Non-breaking space (U+00A0) before `:`, inside « » and between a number and its unit. Before `;`, `!` and `?`, a narrow one (U+202F), or U+00A0 everywhere if the font or the project prefers it.
- Follow the way the project writes these spaces: `&nbsp;`, `\u00a0`, a shared function. An ordinary space lets `?` or `€` fall alone on the next line.
- Keep the apostrophe the project uses, `’` or `'`, and never both. `’` is the better one for a new product.
- `…` is one character and touches the word before it. No full stop after a button, a label or a title. A sentence takes one.
- Few exclamation marks: none for an error.

## Length

French is often longer than English, so a button that fits in English may break. Put the real French text on the smallest screen, with text enlarged. To shorten, choose a shorter verb or drop what the title already says. Keep the small words: « Ajouter carte » is a telegram. Do not abbreviate: « Enreg. » is a riddle.

## Last pass

Close the English. Read the screen as if a French colleague had just asked you what it does. Rewrite whole any sentence you would not have said to them in writing. When the user corrects one sentence, look for the same fault in all the others.
