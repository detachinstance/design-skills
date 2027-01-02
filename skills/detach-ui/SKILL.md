---
name: detach-ui
description: "Choose the look of a website, app or component and hold it from the first screen to the last. Use for: a new page or component, a dull interface, one section to make bolder or calmer, visual directions or versions of a component to compare, a redesign, a phone version, a design to copy faithfully, a style they like to study, a review from screenshots, the typeface of a picture, remarks made on a running page, scattered screens to bring together. Not for the steps of a journey, a small change already described exactly, or bugs. — FR : Choisir l’apparence d’un site, d’une application ou d’un composant et la tenir sur tous les écrans : nouvelle page, interface sans caractère, section à renforcer ou à calmer, directions ou versions à comparer, refonte, version téléphone, maquette à reproduire, style à étudier, avis sur un design, police d’une image à retrouver, remarques posées sur la page, écrans à harmoniser."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.6.0"
---

# Detach-ui

An interface has a look when its choices come from the same idea. Without one, each choice falls back on what is usual, and the result could belong to anybody.

Answer in the user's language. Write interface text in the product's language, or the user's if nothing says otherwise. In the commands, `<skill>` is the folder of this file.

A change to an existing screen rarely needs more than this page. A landing page needs about eight others, one at a time: open each when the text sends you there, not in advance.

## How much may change?

Settle this first. It decides the rest.

