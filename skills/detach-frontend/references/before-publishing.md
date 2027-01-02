# One report before publishing

> Read when someone asks for a whole view of a page before it goes online, with marks, or when there are more than about ten points to hand over.

"What is missing before tomorrow?" gets a short message, not this report: what stops or misleads people first, then what can wait, with one numbering. `scripts/launch.mjs <address>` checks the surroundings of the pages alone.

```sh
node <skill folder>/scripts/report.mjs http://localhost:3000/ <new folder>/report.html --screenshots <new folder>/screens
```

Use the production build. It runs the other scripts of this skill and gathers their answers, which takes about a minute. With `--record before.json`, it also says what a redesign lost: see [Nothing lost in a redesign](nothing-lost.md). For one question only, such as "is it slow?", use the script of that question instead.

It writes the page and, beside it, its content as JSON. Never put them in the folder that will be published, nor anywhere in the project: they would go online with the site. Nothing is corrected.

The marks are for one page. The launch checks also read the pages linked from it. Follow the main action to its end, and run the report again on the page where it ends: that is often the one nobody looked at.

## The marks

Each area has a mark from 0 to 4, with its anchors printed in the report.

| Mark | Meaning |
| --- | --- |
| 4 | No fault among the points checked |
| 3 | Small faults only |
| 2 | At least one makes the page harder to use |
| 1 | At least one stops some people |
| 0 | They stop people in five places or more |

Speed follows the limits of LCP and CLS, on the slow network of the test.

What was not checked has no mark. Dark mode has none if the page has no dark version: that is a choice, not a fault. Marks are not added up. Do not give a mark yourself for what the script left out.

**Never write that a site is legal or compliant.** The launch checks see whether a legal page opens, not whether it says what the law asks. Name the question and leave the answer to the user.

**A 4 in accessibility does not mean accessible.** An automatic check finds only part of the faults. Do the main action with the keyboard, then with a screen reader if you have one, and say what was not tried.

## Before you show it

1. Open the screenshots and look at each `✗` in its place. A program can take an intended effect for a fault.
2. In the JSON, give a fault you reject an `"aside"`: the reason, in a sentence. It leaves the marks and is listed at the bottom.
3. Add what you found yourself, in the same form as the others: `area`, `title`, `harm` (`stops`, `hinders`, `light`), `todo`, `why`, `work`, `count`, `where`, `done`. Only in an area that was checked.
4. Inside a level of harm, the faults with the most places come first. Give `"first": true` to what stops the main action, so that it opens the plan. `"last": true` puts an action at the end of the whole plan: opening to search engines has it already.
5. For a reader in French, add `--lang fr`, or set `"lang": "fr"`. The texts of the scripts are translated in the page. The command lists the sentences it left in English: replace those in the JSON.
6. Write the verdict again if the faults have changed: one sentence, the worst first.

Then write the page again. This measures nothing:

```sh
node <skill folder>/scripts/report.mjs <new folder>/report.json <new folder>/report.html --force
```

The marks are counted again from the faults.

## The board and the plan

The report ends with a small board (what stops people, makes it harder, is small, is to check, holds well), then the plan: one action for all the faults it repairs, in order of harm. Show the page, or its address on disk, and write a message that is enough without it. Never quote the numbers of the report there: the message has its own list, from 1. The user chooses. Start nothing before.

After the repairs, run the first command again with another name, and compare the two.
