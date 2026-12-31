# Working from an existing text

> Read when a text, notes, a recording or a version in another language already exists.

## How far may you go?

| Request | What may change |
| --- | --- |
| "Correct" | Mistakes only |
| "Polish", "make it flow" | Words and sentences. The order and every idea stay |
| "Make it clearer", "it's confusing", "it sounds like AI" | Also the order, the paragraphs, the titles, and claims with no fact behind them. Say which ones left |
| "Shorten" | Repetition first, then examples, then side points. Say which ideas left |
| "Rewrite" | Everything except the facts and the position defended |

If the request is vague, take the lighter reading and offer the next one.

## What must survive

Check these against the original at the end: numbers and units, names, dates, quotes word for word, links, code, legal wording, and the strength of each claim. "May reduce" must not become "reduces". "Some customers" must not become "customers".

If both versions are files and Node.js is available, let a program make the list:

```sh
node <skill folder>/scripts/check-text.mjs new.md --against original.md
```

It names the numbers, dates, links, quotations, proper names and hedging words that vanished or appeared, with their lines. It reads French and English, and compares one with the other: "12 mars" and "March 12", "deux jours" and "2 days", "peut" and "may" count as the same.

Each line is a question, not a fault. Ask of what is **gone**: did you mean to cut it, and does the user know? Of what is **new**: where in the material does it come from? If nowhere, it is an invention. Of a **hedging word** gone: is the claim now stronger than its author made it?

An empty list does not prove that the text is faithful. The program sees neither a number given to the wrong person, nor a changed order of events, nor a name that only opens sentences, and it leaves code out. After a translation, every quotation appears twice, gone and new: compare those by eye.

A more vivid sentence often adds a detail nobody gave. That detail is an invention, however likely.

## Keep the person

- Leave the expressions that belong to the author, even unusual ones.
- Leave the opinion as sharp, or as hesitant, as it was.
- If a sentence is already good, do not touch it. A text where everything moved is hard to approve.

## Notes, interviews, recordings

- The source is closed: use only what it contains.
- Remove false starts, fillers and repetitions. Merge two remarks that say the same thing.
- A direct quote stays faithful. Removing an "um" is fine; improving the argument is not. Beyond that, use indirect speech.
- Mark what you could not hear or understand.
- If the speaker had not decided, the text says so.

## From one language to the other

- Translate the intention of a paragraph, then write it as someone from that language would. Read the result without looking at the source: nothing should reveal which came first.
- Jokes, idioms, examples and cultural references may need an equivalent. Mention it when you replace one.
- French is often longer. For a button, a slide or a subtitle, say it differently rather than abbreviating.
- Convert the form of dates, numbers and prices, never their value or currency.
- When both versions are published, each one must stand alone, and both must say the same thing. Compare them fact by fact.

## Large changes

Move the blocks first, then rewrite, then correct. Polishing a paragraph that will be removed wastes effort and makes it harder to cut.

After the last change, read the whole text from the top. Look for what editing leaves behind: a repeated word, a "this" that points to nothing, an answer whose question is gone.
