# Full critique

> Read when somebody asks for a critique, a full review, a score, or a comparison with last time. For "what's wrong with this?", the short review of [Walk through a journey](walkthrough.md) is enough.

Contents: [A page that only informs](#a-page-that-only-informs), [Before](#before), [Two looks](#two-looks), [Problems](#problems), [Score](#score), [Mental effort](#mental-effort), [Moments](#moments), [Visitors](#visitors), [Report](#report), [Next time](#next-time), [The file](#the-file)

## A page that only informs

Opening hours, a visit, a rule, a place: nothing to fill in, nothing to send. A telephone number or an address to write to does not change that. The ten principles below give such a page nearly full marks while people leave without their answer. Do not use them, nor the script. Work from the questions instead.

1. Write the four to six questions this page must answer for somebody who has never come: is it for me, when, where exactly, how much, am I sure to get in, what if something changes, what if I cannot. Choose them for this page.
2. Answer each one **with the page alone**, as two [visitors](visitors.md) with a real case: five people, Sunday at 15:00, coming from another town.
3. Press each sentence. A limit: what happens to the one after it? A promise of news: what does silence mean? "Free", "online", "near": which one exactly? A date or a season: is it still true today?
4. Give each question 2 (answered), 1 (a doubt remains) or 0 (no answer, or a wrong one), with the reason in a few words. The score is the total. A 0 at the question people came for limits the total to half. If a detail looks like an example, ask at the top and call the score provisional.
5. Write the repairs as sentences ready to paste, one version for each possible truth if you do not know the rule: "No booking: the first 12 at the door go up" or "Book your place", with the link.

Look at the page on a phone, at 200% zoom and with the keyboard too, and give a line to what fails. Say also whether the page lets people see the thing, if a picture would help them decide. Everything goes in the message: the verdict, the table of questions, the repairs by order of harm, smaller points in one line each, what to keep, what was not checked. Write at most three repairs in full, those that decide whether people come and succeed, and keep two versions of a sentence at most. The others take one line each: a long answer hides the two gaps that matter. A list, of things accepted or refused, is checked for what people will really bring and do not find in it. "Be harsh" asks for closer reading, not lower marks: two precise gaps with their cost are harsher than a low number.

A page with a form, an order or several steps follows the rest of this page.

## Before

1. Settle the page, the task and the last scene, as in [Prepare](walkthrough.md#prepare). Test data and the actions to stop before are explained there too.
2. Look for an earlier critique in the project: a `critiques` folder, or the place its instructions name. Take only its accepted remarks now, with `critique.mjs --accepted <earlier.json>`. Leave its problems closed until your own notes are finished, or you will find the same ones again.
3. Choose two or three [visitors](visitors.md).

Change nothing in the product.

## Two looks

One look uses the page, the other measures it. What people feel and what a program counts are different evidence, and each one influences whoever has read the other first.

- **Look one, use.** Do the task from the real entrance, as each visitor, with [Walk](walkthrough.md#walk). Note the moments, the decisions and every problem. After each refusal, repair only what the message names, then go on: a field erased by the error, or left empty, may travel to the end. Judge behaviour by acting, not from a picture.
- **Look two, measure.** At about 390 and 1280 pixels wide, run the whole of `scripts/measure.js` as one expression in the open page, with the browser tool you have. It counts words, choices, fields, names that are missing and targets that are too small, and changes nothing. Then try the keyboard alone, zoom at 200%, an empty form, a wrong entry and a reload. Read the code for what the page does after each action. If `detach-frontend` is installed, its own checks can be added.

Give each look to a separate agent if you can. Each receives the address, the task, the test data, the limits, its own list above, and the word that the other exists without its content. Without separate agents, do look one, write its notes down, then do look two, and say in `read` that one reviewer did both.

Then put the notes together. Open each measured fault in the page before you keep it: a small target beside a larger one that does the same thing harms nobody. Two observations with one cause make one problem.

## Problems

Keep every problem that has a consequence, as in [Judge](walkthrough.md#judge). Each belongs to one group:

| `harm` | Meaning | Group |
| --- | --- | --- |
| `blocked` | The task cannot be finished, by everybody or by one of the visitors. On a page that only informs, the information people came for is wrong, out of date or missing | Fix first |
| `misled` | People finish with something they did not want, or lose work or money | Fix first |
| `slowed` | They get there with effort that could be avoided | Worth fixing |
| `polish` | A visible defect that anybody would recognise, such as a blurred picture. It costs no step | Polish |

A choice of style you would not have made is not a defect: leave it out. Choose the group by what happened, not by how ugly it is. When you hesitate between two, take the lighter one and say what would prove the heavier.

An empty group stays empty. A healthy page gets a short critique: the verdict, what to keep, what was not seen. Never add a remark to look thorough.

Before you call a page healthy, doubt what it says, not only how it behaves:

- **Content that looks forgotten**: an example address or e-mail, a date in the past, a list written once that time will make wrong. If it is real, there is no fault. If it is not, the page fails at its only job. Ask at the top of the message, and give the score as depending on the answer. If today's date or another line of the page already proves it, it is no longer a question: it is a problem, and a `blocked` one if people came for that information.
- **Nowhere to go**: somebody who arrives from a search and finds no way to the rest. If you were given one file out of a site, ask whether a menu is added around it.

Write both in `questions`: the page shows them first and calls the score provisional. They are not invented faults, and they are worth more to the user than a perfect mark.

Also write what to keep, two to four things with their reason. It protects them during the repairs.

## Score

The score uses Nielsen's ten principles. You do not choose the marks. You attach each problem to one principle, and `critique.mjs` works them out, so that two reviewers who found the same problems get the same score.

| Mark | The principle has |
| --- | --- |
| 4 | no problem in what was looked at |
| 3 | polish only |
| 2 | one or two problems worth fixing |
| 1 | a problem that misleads, or three or more worth fixing |
| 0 | a problem that blocks |

Look at the same points every time. Attach a problem to the principle whose repair would solve it, and only to that one.

| | Principle | Look at |
| --- | --- | --- |
| 1 | Visibility of system status | Waiting, result of each action, where you are, what it will cost |
| 2 | Match with the real world | Words, units and order, as the visitors use them |
| 3 | User control and freedom | Back, cancel, undo, close, change a choice made earlier |
| 4 | Consistency and standards | One name and one behaviour for one thing, habits from similar products |
| 5 | Error prevention | Defaults, formats accepted, warning before a consequence |
| 6 | Recognition rather than recall | What must be remembered from another screen, labels on icons |
| 7 | Flexibility and efficiency | Keyboard, zoom, assistive tools, shortcuts for people who come back |
| 8 | Aesthetic and minimalist design | What competes with the main action, what could leave |
| 9 | Recovering from errors | Each message: what is wrong, where, what to do, what was kept |
| 10 | Help and documentation | An answer at the place where the question arises, a way to reach someone |

Two reasons leave a principle out of the total. `na`: it cannot matter here, such as shortcuts on a page read once. Keyboard and zoom always matter, so principle 7 is rarely `na`. `unseen`: it matters and you could not look at it. Say why in both cases. Never give 4 to something you did not see.

One serious problem limits the whole, because ten good habits do not make up for a task that fails: a `blocked` problem limits the total to half, a `misled` one to three quarters. The script does it and says so.

The script prints which problems to repair to raise each mark. Give the score with its total, "27 out of 32", and never without the verdict: a page may have a good score and one blocked visitor.

## Mental effort

Follow the task and stop at each decision. Count the choices people must compare there: options, buttons, links that compete. `measure.js` gives the raw numbers. Leave out the permanent menu, unless it is the decision.

No number is a fault in itself. Twenty countries in a list in alphabetical order are easy. Four plans with unclear differences are hard. It becomes a problem when people must compare many things without a recommendation, a group or an order, when they must remember something from another screen, or when two decisions are mixed.

## Moments

Note the best moment, the worst and the ending, each as something that happened at a place. People remember these more than the average. If the worst moment comes at a payment, a refusal or a wait, look for what could reassure there. An ending that does not say "it worked, here is what follows" is a problem, not a mood.

## Visitors

For each visitor, write the steps one by one, and the number of the step where they stop. Somebody who reaches the end has no stop. Write what stopped or slowed them in one sentence. A visitor walk that contains only general opinions was not done: start again with the page open.

## Report

1. Write the notes in a JSON file, described [below](#the-file), in the user's language. For the wording, use `detach-ux-writing` if it is installed.
2. Make the page, unless there are fewer than three problems: a table in the message is then the board, and the same command without `critique.html` gives the score. It holds the board, then the plan in order, where the user ticks what they want:

   ```sh
   node <skill>/scripts/critique.mjs critique.json critique.html
   ```

3. Show the page if your host can. The message answers the question that was asked, in its first sentence and in the user's words: "is it better than last time?" receives yes, no or in part, with the reason. The method comes after, if at all. Then give the verdict, the score, the problems to fix first with their repair, the count of the others, and what was not seen. Say in half a sentence what holds the score down. Number the repairs from 1 in the order to do them: the reader must be able to start from the message alone. If the page cannot be shown, give every problem in the message.
4. Ask one question: which repairs should be made. Wait for the answer.

Both files stay in a temporary folder. Keep them in the project only where the user agrees, or where such files already live. Then use one folder for each page reviewed: `critiques/<page>/<date>.json` and `.html`. Hide names, e-mail addresses and amounts that belong to somebody, in the text and in the pictures. The script points out the details it recognises in the text, and prints `·`.

## Next time

Do your own two looks first. Then open the newest earlier file, and redo the actions of each earlier problem:

- `solved`: you tried again, and it no longer happens.
- `partly`: it remains in some places or for some visitors.
- `still`: nothing changed for people, even if the code did.
- `unchecked`: you could not try. Say why.

Write these in `since`, with what you saw this time. Keep the earlier `id` for a problem that remains. What has no earlier `id` is listed as absent from the last critique, which is not the same as new.

```sh
node <skill>/scripts/critique.mjs critique.json critique.html --since earlier.json
```

The script refuses the file if an earlier problem has no answer. It does not compare two scores: a critique that looks further finds more, and its lower number would make an improved page look worse. "Is it better?" is answered by what was solved, what remains and what broke. Put that in the message as a small table, and say yes, no or in part. Say which problems were simply not noticed before, and never call the page worse without an action that worked then and fails now.

**Accepted remarks.** When the user says "we know, leave it", move the problem to `accepted` with their reason and the date. It leaves the score, and the page lists it, so that nobody takes the better score for a repair. Copy the list into each new critique. Do not raise it again in other words. If the reason no longer holds, for example "until the new payment page" and that page is online, say so, put the problem back, and write `reopened` in `since` with what changed.

## The file

```json
{
  "lang": "en",
  "name": "Tool library, asking for a loan",
  "page": "https://tools.example.com/drill",
  "date": "2027-01-01",
  "verdict": "One sentence: can the task be finished, and what costs the most.",
  "read": "What was used and measured, on which screens, by one or two reviewers.",
  "problems": [
    {
      "id": "deposit-late",
      "title": "The deposit appears on the last screen",
      "harm": "slowed",
      "principle": 1,
      "where": "Step 4, `loan.js:41`",
      "effect": "People start the search again with another budget.",
      "repair": "Show the deposit on the page of the tool",
      "done": "The deposit can be read before the date is chosen",
      "work": "small",
      "decide": "Only if the user has a choice to make, with your proposal first.",
      "picture": { "file": "step-4.png", "alt": "What the picture shows" }
    }
  ],
  "principles": {
    "1": "Sending, waiting, price", "2": "Words of the four screens", "3": "Back, cancel", "4": "Names, buttons", "5": "Dates refused",
    "6": "Summary", "7": "Keyboard, zoom at 200%", "8": "The four screens",
    "9": { "out": "unseen", "why": "The test server never refused." }, "10": "Help link"
  },
  "decisions": [{ "step": "Choose the tool", "choices": 12, "note": "None is recommended" }],
  "visitors": [{ "who": "Somebody with a keyboard only", "steps": ["Searches", "Opens the tool", "Chooses a date"], "stops": 3, "why": "The calendar does not open with Enter." }],
  "moments": { "best": "…", "worst": "…", "ending": "…" },
  "keep": ["The summary before sending: it shows the date and the owner."],
  "accepted": [{ "id": "trade-word", "title": "…", "reason": "The user's own reason", "date": "2026-12-12" }],
  "questions": ["Is 12 Example Street the real address?"],
  "limits": ["The owner's refusal was not seen."]
}
```

- All ten principles are present: what was looked at, or `out` and `why`.
- `id` is a short name that will not change. `work` is `small`, `medium` or `large`.
- Within a group, the order of the list is the order of the plan. Put first what most people meet.
- `decide`, `picture`, `decisions`, `visitors`, `moments`, `keep`, `accepted`, `since`, `questions` and `limits` may be absent from the file. In a critique with problems, only `decide`, `picture`, `accepted`, `questions` and `since` should be. `picture` is a PNG, JPEG or WebP file beside the JSON.
- `since` is a list of `{ "id", "status", "saw" }`.
- Text between backquotes is shown as code. The script refuses an incomplete file and says what is missing. It replaces an existing page only with `--force`.
