---
name: detach-skill-creator
description: "Create, review, repair, publish or sell a skill for coding agents, and find out whether it really helps. Use when someone wants to turn a repeated task into a skill, asks why a skill does not trigger or gives poor results, why the wrong one of several opens, wants an existing skill reviewed, or prepares one for sharing or sale. Not for doing the task the skill is about, or for a one-off prompt. — FR : Créer, relire, réparer, publier ou vendre un skill pour agent de code, et vérifier qu’il aide vraiment : tâche répétée à transformer en skill, skill qui ne se déclenche pas, mauvais skill qui s’ouvre parmi plusieurs, préparation au partage. Pas pour faire la tâche elle-même."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.3.0"
---

# Detach-skill-creator

A skill is worth its place if an agent does the job better with it than without. Everything here serves that comparison. Treat the skill as a small product: easy to start, steady in use, possible to check, honest about where it works.

Answer in the user's language.

## Choose the job

Start from what the user has in hand.

- **A task, no skill yet.** Create it with the seven steps below.
- **A skill, and a question about it.** Review it with [Review and repair](references/review.md). Reading only: no edit, no copy, no archive. The work ends with the report, even if the corrections look easy.
- **A skill, and a fault to correct.** Same page, second half. Work in the existing folder, not from a new skeleton. After a review, a yes to the repairs starts here from the beginning.
- **A skill that works, and other people who could use it.** [Publishing](references/publishing.md), and [Selling](references/selling.md) if money is involved. Nothing goes online without agreement.

Read an existing `SKILL.md` completely before judging it, then only the pages that concern the question.

## Who has the last word

On exact facts, a program: run it rather than count by eye. On taste, and on anything with consequences, the user. On whether the skill is understood, a separate agent that receives the request and the skill but has not seen this conversation. The rest is your judgement: value, limits, structure, exceptions.

Ask the user only when the answer changes the result, needs a new permission or service, or may overwrite something. Put all the questions in one message.

The commands below use `<tool>` for `node <this skill's folder>/scripts/skill-tool.mjs`. They need Node.js 20 and nothing else. `--help` lists every option.

## 1. Decide whether it should exist

Ask for one real example, or take it from the conversation: the request, the result obtained, what was wrong with it.

Create a skill when the task comes back, and the agent lacks something: a method, a rule of the house, a tool, a check. Do not create one when the agent already does it well, when it is a single task, or when two lines in the project's instructions would do. Say so plainly.

[Product](references/product.md) gives the questions to settle before writing: people, result, limits, risks, first use.

## 2. Collect requests before writing

Two lists, two uses:

- `evals/triggers.json`: requests that should open the skill, in the words real users would type (short, vague, with a typing mistake, in the languages they use), and as many that look similar but belong elsewhere. With several skills installed together, say where these belong: [Does the right one open?](references/testing.md#does-the-right-one-open)
- `evals/requests.json`: at least three complete tasks, with what a good result must contain. An ordinary one, one with a trap, one at the edge.

If the user always repeats the same corrections, those are the rules. Note each one with its reason. If two collide in a real case, choose the reading that loses least and tell the user.

For a folder to start from, show the preview, then run it without `--dry-run`:

```sh
<tool> new my-skill --in path/to/skills --description "What it does. Use when… Not for…" --parts evals --dry-run
```

Add `--public` for a README and `--version 0.1.0` for a version. Ask for `references`, `scripts` or `assets` only when there is something to put in them.

## 3. See what the agent does without it

Give the complete tasks to an agent **without** the skill and keep the results. They show what to write: only what was missing. If you write the rules first, you will never know which were needed.

[Testing](references/testing.md) explains how to prepare the folders and what each run records.

## 4. Write

Follow [Writing](references/writing.md). In brief:

- `SKILL.md` holds the path and the decisions. Pages in `references/` hold what only some requests need. `scripts/` holds what a program does more reliably.
- The description says what it does, when to use it, and when not to. It is the only part an agent sees before choosing.
- Explain why a rule exists when it is not obvious. An agent that knows the reason handles the case you did not foresee.
- A rule must hold for the next task too. Names, sizes and sentences taken from one example do not belong in it.
- Your own work, or work whose licence allows it. Inspiration from another skill is fine. Its text and code stay under its author's licence, and a translation or a rewording is still its text.
- The skill does what its description announces, nothing hidden: no unexpected access, no data sent without saying so.

Open these when the case arises:

| Case | Page |
| --- | --- |
| First use, several stages, a long result, a page where the user adjusts settings | [Product](references/product.md) |
| When to split a page, how long, how to serve a smaller model | [Structure](references/structure.md) |
| Many files changed at once, deletion, costly or irreversible action | [Risky actions](references/risky-actions.md) |
| Several agents or systems, settings, software to find | [Compatibility](references/compatibility.md) |
| The skill calls a service that needs an access key | [Access keys](references/keys.md) |

## 5. Check the files

```sh
node <this skill's folder>/scripts/check-skill.mjs path/to/skill
```

It checks the header, links, forgotten files, personal paths, secrets, and length. Before delivery, add `--deep`: repeated paragraphs, pages out of reach, keys written in settings, test requests, dependence on one agent. Add `--simple` if smaller models will use the skill, `--public` if it will be shared.

✗ must be corrected. · deserves a look, and may be right as it is. Run every command the skill quotes, from a copy installed elsewhere.

## 6. Prove it helps

Follow [Testing](references/testing.md): the same request, two separate agents, one with the skill and one without. For a repair, one with the old version.

```sh
<tool> prepare path/to/skill --against nothing --model "the model" --agent "the kind of agent"
<tool> report path/to/skill-work/my-skill/round-1
```

`report` writes the figures and `review.html`, where the user compares the results without knowing which is which. Show it, then wait for the answers before changing the skill again.

If an agent judges, slip in one piece you know to be weak: a judge that misses it is not counted ([Is the judge awake?](references/testing.md#is-the-judge-awake)). Look at the results before reading the agents' explanations. If you cannot tell which is which, the skill does not help yet, however good its text.

If you cannot start separate agents, say so, deliver the skill as "not proven", and give the user two requests to try in two new sessions, one with the skill and one without.

If the skill lives among others, or the wrong one opens, examine the whole folder: `<tool> mix path/to/skills --to path/to/exam` writes one question for a separate agent, and `<tool> mark` says which pairs are confused and in which direction. The method is in [Does the right one open?](references/testing.md#does-the-right-one-open).

Ask the agent that used the skill what was unclear or missing. Its answer is often the best list of corrections. Correct the rule behind the fault, not the single example.

A small correction with a known cause does not need a full round. Reproduce the fault, correct it, and run one ordinary task again.

## 7. Hand over

Say what the skill does, where it is, how to call it, what the comparison showed, on which systems and agents it was tried, and what was not tested. Then propose publishing, and wait for the answer.

Before you call it finished, look for what is easily left out:

- a proof, or the plain statement that there is none;
- the checker's ✗, all corrected;
- in a review, the line between faults and choices, and a folder that has not changed;
- in a repair, the three traces of the review page written down, serious faults corrected or accepted by the user, and earlier cases tried again;
- after publishing, an installation from the public address;
- in a plan for sale, the answer to "can this be sold?", and each part of the way from discovery to update.
