---
name: detach-design-system
description: "Review the design system of a web or mobile project: colours, sizes, fonts and spaces used by name, consistent components, documentation, dark mode, readiness for coding agents. Scores it out of 100, line by line, then makes the repairs the user chooses. Also checks code against WCAG, EN 301 549, RGAA and other European accessibility rules, compares it with a Figma file through MCP, writes component pages, creates a first small system from existing CSS, and checks pull requests. Not for inventing a visual style, building one component or fixing a bug. — FR : Évaluer le design system d’un projet web ou mobile, avec une note sur 100 expliquée et les réparations par ordre d’intérêt. Aussi pour contrôler l’accessibilité (WCAG, RGAA, règles européennes), comparer Figma et le code, documenter les composants, créer un premier système à partir du CSS, ou contrôler chaque pull request."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.4.0"
---

# Detach-design-system

A design system is worth something when people use it instead of writing values and components again. This skill finds where they do not, says what it costs, and repairs it in the order that helps most.

Answer in the user's language. In the commands, `<skill>` is the folder of this file. The script needs Node.js 20 and nothing else. It reads files as text, on this computer, and changes nothing. It knows the web (CSS, Sass, Less, HTML, React, Vue, Svelte, Astro, Angular, Lit, Tailwind, server templates) and mobile (Swift, Kotlin, Flutter, React Native, Android resources). What it reads in each is in [The scale](references/scale.md).

## Choose the job

| The user wants | Do |
| --- | --- |
| A score, a review, "what should we fix?" | Steps 1 to 4. No file of the project changes |
| Repairs, already chosen or after a review | Step 5 |
| A system, and there is none | [A first system](references/first-system.md) |
| Documentation for components, "make it ready for coding agents" | Step 1, then [Component pages](references/component-pages.md). No score |
| A check on each pull request | [Pull requests](references/pull-requests.md) |
| An agent corrected after each edit | [Each edit](references/each-edit.md) |
| An accessibility check of the system or of the code: WCAG, RGAA, the law of a country | [Accessibility rules](references/accessibility.md). No score |
| A Figma file studied, or compared with the code | [Working from Figma](references/figma.md). No score |
| The conclusions of any review, on one page | [The board and the plan](references/board.md) |
| One precise question ("which colours have no dark value?") | Step 1, then answer that question only, without a score |

## 1. Run the script

```sh
node <skill>/scripts/check-system.mjs path/to/project
```

It exits with 1 when it finds faults: that is a result, not a failure. `--all` prints every finding, and `--json` gives them to a program. `--exclude <path>` leaves out a folder that is not part of the product, such as old experiments. Say what you excluded.

The first line says what was read. Are names or components missing from it? Look at the notes at the end, and at "What the script cannot read" in [The scale](references/scale.md), before trusting the figures.

If it says "No design system yet", there is no score. Go to [A first system](references/first-system.md).

## 2. Check the findings

A script reads text. It does not know why a value was written. Open the place of each fault that you will put in the report's first repairs, and a few of the others. Look for:

- a value that is the same by chance: a 16 px corner is not a 16 px space;
- a difference that is wanted, such as a printed sheet that stays cream in dark mode;
- a file that is not part of the product.

If a finding is wrong, leave it out of your list and say so. To remove it from the score, the project needs a comment with a reason on the line or just above, `/* design-ok: always cream, like paper */`: suggest it, since it changes a file.

## 3. Examine what a script cannot judge

Five lines of the scale, 37 points, need you: consistency between components, keyboard and screen reader, truth of the documentation, names by role, and eight questions asked to an agent. Follow [Examining](references/examining.md), which also lists the gaps: what an agent will have to invent because the system says nothing. If there is a `.storybook` folder, read [Storybook](references/storybook.md) too. It gives the questions, and the file to write so that your findings are counted:

```sh
node <skill>/scripts/check-system.mjs path/to/project --judged judged.json
```

Keep that file outside the project. A line you could not examine is marked "not examined", with the reason. Never give it zero or full marks: it leaves the calculation.

Run the script with `--rules wcag` too: what it finds feeds the `behaviour` line, component by component. If a Figma file belongs to the project and a server is connected, offer the comparison.

If the user only wants a quick look, skip this step and announce "measured part only".

## 4. Report

Read [The scale](references/scale.md) if you have to explain a line. Then write, in this order:

1. **The state in two sentences**: what already holds, and what costs the most.
2. **The score, and how many of the 100 points it covers.** If less than 100, never give the number alone.
3. **The table**: each line, its points, and where the lost ones went.
4. **The repairs, in order.** Start with what prevents people from reading or acting. Then what breaks an appearance. Then what gives back the most for the least work. For each: the place, the reason, the repair, the points it gives back, and your estimate of the work: small, medium or large.
5. **The gaps**, if there are any: the need, its proof, the smallest answer. They cost no point.
6. **What was not examined**, what you excluded, and the findings you rejected.
7. **What the score does not say**: whether the design is good, whether the product is accessible or meets the law, or whether it is better than another project.

The script puts what is broken or unreadable first, then orders by points, so a first repair may give back few of them. You may change that order: say why. Several findings often have one cause, such as a missing dark value that makes three texts unreadable. Put them together under the cause, and add up their points.

If you saw a fault that the script missed on one of its own lines, report it with the others and write "not counted". Do not change the score by hand.

End every review with a page: a small board of what was found, then the repairs in order, ready to be ticked. [The board and the plan](references/board.md) says how. In the message, keep the state, the score, the first three repairs and the way to the page. Offer the complete list as a file, in the user's language: the script prints in English. Then ask which repairs to make.

This also holds for an accessibility check, a Figma file and a comparison. If the user wants no file, give the same board and plan in the message.

## 5. Repair

Only what the user chose. Read [Repairing](references/repairing.md) first. In short:

1. Note the state of the project: Git status, tests, and pictures of the screens concerned if a browser is available.
2. Correct the source, not each place: the name, then its uses.
3. Replacing a value by a name that holds the same value must change nothing on screen. Do these together, apart from the repairs that change the look.
4. Show the visible changes before and after. A changed colour is a decision for the user, even if the contrast requires it.
5. Run the script again with the same options, then the project's tests. Give the old score, the new one, and what remains. If the eight questions were asked before the repairs, ask them again to new agents.

Do not change a token, an option or a component that other projects import without saying so: their code may break. Do not commit or push unless asked.

## Finished when

- every lost point leads to a file and a line, or to a file that does not exist;
- the score comes from the script, not from an impression;
- nobody could read "not examined" as "fine";
- in a review, the project is the same as before, checked with `git status`, or with checksums if there is no repository;
- in a repair, the new score was measured, and the screens looked at, or the message says that they were not.

For a new look, use `detach-ui` if it is installed. For the behaviour of one component, `detach-frontend`.
