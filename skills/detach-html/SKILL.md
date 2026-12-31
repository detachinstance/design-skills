---
name: detach-html
description: "Present a subject in a single HTML file that opens anywhere and is easy to send: a product or feature introduction, a demonstration, a project report, a comparison, a guide, a proposal. The page scrolls, reads well on phones and prints cleanly. Use when someone asks for a page to share, a one-page document or an HTML summary. Not for a full website, an app with live data or forms, technical reference documentation, or slides. — FR : Présenter un sujet dans une seule page HTML, facile à envoyer : présentation de produit, démonstration, bilan de projet, comparaison, guide, proposition."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.3.0"
---

# Detach-html

One file, one subject, one reader. They open it from an email or a chat, on any device, perhaps offline, and understand it without you.

Write the page in the reader's language. Talk to the user in theirs.

## 1. Decide what stays

Write one sentence: "After reading, *this person* will be able to *do or decide this*." If you cannot fill it from the request, ask one question.

Test each piece of material: sitting next to this reader, would you point at it? If not, it goes.

- **Leave out how the work was made**: file trees, architecture, tools and models used, settings, options tried, internal choices, generation date, commands to run it again, instructions received. Mention one only if the reader has to act on it.
- **Say a thing once.** A drawing and a paragraph that say the same make one too many.
- **Reduce a precaution to its effect.** "Nothing is sent before you approve it" replaces the list of safeguards.
- **Never fill a gap** with an invented number, quote, logo or customer. If the page can be sent without the fact, write around it and tell the user. If it cannot, leave a gap such as `[price]` in the page and say so first. For a missing contact address, "reply to the message that came with this page" is enough.
- **Leave out ideas the user has not decided on**, and list them in your delivery message.
- **Say how solid a figure is** when it rests on little: "4.6 out of 5, from 11 answers".

## 2. Plan a short page

Aim for two or three screens on a computer and five parts at most, the opening included. Each part does one job. Too long? Cut, then group, and never shrink the text. If it still does not fit, it is probably two pages, or an attachment.

A rhythm that works for most subjects:

1. **Opening**: what it is and what it does for the reader. If they have to decide, put price, dates and deadline there, in `facts`.
2. **Main demonstration**: the most telling situation, shown. It gets the most room.
3. **One or two complements**: another angle, a comparison, figures.
4. **What to do next**: who to write to, and if useful the sentence to send.

Change the order when the subject asks for it. If every part has the same three cards, the page has no centre.

Group what is read together: the steps beside the screen they explain, the figures under the change they measure. A page that says the same in half the height is better.

## 3. Show before telling

For each idea, choose the most direct form:

| The idea is | Show |
| --- | --- |
| Something people do on a screen | A real screenshot, or a small replica with believable content, labelled as an example |
| A list of supported services or formats | One filled card for each, so the differences are visible |
| A process | A strip of three to five steps first, then the demonstration in detail |
| A choice between options | A table, with the differences that count |
| A quantity | The number, its unit and what it is compared with. If there are several, a chart: read [Charts](references/charts.md) first |
| A change | Before and after, side by side |
| An abstract idea with nothing to show | A drawing |
| A reason or a nuance | A paragraph |

"The assistant finds a title, chooses the channel and fills the form" is a sentence to believe. The conversation where the title appears and the form fills is a thing to see.

A replica shows the moment that matters, not the whole application. It can also be an object: a paper sheet, a phone, a ticket. An image that teaches nothing can go.

Read [Blocks](references/blocks.md) for the ready-made pieces and how to make a replica believable. Read [Illustrations](references/illustrations.md) before adding a drawing.

## 4. Build from the base

Copy [assets/page.html](assets/page.html) and work in the copy. Change the text, delete the parts you do not use (their styles may stay), add blocks from the page above. Write your own styles only for what the blocks cannot do.

- **Colours and font**: change the variables at the top. If the user has a brand, take its real values. Otherwise keep the neutral base. The accent also colours the highlighter and the frames of the drawings, which ties the page together.
- **Few colours**: black, white and grey carry the page. Beyond the accent, use two other families at most, and only when they mean something: a state, or the colour of a real service.
- **Text**: 16 px for reading, never under 14 px, replicas included. If it does not fit, enlarge the box or remove a line.

## 5. Write it

If a writing skill such as Detach-tone is installed, use it. In any case:

- Titles carry the message. "Subtitles in ten minutes" rather than "Features". Reading only the titles should be enough to follow.
- Say what people can do with it, in the words they use, before how it works.
- Remove praise that proves nothing: powerful, seamless, innovative, one-click.
- Follow the typography of the language. In French, a non-breaking space before `: ; ? !` and inside « ».

## 6. Deliver one file

- Put styles, scripts and small images inside the file. Reduce photos to their displayed size before embedding them.
- If the user wants to replace the images later, keep them in a folder beside the page and deliver both.
- Use system fonts, or embed a font whose licence allows it.
- Everything important must be readable without JavaScript. Use `<details>` to fold.
- Links to the web are fine; content that disappears offline is not.
- Never include a secret, a private address or a personal path. The file will be forwarded.
- Save it where the user asked, otherwise in the current folder, under a name the reader will understand. Do not replace an existing file without asking.

## 7. Check

```sh
node <skill folder>/scripts/check-page.mjs page.html
node <skill folder>/scripts/look-page.mjs page.html --playwright <folder>
```

The first looks for files loaded from elsewhere, leftovers from the base, missing descriptions, broken internal links, tiny text, private paths and excess weight. Add `--images <folder>` if the images travel beside the page.

The second needs Playwright (leave the option out if the project has it; do not install it without agreement). It measures length, overflow, real text size, text hidden by an image and the number of colours, then saves a wide view, a phone view at 360 px and the print version.

Look at the three. Correct before delivering if:

- the page is longer than three screens or has more than five parts;
- a text is under 14 px, cut, or covered by a drawing;
- something overflows on the phone, or a block is split badly in print;
- there are more colours than the accent and two others;
- the demonstration is not the first thing you notice after the opening.

If you have no way to see an image, deliver with this sentence: "I have not seen the page displayed."

## Deliver

Give the path of the file, then what is missing or needs confirming. If the page contains replicas or sample data, say which.
