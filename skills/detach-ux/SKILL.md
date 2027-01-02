---
name: detach-ux
description: "Find the simplest way for people to finish a task in a website or app, before the screens are built or when a journey goes wrong. Use for: a new flow, a shorter sign-up or checkout, where people get stuck, errors and lost work, a full critique with a score, a journey to save and try again after a change, how other products do it. Not for colours, layout or code fixes that are already decided. — FR : Trouver le chemin le plus simple pour accomplir une tâche sur un site ou dans une application : nouveau parcours, inscription ou commande à raccourcir, blocages, erreurs, travail perdu, critique complète avec une note, parcours à enregistrer et à refaire après un changement, étude d’autres produits."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.5.0"
---

# Detach-ux

People come to get something done. A good journey asks them only for the decisions that are truly theirs, and lets them carry on when something goes wrong.

This skill decides what happens and in which order. It does not draw the screens or write the code: that is the work of a skill such as Detach-ui or Detach-frontend, or of the project's own method. Answer in the user's language; write interface words in the product's language.

## Choose the job

| Request | Start | Stop at |
| --- | --- | --- |
| A new feature or a simpler journey | [The last scene](#1-write-the-last-scene), then [today's path](#2-look-at-todays-path) | One recommended journey, ready to build |
| "What's wrong with this?" | [Walk through it](references/walkthrough.md) from the real entrance | Up to three problems with evidence, nothing changed |
| A critique, a full review, a score, "better than last time?" | [Full critique](references/critique.md), with two or three [visitors](references/visitors.md) | Every problem in order, a score, a page to tick when there are several, nothing changed |
| "Is it fixed?" | [Walk through it](references/walkthrough.md) with the same start, data and actions | A verdict for each earlier problem |
| "Save this journey", "try it again" | [Saved journeys](references/saved-journeys.md) | One result compared with the last try, and a stop before anything that commits |
| "How do others do it?" | [See how others do it](references/study-others.md) | One answer for this product, with its sources |
| Screens that work | Settle the journey first, with one of the rows above | A [hand-over](references/hand-over.md) to whoever builds |
| One small decision | The part of this page it touches | The answer and its effect on the next step |

Follow the steps below in your head. The user gets the form they asked for, and it rarely needs a heading for each step.

## Design a journey

### 1. Write the last scene

Before any step, describe the end in one sentence: who sees what, where, and how they know it is done. "Lina sees her place confirmed for 12 March, and the email is in her inbox."

If someone else takes over, such as a colleague, a client or a warehouse, start from what they must receive and work backwards.

The journey stops there. After it, only say how to check the result, change it or find it again. An account to create or a friend to invite belongs to another request.

Separate what the product can do today from what your idea needs. Name each missing capability and what remains possible without it. A part the team has not opened yet is not a fault: do not design it, do not list it.

### 2. Look at today's path

- **The product exists**: follow the path yourself from the real entrance before you change it. Note where you hesitate, what you expected, and what it cost. [Walk through a journey](references/walkthrough.md) explains how.
- **The feature is new**: look at how people manage today, with a message, a spreadsheet or a phone call, and at the habits the neighbouring screens have already given them. If the user wants examples, or if people do this elsewhere every day, [see how others do it](references/study-others.md).
- **Something is missing**: write the assumption that would change your answer if it were wrong, and continue.

### 3. List the decisions

Now forget the current screens. Write only what this person must decide or provide to reach the last scene. For each item, ask in this order:

1. Can the product already know it, or carry it over from another page? Do not ask.
2. Can it be corrected later without harm? Choose a sensible default and show it.
3. Is it needed for this result, or only useful to the company? If only useful, ask after the last scene, or never.
4. Does it change the price, the result, the commitment, the recipient or something that cannot be undone? Keep it, and make it visible.

Compare with today's path and cross out what is there only by habit: a second confirmation, a code to copy from another page, a summary of what was just typed. A step stays if its absence would change the result or add a risk.

Fewer steps is not the goal: one crowded screen can be harder than three clear ones. Put a step back if removing it makes people remember, guess, or lose the way back.

### 4. Put each decision where it can be made

- Show what is needed to decide next to the choice: price, date, what is included, what differs.
- Offer few options, and mark the one that suits most people when you have a reason to.
- Use the words people already use in the product. Keep one name for one thing on every screen.
- Ask for the difficult thing once people know why they need it.
- State the conditions before the effort: a document to have ready, a deadline, a region not covered.

If the screen holds long lists, many actions or an editor, read [Busy screens](references/busy-screens.md).

### 5. Warn before the consequence

Before each action, people must be able to tell what it touches and when it takes effect. If it can really be undone, do it at once and offer the way back. If it costs a lot or cannot be undone, show the item, the extent and the effect first, then a button that names the action. The harder the way back, the more deliberate the gesture.

Say only what is true at that moment: "received" is not "done", and "saved on this device" is not "your team can see it".

### 6. Let people carry on

Find the step where people have invested most, then read [Difficult moments](references/difficult-moments.md) for the situations that can really happen there: refusal, no answer, going back, an expired session, an update, a mistake noticed late, someone else changing the same thing.

For each, answer three questions where the problem appears: where do I start again, what was kept, did it take effect?

A small, harmless task needs none of this. Say so and move on.

### 7. Try to break it

Walk your own journey as four people: one in a hurry who reads only buttons, one who made a wrong choice two steps ago, one who comes back tomorrow on a phone, and one who cannot use a mouse. Change the journey, not the instructions, when one of them is lost.

If it commits people to something, such as a subscription or a consent, walk the way out too, and count both: [Go both ways](references/walkthrough.md#go-both-ways).

Then return to the last scene. Remove every step, button, sketch, branch or recovery that goes past it.

## Deliver

Give only what changes a decision. The answer takes one of these forms.

**A journey**, in this order:

1. **The last scene**, in one sentence.
2. **The recommended path**: numbered steps. For each, what people see, what they decide, and what the product does. Put the main compromise and the way out of trouble next to the step they belong to.
3. **What it depends on**: capabilities to build, questions only the user can answer, and assumptions to check.

Write the exact words of a button or message when a wrong word would mislead. Compare several journeys only if the user asks, or if a real trade-off needs a decision. Give them all the same last scene, then compare what each one costs people and the situation where each fails most easily. Two versions that differ only in appearance are one journey.

**A review**: the verdict, then three problems at most. See [Walk through a journey](references/walkthrough.md#report).

**A full critique**: the verdict, the score, what to fix first, then the page with the board and the plan. See [Full critique](references/critique.md#report).

**A verification**: one verdict for each earlier problem, with what you saw this time. See [Check a past problem](references/walkthrough.md#check-a-past-problem).

**A hand-over**, when the screens will be built: the path, the exact words, the expected results, what is still open, and the list of claims the interface will make. See [Hand over](references/hand-over.md).

Do not promise a gain you have not measured. "Two fields fewer" is a fact only if you counted both paths. "Fewer people will give up" is a hypothesis.
