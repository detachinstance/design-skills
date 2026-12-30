---
name: detach-ux-writing
description: "Write or review the words inside an interface, in French or English: buttons, titles, labels, help, errors, confirmations, success, empty screens, waiting, notifications, first use, permissions, prices, cookies, cancellation, screen reader text, translation files. Use for: what should this button say, a confusing error, an empty screen to fill, one name per thing, strings to align between languages. Not for articles, web page copy or emails, for deciding the steps of a journey, or for building the form. — FR : Écrire ou relire les textes d’une interface, en français ou en anglais : boutons, titres, champs, erreurs, confirmations, écrans vides, attente, notifications, prix, cookies, résiliation, textes pour lecteur d’écran, fichiers de traduction."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.1.0"
---

# Detach-ux-writing

People read an interface while doing something else. The right words let them act without wondering, and tell them the truth when something goes wrong.

Talk to the user in their language. Write the interface in the language of the product.

Other work goes elsewhere: articles, web page copy and emails to Detach-tone, the order of the steps to Detach-ux, the form itself to Detach-frontend. If those skills are missing, say what lies outside the words and carry on with yours.

## 1. Understand the moment

Read the screen in the code or the picture, the screen before and the screen after. For each text, know:

- who reads it, and what they came to do;
- what they have just done;
- what happens next, in fact: read the function behind the button, the server's answer, the comments;
- what they may lose, and how they may feel: hurried, worried, relieved.

A text that depends on a fact you cannot find gets a visible gap, `[date de fin ?]` or `[support address?]`, and a question at the end. Never invent a feature, a delay, a price, a cause or an address. If the unknown fact would only help, write a sentence that is true without it.

## 2. Follow the words already there

Search the project for the names it uses. Then hold to them:

- **One thing, one name.** If the menu says "Bookings", the button does not say "Reserve", and the email does not say "Order".
- **One act, one verb.** Keep two verbs when there are two acts: "Remove from the list" is not "Delete".
- **One way to address people**, « vous » or « tu », « mon compte » or « votre compte ».

When names disagree, propose a short list and let the user decide: the thing, the name kept, the names dropped, where each appears. Existing rules, such as a style guide or a glossary, win over this skill.

## 3. Write

| Writing | Read |
| --- | --- |
| Any text in French | [French](references/french.md) |
| Any text in English | [English](references/english.md) |
| Buttons, titles, labels, errors, confirmations, success, empty screens, waiting, notifications, first use, permissions | [Each kind of text](references/kinds.md) |
| A price, a paid order, a trial, a cancellation, cookies, personal data | [Money and consent](references/money-and-consent.md) |
| Icons, repeated links, field errors, messages that appear | [Screen readers](references/screen-readers.md) |
| Text in code, JSON, PO or another translation file | [Files](references/files.md) |

Four rules hold everywhere:

1. **Say what is true.** "Sent" means it arrived. "We couldn't confirm" is right when no answer came. No urgency that is not real, no cost shown late, no refusal that mocks the person.
2. **Name the act and its effect.** "Delete 3 photos" rather than "Yes". A person who reads only the title and the buttons should make the right choice.
3. **Give the way out.** A bad moment calls for the next step, not for a joke or three apologies.
4. **Stop when it is clear.** If the screen already says it, remove the text. If a sentence explains a confusing screen, tell the user the screen is the problem.

## 4. Change words, not behaviour

Asked to correct, edit the files in place. Keep keys, variables, tags, plural forms and the code around them. Do not add a condition, move a button or change what it does. Two things are allowed: a wording that makes a glued « s » useless, and a value the screen already displays elsewhere, in the same format. A value that exists but is shown nowhere is a suggestion for the code. When words alone cannot tell the truth, for instance the same message for a refusal and a lost connection, write what fits both and name the change the code needs.

Asked to review or suggest, change nothing and give the table.

## 5. Check

- Read the screen in order, aloud, with the names of the buttons. Then read the title and buttons alone.
- Read each button in every state of the screen: before, during, after a success, after an error. A label that becomes false in one of them must change.
- Try zero, one, two and a thousand, a long name, the longest language on the smallest screen.
- If Node.js 20 is available, run the checker on the files you touched. It changes nothing.

```sh
node <skill folder>/scripts/check-words.mjs src locales
```

It reads HTML, JSX, TSX, Vue, Svelte, JS, TS and JSON translation files. It points at vague buttons, errors with no way out, blame, and one act under two names. In French, it also looks for « tu » mixed with « vous », and for ordinary spaces. Between languages, it finds missing texts and variables. `--help` lists the options. Each remark is a question: open the line, look at the screen, and keep the words when they are right. It cannot see whether a text is true, and it says nothing about PO files.

## 6. Hand over

For a review, or whenever more than a few texts changed:

| Where | Before | After | Why |
| --- | --- | --- | --- |
| `Files.tsx:42` | Are you sure? | Delete "Budget.pdf"? | Names what goes |

With two languages, give one "after" column for each. The most harmful first: false, then blocking, then unclear, then a matter of style. Give "why" in a few words, and say when it is only a preference. No marks out of ten: they measure nothing. Do not list what was already right.

End with what is left: gaps to fill, facts to confirm, names to choose, changes that need code, and what you did not see on a screen.