**Nothing.** "What do you think of it?" is answered with findings: [Asking for a review](references/ask-review.md). "What is missing compared with the design?" is answered part by part, with distances: [Compare](references/image-first.md#compare). "Our rules contradict each other" or "does our document still match the code?" is answered with a list and a proposal: [The design document](references/design-document.md). "Which typeface is this?" is answered with a name, how sure you are, and what can be used: [From the picture to the site](references/tools.md#from-the-picture-to-the-site). No file moves.

**One thing, already described.** This label, that colour, this space. Change it and finish. If a colour, a space or a style moved, look at it and its neighbours first. "It feels off" describes nothing yet: treat it as a request to improve.

**The look, inside limits.**
- An existing product to improve: brand assets stay, accidental habits may go. Photograph it first, find the shared components, and correct at the source.
- A new function in an existing product: the present look stays.
- An agreed direction to continue: check only what you touch.
- Something they like, "in that spirit": a site, a poster, a film. Measure it, keep a few principles, and prove them on their subject without copying: [Studying a style](references/study-style.md). It also covers "copy this brand's site for my shop".
- A screenshot of their own design to copy: your taste is not requested. "Copy exactly" in [Layout and screens](references/layout.md), then build.
- An approved prototype to turn into the product: it sets the look, not the code. Rebuild it with the project's components and variables. Do not embed it, paste its styles or add a second library for the same job.
- Remarks on a running page, "this block here", or words they want to correct themselves: let them point at it, [Pointing at the page](references/point.md).
- A single word such as "simplify", "polish", "bolder", "calmer" or "phone", or only the name of this skill: [Short requests](references/goals.md).

**Everything.** A new page, a new interface, a full redesign: follow the path below. For one component to make remarkable, follow it at that scale: one lead, one colour taken from it, the effort on the moment of the main action. If the user wants to compare, add [Directions](references/directions.md): their number, or three.

**One piece, still undecided.** "A window or a small panel?", "try three versions of this form": the look is settled and the behaviour is open. Build versions people can use in the product and switch with a key: [Versions to try](references/versions.md).

If the steps of the task are still undecided, settle the journey before the look, with the `detach-ux` skill if it is installed, then come back here.

## The path

### 1. Look

Open the product, not only its code: two or three neighbouring screens, the logo, the images, the real text. Read only what this request touches. Collect the colours, fonts, spacing and components already named. Sort what belongs to the brand from what is only a habit. With no product, look at the subject: what is handled there, its documents, its vocabulary, what people come to do.

If documents contradict each other or the screens, say which one you follow. Ask, in one message, only what you cannot find and what would change the direction. Decide the rest and state your assumptions.

Then ask what people do on the page. Its name, "app" or "platform", says nothing.

- They come to **do or choose** something: tool, back office, shop, gallery. The screen opens on the work or on a whole first row of results, under a header of one line. No slogan, no paragraph about the page.
- They come to **be convinced**: landing page, brand, launch, exhibition. Choose the composition before writing any text: [First screens](references/first-screen.md).
- They come to **play**, or to handle something that should feel physical. List objects and states first: [Playful pages](references/play.md).

### 2. Write the idea

One sentence, linking the subject to something visible. "A workshop catalogue that reads like a tool drawer: every item in its slot, labelled by hand."

Test it: could a competitor use the same sentence? If yes, dig again into the objects, materials, places and words of the subject.

Then derive five decisions, each in a line:

- **Type**: the voice of the titles, and the quiet partner for reading;
- **Colour**: a ground, its surfaces, one accent, and what in the product they come from;
- **Composition**: what is large, what is empty, what breaks the grid and why;
- **Material**: photo, drawing, objects, flat areas, lines; corners and shadows;
- **Signature**: the one element people would describe to a friend.

Spend the boldness on the signature. Around it, stay calm.

You normally find this by yourself, and prepare a single direction. Three situations deserve the longer method of [Finding a direction](references/find-direction.md): the user refused the first idea or wants more character, they named a product to measure up to, or several directions will be shown.

Unless the user said to go straight on, show the idea and the decisions now, in a few lines, and wait. Ask only this once. It is cheaper to discuss a sentence than a finished page. If they can make images, they may prefer to see the interface drawn before it is coded: [Image first](references/image-first.md).

### 3. Build with real content

[A new page](references/new-page.md) gives the details.

- Real text, real lengths, believable data. Mark invented content as an example. Never invent customers, reviews or figures.
- Reuse the project's components and variables. Name a new value by its role.
- Find or make the key image first ([Media](references/media.md)), then arrange the text around it.
- Draw the states along with the default: hover, focus, pressed, selected, empty, waiting, error.
- Give the main action an answer ([Motion](references/motion.md)). A page meant to convince also moves with the scroll ([Scroll stories](references/scroll-story.md)).
- A link whose page does not exist yet leads to a place that says so, marked as a draft. Mention it when you hand over.

### 4. Look, then remove

Make a batch of changes, then photograph it:

```sh
node <skill>/scripts/shoot.mjs page.html --sizes desktop,phone --out shots
```

Correct the faults it lists, then open the images. For each:

1. **Half-close your eyes.** What comes first? Is it what matters most?
2. **Cover the logo.** Would you still know whose page this is?
3. **Look for reflexes**, things that are there because they usually are. [Visual decisions](references/visual.md) lists them, and helps when type, colour, icons or hierarchy hesitate.
4. **Remove one thing** that helps neither to understand nor to recognise.

Then use the page in a browser, from the entrance to the result it promises. For phones, keyboards and dialogs, see [Layout and screens](references/layout.md). For other uses of the scripts, see [Tools](references/tools.md).

If the user wants the page watched while you work, and not only at the end, offer [A check after each edit](references/after-edit.md).

### 5. Get a second opinion

The larger the change, the fresher the eyes. A new interface or a redesign, even of one page, goes before delivery to somebody who did not make it, for one scored round. An existing page that you tidied from top to bottom gets one round too, measured against its own rules and without a score. Your own eyes are enough for a local change. Directions waiting for a choice are judged by the user, not by a reviewer.

[Asking for a review](references/ask-review.md) says what to hand over. If opinions go back and forth without a visible gain, keep the best version and say why.

### 6. Hand over

Say the idea in one sentence, what changed, what was left out and why, what was checked and at which sizes, what the review found, and what is example content.

If you could not see the page, write "Appearance not checked" and give no visual score. If you could not use it, do not say that it works. Reading the code is not looking.

End with what the user could ask next: three choices at most, numbered, the first one recommended, and an invitation to answer with a number or in their own words. Offer only what you can really do now. For each, one sentence in their vocabulary: what they get, and what it takes in time, files or paid images. Do not invent a figure for a cost you have not measured.

> 1. Build the other pages (recommended): they keep this menu, these colours and these components. It adds a file per page.
> 2. Add movement to the first screen.

After a first screen, the natural offers are the whole page, a drawing of it, or a second direction. After a page, the other pages or its movement. After a review, the corrections that matter most. Leave this out after a small change, while you wait for an answer, or if the user already said what comes next. Work that belongs elsewhere, such as connecting a payment, goes under what was left out.

## Limits

- Use only services the task already allows. Ask before any image, video or 3D generation that costs money or credits, with the number of images and the price if the tool gives it.
- Without a way to make images, use suitable existing ones, or a working placeholder with a precise brief for the missing one.
- Candidates, screenshots and trials have [their own place](references/workspace.md). One page or one change goes straight to its real file.
- A note, a drawing, a prototype and a working product are different results. A design request changes no business code. If a working page was asked for and only a plan is possible, say which part is missing.
- Several agents may share independent pages, images or directions. Never let two edit the same shared style.
- Other skills help if they are installed, and none is required: `detach-motion-effect` for interface movement in code, `detach-motion` for filmed movement, `detach-icon` for a set of icons, `detach-tone` for passages of text, `detach-frontend` for bugs and a fuller layout check.
