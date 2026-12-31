---
name: detach-readme
description: "Make the README of a GitHub repository clear and good-looking: what it says, in which order, and its pictures (title image, diagrams, screenshots, short GIF). Use to write, rework, shorten or review a README, or to create only an image for one. Not for a website, reference documentation or an icon set. — FR : Rendre le README d’un dépôt GitHub clair et agréable : contenu, ordre, image de titre, schémas, captures et courtes animations. Aussi pour relire un README ou créer une seule image."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.2.0"
---

# Detach-readme

Someone lands on the repository from a link. In a few seconds they decide whether it is for them, and then whether they can start. The README serves those two decisions.

Write the README in its readers' language. Talk to the user in theirs.

## 1. Know what you may touch

| Request | Work on |
| --- | --- |
| "Rework / improve the README" | Text, order and pictures |
| "Make a title image, a diagram, a GIF" | That image only. Give the line to paste; leave the README alone |
| "Review", "what do you think" | Nothing. Report |

If the request fits none of them, ask one question: the whole page, or only pictures?

Publishing is separate. Commit or push only when asked.

## 2. Look at the project

Read the README, the file list, the package information, the examples, the screenshots and the logo. If the repository is online, look at the published version too: it may differ.

Write five lines before anything else:

```text
Reader:         who arrives here, and what they already know
Use:            what it lets them do, in one sentence without jargon
Proof:          the screenshot, output or result that shows it
First success:  the shortest path from nothing to a result
Look:           what already exists: logo, colours, style of the interface
```

If you cannot fill *Use* or *Proof* from the project, ask. Never invent users, figures, compatibility or reviews. If a result comes from a small test, say how small.

Look for what should not be public: keys, personal paths, client names, private notes. Tell the user before going further.

## 3. Put things in order

Read [Contents](references/contents.md). The usual order:

1. what it does, and for whom;
2. the proof;
3. how to install it, then one example to try;
4. what else it can do;
5. requirements, limits and licence.

Requirements that stop people, such as a paid account or a single operating system, go before the installation.

Remove what serves only the maintainers, such as test commands, file trees and internal choices, or move it to a contributor's file. Say what you moved.

## 4. Choose the pictures

Read [Pictures](references/pictures.md) before making one.

A picture earns its place if it shows something words would explain badly: the result, a relation between parts, a before and after. One real screenshot beats three decorations. In a diagram, check each arrow against the source, and say what is left out.

Suggest a picture made with a paid tool only if a real one would not do. Give the price if you know it, and wait for agreement.

GIFs are for a movement that matters. Ask before making one. Then read [Moving pictures](references/moving-pictures.md).

## 5. Check

With Node.js 20:

```sh
node <skill folder>/scripts/check-readme.mjs README.md
```

It reports missing files, broken links between pages and to headings, images without a description, risky SVG content, heavy images, personal paths and keys. It does not visit websites.

With [Playwright](https://playwright.dev), look at the pictures as GitHub shows them, on a computer and a phone, on light and dark backgrounds:

```sh
node <skill folder>/scripts/look-pictures.mjs README.md --out previews
```

Open the result and look. Then follow the installation yourself in an empty folder, if it is safe and free. A command nobody tried is the most common fault in a README; if you could not try it, say so.

## 6. Hand over

Show the difference before publishing. Say what changed, what you removed or moved, what you could not check, and what only the user can supply.

## The page is ready when

- a stranger can say what the project does after the first screen;
- the first command can be copied, and works;
- it still makes sense with the pictures hidden;
- the title image could not belong to another project;
- it is shorter than before, or the user knows why not.
