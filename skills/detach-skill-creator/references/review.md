# Reviewing and repairing a skill

> Read when an existing skill must be judged or corrected.

## Contents

- [Review](#review): three traces, then the tools, then judgement
- [How serious](#how-serious) and [Report](#report)
- [Repair](#repair) and [The rule behind the fault](#the-rule-behind-the-fault)

## Review

Does this skill keep its promise, and would anyone miss it? Your habits are not a standard. An unusual form becomes a fault only when you can name the damage: it opens at the wrong time, loses a step, varies, wastes reading, or breaks elsewhere.

Read `SKILL.md` to the end first, then the files its links lead to.

### Three traces

Follow these by hand **before** running any checker, which would tell you where to look. For several skills, do it for each. `skill-tool.mjs clues path/to/skill` gives starting points: places that mention keys, network, deletion, sending. For each trace write what you saw and where, or "not concerned, because…". Having read a page is not having seen it work.

**The promise.** Take the first sentence of the description and look for the script or instruction that fulfils it. Do the README and the repository promise the same, task first, brand names only where they inform? Does the skill do anything it does not announce? If an archive, fingerprints or automatic tests are delivered with it, do they match these files, and do the tests start where they really live?

**A key**, if the user must supply one. Start from the user's hands: which exact command or screen receives it? "Configure your key" is not an answer. Follow it to the program that spends it, for every task that needs one. Then try it absent, refused, and with one of two missing. If a built-in tool could do the job, the skill must begin with that one and let the user choose the paid way. See [Access keys](keys.md).

**A change**, if the skill alters many things, deletes or spends. Give it a bad list: nothing may be written. Change the list after the agreement: it must ask again. Interrupt it: it must resume without doing anything twice. See [Risky actions](risky-actions.md).

### Tools, then judgement

Run `check-skill.mjs path/to/skill --deep`, with `--public` if it is shared. A finding is a place to open, not a verdict: a service may be named without being required, and a template is supposed to have blanks. Silence is not a verdict either.

Then imagine three people.

- **Someone who types a request.** Which neighbouring request would open the skill by mistake? Is the first use prepared, except for what needs a yes? Do they learn at each stage what they can ask next? Can they correct a detail without starting again? Would they notice if the skill disappeared?
- **A modest agent with only `SKILL.md`.** Does it find the job, the order and the end? Is it guided by reasons, or by the details of an old example? Must it remember what a script should do? Does it meet the same rule twice, or a page without a door?
- **A stranger on another computer.** What do they get, need and risk, according to the README? What happens with another system, another agent, a second run? Is there a comparison, or only the author's word?

## How serious

Ask what happens if nobody corrects it.

- **Blocking**: someone loses data, a key or money, or cannot finish the main task. Nothing is published before it is corrected.
- **Important**: an ordinary user meets it. Correct it in this repair.
- **Minor**: only maintenance or reading suffers. It may wait.

What you suspect without having seen it is "not verified", outside this scale. An empty level is good news: do not fill it. A phrase you would have written differently is not a finding.

## Report

Verdict first, in one sentence. Then the faults, the worst first, each told so that somebody else can act:

> **Important. The second run doubles every line.** `scripts/add.mjs:31`, seen by running it twice on the same file. People who correct a typing mistake get a wrong total. Nothing records what was already added. Smallest correction: skip known numbers. Proof: a test that runs the command twice.

After the faults, separately: choices you would defend although they are unusual, and risks nobody has tried. Close with what to keep, which correction must come first, what you ran and did not run, and what only the user can decide.

Then stop. The report stays outside the skill's folder.

## Repair

A repair needs its own agreement, and covers what was agreed. List the rest with its consequences. A new permission or service, a deletion or a new purpose means asking again.

**Before touching anything**, see whether the user has unfinished changes, and leave them alone. Reproduce the fault with the original request. If you will compare, if the user wants it, or if git could not give the old version back, run `skill-tool.mjs snapshot path/to/skill` now: made after the first change, a copy proves nothing. It leaves `evals/` out.

**While correcting**, start with what blocks. Go to where the fault is born, with [Learning from a failure](testing.md#learning-from-a-failure): a default value, a script, an unclear reason. Exact work receives a script and a test, judgement receives a better reason. Leave the name, the sound files and the structure in place. A minor point is touched only if this request concerns it.

**Afterwards**, run the case that failed, an ordinary case and the scripts' tests. Even a changed sentence can make an archive or a list of fingerprints out of date: renew them and run the repository's own checks. Compare with the old version if you will claim an improvement.

## The rule behind the fault

A repair tends to describe the last accident. Suppose a skill for menus printed a long dish name over its price. The first idea is:

> Never exceed 28 characters for a dish.

The accident shows through: 28 was the width of that menu, and the rule spoils a poster. So ask what would also hold for a price list and a phone screen:

> A name may take a second line. The price stays on the first. Check with the longest name.

This one says when it applies and names no culprit. Now test it where it was not born, on a document that played no part in writing it. Success on the menu only shows that the menu is repaired.

Beware also of the examiner. Adding "look at long dish names" to a reviewer's instructions guarantees that it will find them, and tells you nothing. Give it the general question.

The same goes for a new check in a script: try it through the command people type, on a file it must catch and on one it must leave alone.
