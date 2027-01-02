# Testing a skill

> Read before claiming that a skill works or that a change improved it.

## Contents

- [Does it help?](#does-it-help)
- [Preparing a round](#preparing-a-round)
- [Recording a run](#recording-a-run)
- [Comparing](#comparing)
- [Is the judge awake?](#is-the-judge-awake)
- [Traps in the comparison](#traps-in-the-comparison)
- [Does it trigger?](#does-it-trigger)
- [Does the right one open?](#does-the-right-one-open)
- [Learning from a failure](#learning-from-a-failure)
- [When to stop](#when-to-stop)
- [Report](#report)

## Does it help?

1. **Choose real requests**, three at least for a new skill: an ordinary one, one with a trap, one at the edge. The trap is a fault agents really make here: a contradiction, a missing fact, a rule that conflicts with habit.
2. **Write what a good result must contain**, before seeing any. Separate what can be measured from what is a matter of taste.
3. **Run two separate agents** with the same request, files and model. One receives the path of the skill, the other the path of the old version or nothing. Tell neither what you expect, nor that another exists.
4. **Compare the results**: measure what can be measured with a program, then read or look at the rest. For taste, show both without their names and let the user choose.
5. **Ask each agent** what was unclear, missing or useless.

One run proves little: agents vary. If the difference is small, run again before deciding. If it does not reproduce, say "about equal".

The requests live in `evals/requests.json`:

```json
[
  {
    "name": "two-receipts",
    "request": "sort these, one is a duplicate i think",
    "files": ["files/receipts.zip"],
    "expect": ["The duplicate is named, not deleted"],
    "ask": ["Would you find a receipt quickly in this folder?"]
  }
]
```

`expect` is for what can be verified: a file, a value, a step, a format. `ask` is for a person: clarity, tone, beauty. A request may have both. Never turn a taste into an `expect`, and never add the two into a single score. File paths start from `evals/`.

## Preparing a round

A new skill is compared with nothing, a repaired skill with the version kept by `snapshot` before the first change:

```sh
<tool> prepare path/to/skill --against nothing --model "name of the model" --agent "kind of agent"
<tool> prepare path/to/skill --against before --model "name of the model" --agent "kind of agent" --times 3
```

For a new skill, prepare while the folder still holds only `evals/`. Run the "without" side, write the skill, then run the "with" side in the same round.

```text
skill-work/my-skill/
├── before/my-skill/          old version, never touched
└── round-1/
    ├── plan.json             requests, model, versions
    └── two-receipts/
        ├── with/1/           run.json and result/
        └── without/1/        "before" for a repair
```

This folder is placed outside `skills/`, so that no agent loads a copy as another skill. Each call creates the next round and leaves the earlier ones alone. One round has one model and one kind of agent. For another model, make another round and do not mix the figures.

For each run, start a fresh agent and give it the request as written, the files and the `result/` folder to write in. For the "with" side, add the path of the skill and ask it to follow it. Do not paste the skill into the message: you would no longer test whether it finds its pages.

The skill's `evals/` folder contains the expected answers. Give the tester a copy without it: `<tool> snapshot path/to/skill --to path/to/empty-folder`.

If the runs cannot take place at the same time, do them one after the other in the same conditions, and say so.

## Recording a run

Fill in the `run.json` of each run with what really happened, not with what was planned:

```json
{
  "model": "name of the model",
  "agent": "kind of agent",
  "digest": "the 64 characters printed by <tool> digest, or null without a skill",
  "seconds": 84,
  "tokens": "unknown",
  "checks": [
    { "text": "The duplicate is named, not deleted", "ok": true, "proof": "result/notes.md line 4, 12 files before and after" }
  ]
}
```

`digest` proves which version was used. If it changes during a round, the report refuses the round. Write `"unknown"` for a time or a number of tokens you do not have. Never estimate one.

Whatever a program can check, check with a program. The proof is a file or the output of a command. "The agent says it did it" is not a proof.

## Comparing

```sh
<tool> report path/to/round-1 --lang fr
```

It verifies the runs, then writes `summary.md` and `summary.json` (checks passed, time, tokens, spread, difference), `review.html` for the person, and `key.json`, which says who is A and who is B. `--partial` accepts missing runs and lists them. `--named` shows the names, for a result that needs no judge.

Give the page to the user. It displays texts, images, sounds, videos and web pages without their scripts. A page that needs its scripts or neighbouring files must be opened from the `result/` folder, whose path shows which side it is: copy both somewhere neutral first. The user chooses, comments, and downloads `feedback.json`. Without a browser, show A and B in the conversation in the same order and write down the answers.

Then wait. A skill changed while somebody is judging it is no longer the one they judged.

For taste, a program verifies only size, format, number and whether the files open. Another agent may describe the differences. It does not vote in the user's place. Turn the answers into general rules. Do not copy the winning result into the skill.

## Is the judge awake?

An agent that judges without knowing who made what may still approve everything, or find a fault in each piece to look useful. Test it with the same round:

1. Take a result you know well and damage it in one way that matters: a wrong total, a missing step, a promise the material does not support. Write down the fault, and check that it shows.
2. Slip it among the others, with the same kind of name and the same length. Do not tell the judge that there is a trap, nor how many pieces are good.
3. Also know which pieces are sound: an ordinary one, verified by a program or by the user.
4. Read what the judge says of these pieces before the rest.

Discard the whole verdict if the judge misses the weak piece, or accuses the sound ones of serious faults they do not have. Do not keep the part that suits you: a judge who missed that fault has probably missed others. Rewrite the question more precisely, take a fresh agent and a different trap, and judge again. After two failures, give the pieces to a person.

Say in the report that there was a trap, and whether it was seen. A judge who passes is only awake: on taste, the user still decides. Take the trap out before showing the results or counting the figures.

## Traps in the comparison

- **You wrote the test and the skill.** Your test probably rewards what you thought of. Have someone else provide at least one request.
- **The agent has seen your conversation.** Then you are testing your explanations, not the skill. Start a fresh one.
- **The example in the skill is the example in the test.** Choose another subject.
- **The checker is silent.** It means nothing among its points. It does not mean good.
- **The skill costs more.** Note the time and tokens. Slightly better and four times slower is not always better.

## Does it trigger?

Rereading a description is an opinion. Only trying it is a measure.

The examination: eight to ten requests for this skill, and as many for its neighbours, close enough to hesitate. The user approves it. After that it no longer changes, or two descriptions could not be compared.

In a new session with the skill installed, send each request as it stands and note whether the skill opens. Three times each, or another odd number. Results:

```json
{
  "description": "exactly the one that was loaded",
  "runs": [{ "query": "the request, copied", "opened": [true, true, false] }]
}
```

The tool sets 40 % of the requests aside, always the same ones. Improve the description with the others only:

```sh
<tool> triggers path/to/skill --results tries.json --phase tune --strict
```

This report does not name the requests set aside. When the new description is final, judge both versions on them, once:

```sh
<tool> triggers path/to/old --results old-tries.json --phase choose --strict --out old.json
<tool> triggers path/to/skill --results new-tries.json --phase choose --strict --against old.json
```

`path/to/old` needs the same `evals/triggers.json`. The verdict is "better" only if more requests are handled correctly, without opening less often when it should, or more often when it should not. "Mixed" is a choice for the user. `--strict` requires eight requests of each kind and an odd number of tries, three or more.

Best of all, a separate agent runs the tests, keeps the "choose" report of the old version, and gives the author only the "tune" one. If you did everything yourself, say "the final requests were not independent".

If you cannot run this, say that triggering was not tested.

## Does the right one open?

A skill tried alone can pass and still lose its requests to a neighbour. When several are installed together, examine the folder in one go. Each skill keeps its own `evals/triggers.json`, and the tool puts them together:

```sh
<tool> mix path/to/skills --to path/to/exam
```

It first reports what is wrong with the questions: a skill without requests, a request that two skills claim, a skill that refuses what another gives it. It also lists the descriptions that share their distinctive words. That is a clue about where to look, not a fault.

Settle the questions with `right`, the list of skills that may open. It is optional:

```json
[
  { "query": "note what I planted where", "should_trigger": true, "right": ["plant-diary", "garden-plan"] },
  { "query": "I need more bean seeds", "should_trigger": false, "right": ["seed-order"] },
  { "query": "book a table for tonight", "should_trigger": false, "right": [] }
]
```

Two names: either is accepted. An empty list: none should open. Without `right`, a refused request only proves that this skill stayed closed. Write a few requests that should open none, or an agent that always opens something will look good. Do not add a name to silence a fault: ask the user whether both skills would really do the job.

Then start a fresh agent and give it `for-the-agent/question.md`, nothing else. It holds the names, the descriptions and the requests in a mixed order. Keep `key.json` and the folder of the skills away from it. Save its JSON, repeat with two other fresh agents, and mark the three together:

```sh
<tool> mark path/to/exam --answers one.json --answers two.json --answers three.json --out marks.json
```

- **`diary → plan: 4, and 1 the other way`** means that four requests for the first opened the second. Nearly all in one direction: the second description takes too much, or the first lacks the words people type. In both directions: the limit between the two is not written.
- **`→ none`** is a skill that was not recognised. **`none →`** is one that opens too easily.
- ✗ marks a request missed in half of the tries or more, · one missed less often. The first lines count what was right. `--out` keeps every request with the expected skill and the ones opened.

Correct one pair at a time, in both descriptions, and examine the whole folder again: words that win a request here may lose one elsewhere.

This is an examination on paper. The agent reads all the requests in a row and knows that it must choose. In a real session it has work to do, other skills, and may open none or two. Confirm the pairs that matter in new sessions, as above. The report also shows the requests that `triggers` sets aside. If you rewrite a description from it, they are no longer independent: write new ones for the last comparison, or say so.

## Learning from a failure

Keep everything from the bad run: request, result, messages of the tools, opinion of the user. Compare it with the other side and find the first moment where they part. It tells you where to correct:

- **The wrong page, or none, was open.** The description or a link promised something else. If the promise itself is false, correct the README too.
- **The right page was open, and it did not help.** The step, the default value or the way back was missing, unclear, or contradicted by another line.
- **The agent knew what to do and did it badly.** Exact work belongs in a script. A matter of taste needs a better reason, drawn from what the user said.
- **The skill counted on something absent**: a system, a tool, an ability. Check for it at the start.
- **Neither side could succeed.** The service was down, a fact was missing, or luck was bad. Correct nothing, but keep the run.

If your requests could not have shown this fault, add one that can. Then see [The rule behind the fault](review.md#the-rule-behind-the-fault), and run the earlier cases again. Adding one prohibition for each failure makes a skill that nobody, agent or person, can follow.

## When to stop

Agree on the goal before the first round: "eleven checks out of twelve, no slower than today". Stop when it is reached without loss elsewhere, or when the real results suit the user. Stop too when a round changes nothing visible, or would cost more than the fault.

## Report

Give the requests used, the results side by side, what improved, what did not, and who judged. Mention the number of runs. A small test is worth sharing if it is called a small test.
