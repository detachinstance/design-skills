# Each kind of text

> Read when writing a button, a title, a label, an error, a confirmation, a success message, an empty screen, a wait, a notification, a first use or a permission request.

French and English examples are written separately. They show a way of thinking, not strings to paste: the facts come from the product.

## Titles

A title says where people are or what they are deciding. « Vos factures », "Choose a delivery day". On a dialog, it carries the whole question. A page title in the browser tab puts the page name before the product name.

## Buttons and links

- A button says what happens when it is pressed: verb, and object when the screen leaves a doubt. « Envoyer la demande », "Pay €24".
- It matches the next screen. After "Choose a seat", people expect seats.
- One word is enough when nothing else is possible: « Fermer », "Search".
- "OK" suits a message that only needs to be acknowledged. "Close" is often clearer.
- "Continue" suits the middle of a series of steps. The last step names the act.
- While it works, the button says so: « Envoi… », "Saving…".
- A link names its destination. "Learn more" repeated five times says nothing in a list of links: « Voir les tarifs », "How refunds work".
- Warn about a surprise: a file with its format and size, another application, an email that opens.

## Two buttons facing each other

Both must make sense alone. The danger is « Annuler » or "Cancel" beside the cancelling of something.

| Question | Act | Way back |
| --- | --- | --- |
| Annuler la réservation du 12 mai ? | Annuler la réservation | Garder la réservation |
| Leave without saving? | Leave without saving | Keep editing |

If the dialog stays open after the act, « Garder la réservation » becomes false. Ask for the buttons to change in the code. Until they do, « Fermer » is weaker but true in both states.

« Oui / Non » or "Yes / No" is acceptable for a plain fact in a form ("Do you have a car?"), not for a choice with consequences.

## Labels, help and examples

- The label names the information in the words people use for it: « Numéro de commande », not « Identifiant de transaction ».
- Help sits near the field and answers a likely question: where to find it, what it is for, which format. No question, no help.
- An example inside the field vanishes at the first letter, so it never holds a rule or replaces the label.
- Say which fields are optional when most are required, or the reverse.
- A switch or a checkbox describes the state when on: « Recevoir un e-mail à chaque réponse ». Never "Do not disable…".
- Ask for a delicate piece of information with its reason: "Phone, in case the driver can't find you".

## Errors

Say what happened, then what to do. Add the cause only if you know it and it helps.

| What the code knows | What to write |
| --- | --- |
| A field is empty or wrong | What to enter, beside the field: « Indiquez une date après le 3 mai. » |
| The server refused | The reason, and what can change: "This code has expired. Ask for a new one." |
| No answer came | That the result is unknown, and how to check: « Nous n’avons pas reçu de confirmation. Vérifiez vos réservations avant de réessayer. » |
| It is our fault | That it is ours, what is safe, when or how to try again |
| No permission | Who can give it |
| Not found | What is missing, and where to go from here |

- Read the code before choosing the row. A single `catch` often mixes "refused" and "no answer": do not write "failed" for both.
- Advise a new attempt only if it can work and cannot do the act twice.
- Reassure with facts: "Your draft is saved". Check that it is.
- For a sign-in, do not reveal whether the address exists. The same sentence serves both cases.
- A code for support comes last, after the human sentence.
- "An error occurred" is honest when nothing more is known. It still needs a next step.

## Before something that cannot be taken back

First ask whether a confirmation is needed: if the act can be undone, an Undo after it is better. If it is needed:

1. the title names the act and the thing: « Supprimer le projet Lunes ? »
2. the text says what goes, for whom, from when, and whether it can come back;
3. the buttons name the two outcomes.

"This can't be undone" must be true. If a copy is kept for some days, say so and say how to get it.

## Success

Say what is now true, and what comes next if something does. « Votre demande est enregistrée. Vous recevrez la réponse par e-mail. » Received is not accepted, and saved here is not shared. When the screen shows the result, a message may be useless.

## Empty screens

There are several, and they do not share a text:

- **Nothing yet**: what will appear here, and the first act. "Invoices you send appear here."
- **Nothing found**: what was searched, how to widen it.
- **All done**: say it, and stop.
- **It did not load**: an error, never "no results".
- **No access**: what is hidden, and whom to ask.

## Waiting

A short wait needs no words. When it can be noticed, name what is being done. For a long wait, say whether people can leave and where the result will be. Give a duration or a percentage only if the program measures it.

## Notifications

One notification, one fact, understood without opening the app: who, what, which one. « Lina a répondu à votre question sur le devis ». Do not show private content on a locked screen without having thought about it. Do not hint at news to force a visit ("Something happened!").

## First use

Get people to their first result and explain on the way. One idea per screen, with an act rather than praise. Let them skip, and say where to find the help again.

## Permissions

Before the system asks, say what for, at the moment it is useful: « Activez la caméra pour lire le code du billet. » Say what still works without it. The refusal is neutral: « Plus tard » or "Not now" if you will ask again, « Non merci » or "No thanks" if you won't. After a refusal, explain where to change it, for the right system.
