# The board and the plan

> Read at the end of any review: a score, an accessibility check, a Figma file, a comparison. Not for a single question.

A list of faults is hard to act on. End with one page: a small board of what was found, then the repairs in order. The user ticks the ones they want and sends the list back.

```sh
node <skill>/scripts/board.mjs board.json review.html
```

Keep both files outside the project, unless the user asks for them inside. The page works without a network. If your host can show pages to the user, show this one there, in private: it holds their work. Then sum it up in the message in a few lines, without repeating it.

## Before writing

- Put in the board only what you checked in its place. A fault the script suspects goes under `check`.
- Add up the figures again. A total copied from memory is often wrong.
- Six to eleven entries on the board, three to eight actions. The rest goes in the complete list, and `limits` says so.
- Always say what holds: it is what must not be broken.

## The order of the plan

1. What stops people from reading or acting.
2. What makes others repeat the fault: wrong documentation, a component that everybody copies.
3. What gives back the most for the least work.
4. Long and quiet work, such as replacing values by names.

Faults with one cause make one action. An action says what to do, not what is wrong: "Make the list work with a keyboard", not "Keyboard problem". If a choice belongs to the user, write it in `decide`, with your proposal first. Do not start any of it before they choose.

## The file

```json
{
  "lang": "en",
  "name": "Harbour review",
  "score": 59.4,
  "covered": 63,
  "verdict": "One sentence: what holds, and what costs the most.",
  "read": "What was read, which version, and how.",
  "board": [
    {
      "state": "stops",
      "figure": "3.1",
      "title": "Quiet text on cards",
      "text": "Where people meet it.",
      "sample": { "text": "Delivery", "fg": "#8a94a6", "bg": "#ffffff", "need": 4.5 }
    },
    { "state": "holds", "title": "Buttons", "text": "One component, used everywhere." }
  ],
  "plan": [
    {
      "do": "Darken the quiet text",
      "why": "What changes for people.",
      "where": "`tokens.css:12`",
      "done": "How anyone can see that it is finished.",
      "decide": "Only if there is a choice.",
      "work": "small",
      "points": 0.8,
      "sample": { "text": "Delivery", "fg": "#8a94a6", "bg": "#ffffff", "need": 4.5, "to": { "fg": "#5b6475", "bg": "#ffffff" } }
    }
  ],
  "access": { "failed": ["1.4.3"], "rgaa": ["3.2"], "raweb": ["3.2"], "sector": "private", "first": ["FR"] },
  "limits": ["What was not examined."]
}
```

- `lang`: `en` or `fr`, the language of the user. The texts of the file are in that language too.
- `state`: `stops` (stops people), `costs` (costs work), `check` (needs eyes or a trial), `holds`.
- `score` and `covered` go together, and come from the script. Leave both out when there is no score, as for Figma or accessibility alone. `points` are those the script prints beside each repair, added up.
- `sample`: a pair of colours. The page calculates the contrast, so never write a ratio beside it from memory. `to` shows the proposal.
- `work`: `small`, `medium` or `large`. It is your estimate.
- `access`: the countries. See below.
- Text between backquotes is shown as code.

The script refuses an incomplete file and says what is missing. It does not replace a page that exists without `--force`.

## The countries

Always add `access` when accessibility was looked at, even in a general review. The page then shows, for 30 countries, the best rate still possible, the law, who checks it and the highest fine.

- `failed`: the WCAG numbers with a fault that is certain and that real pages will meet. A doubt does not count, nor a component that no page uses. Open each file before adding a number.
- `rgaa` and `raweb`: the national criteria that fail with them, chosen by reading the fault. One WCAG criterion often has several: a pale text is 3.2, a list without a keyboard is 7.3. The script refuses a number that does not match.
- `sector`: `private` (the default) or `public`. The laws are not the same. Ask if you do not know.
- `first`: the countries served, shown first. The others are folded.

The figure is a ceiling: the criteria that can still hold, out of all those of the text. Criteria that do not apply to a page leave the calculation of a real audit, which can only lower it. Say "at best 98.1%", never "98.1% compliant". With no certain fault, the page gives no figure, because reading proves nothing.

The laws are in `scripts/laws.json`, with the date they were read and the address of each text. Before you repeat a fine in a message, open that address if you have a connection: amounts change. If an entry has `unsure`, say that the amount has to be confirmed. Whether a law covers a company is a legal question: remind, do not conclude.
