---
name: detach-taste
description: "Turn the corrections the user made during a session (design, wording, code habits, way of working) into lasting rules with their reason, and write them, once agreed, in the file the next agent reads. Use when someone says to remember their corrections, is tired of repeating the same remark, or wants old rules tidied up. Not for fixing the work itself, inventing a style guide or summing up a session. — FR : Transformer les corrections faites pendant une séance (design, textes, code, façon de travailler) en règles durables, avec leur raison, inscrites après accord là où le prochain agent les lira : « retiens mes corrections », « je te l’ai déjà dit », règles à trier. Pas pour corriger le travail, inventer une charte ou résumer une séance."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.1.0"
---

# Detach-taste

The user corrected you today so that the work would be right. Without a trace, they will correct the next agent in the same way. Leave that trace: few rules, faithful to the user, in a file that will really be read.

You write rules here, nothing else. A fault you notice in the work on the way is reported, not fixed.

Answer in the user's language. Write each rule in the language of the file that receives it.

## What must hold

- **Every rule starts from the user.** You can point to their sentence, their edit or their choice. Good practice that nobody asked for stays out, even if it is right: it would mix your taste with theirs, and they could no longer trust the file.
- **A reason belongs to the user too.** If they gave one, use it. If not, suggest one, call it a guess, and ask. An agent stretches a rule by its reason, so a false reason spoils cases nobody has seen yet.
- **Nothing is written before the user has answered the proposal.** "Remember my corrections" asks for the proposal; it does not approve rules they have not read. One exception: a rule they dictate themselves, with the order to write it in this project ("add to the guide: no exclamation marks"). Write that one, and say where. "Same on all my projects" is a wish, not that order: propose it.
- **What was said in the session is private.** Evidence is shown to the user in the conversation. Names, clients, addresses and keys do not go into a rule.

## 1. Collect

Go through the session from its first message to its last, then look at the files. Note for each correction what you had done, what the user wanted, and their exact words or their edit.

| What happened | What to keep |
| --- | --- |
| They said it: "no, not like that" | The remark, and the reason if there is one |
| They changed your file themselves, perhaps without a word | The difference between your version and theirs |
| They pushed the same way several times: "smaller", "still too big" | The value they accepted, and how far it was from your first one |
| They refused, undid or chose another version | What they turned down. The reason is often missing: ask. "Remove that" may aim at the thing itself, or at your adding what nobody had requested |
| They kept something you doubted | The choice, so that nobody "repairs" it |
| They corrected how you work: questions, length, order, tools | The habit they expect |

For edits made in the files, read [Finding corrections](references/finding.md) first: a difference may also come from you, from another person or from a formatting tool. The same page covers a session that was shortened, and earlier sessions, which you open only if the user asks and says which.

If you can read nothing but this conversation, work from it and say so in one line.

## 2. Sort

Read the rules that exist before judging: `AGENTS.md`, `CLAUDE.md`, and the design, writing or contribution guides they mention. Then give each correction one outcome.

- **Leave.** It only served this task: a changed date, a fault in the code, a fact you did not know, something hidden for one meeting. Test: would it be wrong, or useless, in next month's work?
- **Clarify.** A rule already says it, and it was not followed. A second copy will not help. Find out why it failed: too vague, no example, buried, or in a file that is never loaded. Repair that.
- **Decide.** It goes against an existing rule. Show both sentences and recommend one. The answer may be an exception rather than a replacement. The user chooses.
- **Add to the project.** The normal case.
- **Add everywhere.** Only if the user said so, or if it is about how you work with them and they confirm. If in doubt, propose the project.

Several remarks with one cause make one rule.

Check also that these files are really loaded. If a guide or a file of rules is out of reach, the line that repairs the path is the one item you may propose without a remark from the user. It goes first, since the other rules depend on it.

A mistake that a machine can see deserves a machine: a forbidden word, a raw colour where a variable exists, a banned package. Propose the check that suits the project's own tools, with a short rule beside it for the reason. See [Checks](references/placing.md#checks).

## 3. Write the rule

Say what to do, on what, and why, in one or two sentences. Name the kind of thing, not today's page.

Then try it on two tasks you imagine:

1. **Another task, another component, same taste.** Would an agent who reads only this rule get it right? If not, it is too narrow or too vague.
2. **A task that looks similar, where the user would not want it.** Does the rule stay out of the way? If not, it is too wide: name its limit.

Example. The user cut "Your request has been successfully submitted!" down to "Sent."

- Too narrow: "The contact form says 'Sent.'"
- Too wide: "Keep all texts to one word."
- Right: "Confirmation messages state the result in a word or two, without praise or exclamation mark."

First trial: a file has been saved, and the message is "Saved." Second trial: an error message still has room to explain what to do.

One remark on one object is thin evidence for a wide rule. Say what you extended, and ask if the user means it. Keep a preference as a preference: "never" is for what they refused outright.

## 4. Propose, then stop

Read [Where rules live](references/placing.md) to choose each place. Then show one numbered list, short enough to answer from a phone. The numbers do not change for the rest of the conversation; a new idea takes the next free number.

```text
2 rules to add, 1 to clarify, 1 for you to decide, 2 left out.

1. Confirmation messages state the result in a word or two, without praise or exclamation mark.
   You: "just 'Sent.', we're not throwing a party"
   Why: you find the praise out of place.
   Goes in: WRITING.md, Messages. New.

2. Side panels open from the right.
   You: chose version B over A.
   Why? My guess: the list stays visible. Is that it?
   Goes in: DESIGN.md, Panels. New.

3. To clarify. You: "no jargon, I've said it before"
   WRITING.md, Tone. Before: "Be clear."
   After: "Use the customer's words: 'order number', not 'transaction ID'."

4. To decide. DESIGN.md says "Icons always have a label". You removed the labels in the toolbar.
   I suggest an exception: toolbars show icons alone, with the name on hover.

Left out: the new opening time (this page only), the broken link (a fault).

Answer for example: "keep 1 and 3, change 2: …, 4 yes".
```

Each item needs its evidence, its reason with its owner, its place, and whether it is new or changes an existing line. For a changed line, show the old and the new wording. For a check, say what it would catch today; find out by reading, without installing it.

Put the strongest first. When most items go to the same file, name it once at the top. Beyond about eight, group or drop: a list nobody reads gets a "yes to all" that means nothing. If there is nothing worth keeping, say so and stop. That is a normal end.

Then wait. No file has changed at this point.

## 5. Write what was accepted

- Only the numbers accepted, in the wording accepted. Silence about a number is not a yes: leave it and mention it. A guess they did not confirm is left out of the rule, which can stand without a reason. If they accept the rule and correct the reason, use theirs.
- In the project's existing place for such rules, beside those on the same subject.
- Merge. Change the line that exists rather than adding one next to it.
- If the line that repairs the path was refused, say which rules may not be read.
- A file outside the project, such as the user's own instructions for all projects, is touched only if the item they accepted named that file.
- Do not commit unless asked.

Finish with the difference, file by file, and what was left undone.

## Tidying old rules

When the user asks for it, or when they say the rules are no longer followed, use [Tidying](references/tidying.md). The same agreement applies: a numbered proposal, an answer, then the changes.
