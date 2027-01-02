# Nothing lost in a redesign

> Read when a screen that already works gets a new layout, new components or a new framework.

A redesign can look finished and have lost a link, the `name` a server reads, or the identifier a test looks for. Nobody sees it on a screenshot. So record what the page is wired to before the first edit, and compare afterwards.

Skip it for a page nobody uses yet, or a change of colour or text.

## Before the first edit

Keep the record outside the project, in a temporary folder:

```sh
node <skill folder>/scripts/wiring.mjs --save <folder>/before.json http://localhost:3000/ http://localhost:3000/booking
```

Give every page the work touches. The script opens the real page on a desktop and on a phone, so the framework does not matter. A local HTML file works too. It writes down:

- links and where they lead, embedded frames;
- forms (address, method) and fields (name, type, required or not, label, number of choices);
- buttons with their label, and the elements that answer to a click, a key or a change;
- `id` and test attributes such as `data-testid`;
- as remarks only: title, headings, descriptions of images.

A menu that is built only when it opens is not in the page yet. The script names the closed ones: run again with `--open "<css>"` for those that hold something. It never replaces a record, because the old page may be gone: delete a wrong one yourself, or choose another name.

If both versions already exist and the question is only what is gone, go to [Both versions exist](#both-versions-exist).

If the work has already begun, rebuild the old version in a copy, for instance with `git worktree`, and record that one. Do not record the changed page as if it were the old one.

## After the work

```sh
node <skill folder>/scripts/wiring.mjs --against <folder>/before.json
```

Add the addresses, in the same order, if they have changed. Repeat `--open`, with the new selector if needed.

- `✗` is gone or wired differently. Put it back, unless the user wanted it gone.
- `· to settle` could not be decided: something is no longer shown while a menu is closed, or a handler may now sit on a parent. Open the menu with `--open`, or try the action.
- `·` is a change to know about: a new label on the same link, one link fewer among several to the same place, another heading.
- What was added is given for information.

On a phone, a link may be hidden rather than gone. With a closed menu on the page, the script asks you to open it. Without one, nobody can reach the link, and it is a loss.

## Both versions exist

Somebody else did the work, and the user asks what is missing. Change nothing, in either version.

1. Save the old one, then compare the new one with it, opening its closed menus.
2. Masked parts (`•`) hide telephone numbers and email addresses. Read those in the source of both versions, and name the ones that differ.
3. Photograph both with `check.mjs <page> --screenshots <folder>`, one folder each, and open the images. A new version also brings faults of its own: fields that overlap, a menu that hides something on phones.
4. Accept only what the user said was intended.

List the losses in this order, in words the user can check on the page:

- what the server no longer receives, or receives under another name: the form still looks right, and the data is lost;
- what people can no longer do: a link, a number to call, a choice, a button;
- what tests and measuring tools look for;
- the rest: looser checks on a field, other words, new layout faults.

For each, give the element in the old version, and what replaces it in the new one, if anything.

## An intended removal

Accept a line only if the user asked for that removal or agrees to it. The reason is theirs, not "no longer needed" from you. Copy the line as it is printed, without the brackets:

```sh
node <skill folder>/scripts/wiring.mjs --against <folder>/before.json --accept "gone link /press because the press page closed in June"
```

The reason is kept in the record and printed at each comparison. It holds for every page of the record. If you are not sure, leave the line and ask in the report. Never accept lines to reach silence, and never make the record again from the new page.

## Privacy

The record holds no field value, no text typed or chosen, and no code of a handler. Email addresses, telephone numbers, long numbers, tokens and most address parameters become `•`. Two different hidden parts look the same, so compare those links by eye.

It cannot recognise a person's name in a button or a link. Use a test account or invented data, and delete the record when the work is accepted.

## What it cannot see

- Whether a button does the right thing. Repeat the main action by hand, with a fake response for anything that sends.
- Handlers placed on a parent for all its children, and the content of frames.
- Signed-in pages, and steps that come after an action other than `--open`.
- Requests other than `GET` are blocked. A page that reads its data with `POST` is incomplete: use a test server and `--allow-writes`, before and after.

## Report

Say how many pages were compared, what was put back, what was accepted and why, and what is still to settle.
