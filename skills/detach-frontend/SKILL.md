---
name: detach-frontend
description: "Fix or build the interface of a website or app in code, then check it on screen. Use for: a button, form, page, menu or animation that misbehaves; overflow or a layout broken on phones; slow pages; content that jumps; difficult data; a redesign that must lose no link or field; one report before publishing; components, styles, state, tests; interface code review; French prices, dates and accents. Not for inventing a visual identity, or for work limited to servers, hosting or dependencies. — FR : Réparer ou construire l’interface d’un site ou d’une application, puis vérifier à l’écran : bouton, formulaire, menu ou animation qui marche mal, texte qui déborde, affichage cassé sur téléphone, page lente ou qui bouge, données difficiles, refonte sans perdre un lien ni un champ, bilan avant de publier, relecture de code, prix, dates et accents."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.8.0"
---

# Detach-frontend

An interface is fixed when the person using it can finish what they came to do. Clean code or a passing test is not enough.

Answer in the user's language. Write interface text in the product's language.

## Before coding

Write three lines for yourself:

- **What happens**: the screen, the action, the result.
- **What should happen**: the request, the design, or how the rest of the product behaves.
- **What will prove it**: the observation to repeat at the end.

If the second line depends on a choice only the user can make, ask one question. Otherwise, go ahead.

## Choose what to read

Enter by problem or by topic, depending on the request. Open one page per symptom or topic, not all of them in advance.

**Something is wrong**

| Problem | Read |
| --- | --- |
| You do not know yet where it comes from | [Finding the cause](references/cause.md) |
| Something typed or sent gets lost, doubled or stays unanswered | [Forms](references/forms.md) |
| Data arrives late, is missing, contradicts itself or overwrites newer data | [Waiting for data](references/waiting.md) |
| It overflows, overlaps or breaks on phones | [Layout](references/layout.md) |
| A menu, a window, a message or a button responds badly, or keyboard focus gets lost | [Interactions](references/interactions.md) |
| The page is slow to open | [Loading a page](references/loading.md) |
| Content moves by itself, at the start or after an action | [A page that jumps](references/jumps.md) |

**You know what to build or change**

| Topic | Read |
| --- | --- |
| Create, split or extend a component | [Components](references/components.md) |
| Design, colours, text, CSS rules | [Styles](references/styles.md) |
| Where information lives, the address, storage | [State](references/state.md) |
| Try a screen with the hardest real data before release | [Difficult data](references/difficult-data.md) |
| Add or tune movement | [Animation](references/animation.md) |
| Write, repair or remove a test | [Tests](references/tests.md) |
| Rework a screen people already use, or say what a finished rework lost | [Nothing lost in a redesign](references/nothing-lost.md), before the first edit |
| Replace code, review a change | [Changing existing code](references/change.md) |
| Text, prices, dates, sorting or input in French | [Interfaces in French](references/french-ui.md) |

**The site is about to go online**

| Request | Read |
| --- | --- |
| A whole view of a page, with marks and a plan, when somebody asks for one | [One report before publishing](references/before-publishing.md) |

Before announcing a visible result, read [Checking on screen](references/check-on-screen.md).

## While working

- Follow the project's habits: its components, names, colours and way of testing.
- Change what the task asks for. Mention the rest without fixing it.
- Before reworking a screen people already use, record what it is wired to with `scripts/wiring.mjs --save`, and compare at the end. Once the old page is gone, a lost link or field name shows nowhere.
- Keep the user's unfinished changes in the same files.
- For a review, give the problems and their evidence, without editing files.
- Never send a trial to a real service: sign-up, payment, email. Use a fake response.

## Check the layout

After a visible change, if Node.js and Playwright are available, run the check from the project:

```sh
node <skill folder>/scripts/check.mjs http://localhost:3000/page --long-text --screenshots <temporary folder>
```

At three sizes, from 320 px, it looks for overflow, cut or overlapping text, covered or unnamed controls, missing images and neighbours that jump on hover. `✗` is a problem to look at; a note, such as two edges 3 px apart or a line of 120 characters, is open to discussion. Open the screenshots: it does not judge looks.

- Before a release, or when the layout itself changed, add `--edges` (both sides of each breakpoint) and `--spacing` (wider text spacing). [Layout](references/layout.md) explains them.
- Add `--access` for contrast, images without a description and clicks a keyboard cannot make, and `--dark` if the page has a dark version.
- If Playwright is outside the project, give its folder with `--playwright`. Do not install it without agreement.
- If the data arrives late, add `--pause 2000`.
- If it cannot run, say so and check another way.
- To run it by itself after each change, if the user agrees: [A check after each edit](references/after-edit.md).

For content that moves, `scripts/jumps.mjs` measures the page on a slow network. [A page that jumps](references/jumps.md) explains it.

## To finish

Repeat the observation noted at the start. Then answer briefly:

1. what works now;
2. how it was checked;
3. what could not be checked, or what needs a decision.
