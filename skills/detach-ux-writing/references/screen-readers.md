# Screen readers

> Read when writing the name of an icon, a link, a field error, a message that appears, or the description of a picture.

Checked against [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and the French [RGAA](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/) in December 2026. Words are one part of accessibility: contrast, keyboard and structure need their own check.

## Names

| Element | What the words must do | Reference |
| --- | --- | --- |
| Link | Tell its purpose, alone or with its sentence, list item or cell | WCAG 2.4.4 (A), RGAA 6.1 |
| Button | Tell what it does | WCAG 4.1.2 (A), RGAA 11.9 |
| Button or link with visible text and an `aria-label` | Keep the visible words in the spoken name, best at the start | WCAG 2.5.3 (A) |
| Title and label | Describe the subject or the purpose | WCAG 2.4.6 (AA) |
| Same function on several pages | Keep the same name | WCAG 3.2.4 (AA) |
| Passage in another language | Carry its `lang` | WCAG 3.1.2 (AA), RGAA 8.7 |

- An icon alone is named by its act, not its drawing: « Rechercher », not « Loupe ». The name says neither "button" nor "link": the reader adds it.
- Several identical buttons in a list need the item: visible « Modifier », spoken « Modifier l’adresse de livraison ».
- Someone who controls the computer by voice says what they see. "Send" on screen with "Submit form" as spoken name does not answer to "click Send".
- A button that switches between two states either changes its name or announces its state. Not both: "Mute, pressed" is clear, "Unmute, pressed" is not.
- Do not point by place or colour alone: "the green button on the right" becomes "Confirm".

## Fields and errors

- A visible label for every field, and the instructions before it is filled in ([WCAG 3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), RGAA 11.1 and 11.2).
- The error names the field in text and says how to correct it when that is known ([WCAG 3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) and [3.3.3](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html), RGAA 11.10 and 11.11). A red border is not a message.
- The message is tied to its field in the code with `aria-describedby`. If it is not, report it: it is more than a change of words.
- In a summary at the top, each error must make sense away from its field: « Date de naissance : indiquez l’année en quatre chiffres. »
- Before a legal or financial commitment, or the deletion of data, people can check, correct, confirm or undo ([WCAG 3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html), AA).

## Messages that appear

- A result, a wait or an error shown without moving the focus must reach the screen reader through its role: `status` for news, `alert` for an urgent problem ([WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), AA, RGAA 7.5).
- Write it to be understood when heard alone: « 12 résultats pour “lampe” », not « 12 ».
- Do not announce each second of a wait. The start and the end are enough.

## Pictures

- Describe what the picture brings here: the figure of a chart, the state of a product. Not "image of".
- A decorative picture has an empty `alt=""`. So does an icon beside a text that says the same thing.
- A picture used as a link is named by its destination.
