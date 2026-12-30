# A new page

> Read when you design a new page, build an agreed journey, continue a direction or redo a whole page.

## Before any code

Fill in a short card, in your answer or in the design note. It is for you: if the user asked to go straight to the result, keep it there and go on. Every entry is a choice somebody could disagree with. An entry you cannot fill shows what is not thought through yet. An example, for a workshop that repairs lamps:

> **On screen.** Someone with a broken lamp, on a phone, in the evening. The lead is the lamp being repaired; the action is "Describe my lamp". Prices and opening hours stay small, below.
> **In the picture.** A real photograph of the bench, taken from above. Ground `#f3f1ec` from the enamel shades, ink `#1d1c1a`, one yellow from the cloth-covered cable, also used for the selected lamp. Titles in Familjen Grotesk 700, text in the same family at 400.
> **In use.** The cable lights up when the request leaves. Changing the type of lamp slides the marker. The bench appears first, then the text. A request waiting for an answer shows an unlit lamp, an accepted one a lit lamp.
> **Kept and changed.** Phone number and hours where people look for them. But no list of services: people do not know the name of their fault, so they choose from drawings.

Under it, add what the kind of page demands: the composition, or the list of objects and states.

Three checks on the card:
- one lead and one action for the first screen and for each important state;
- a difference from the usual only with a reason that comes from this product;
- no "premium", "clean" or "elegant" left. Each becomes something visible, or goes.

If the user has to agree, send it shortened to three or four lines, and stop there. If they said "you decide" or nobody is there, continue. If they only want the first screen, make only that.

## While building

Main view first, then the agreed states. Set a few variables for colour, size, space and corners, or use the project's own. Correct a shared problem at its source. Group with space and slightly different surfaces before you reach for borders, and let images meet the background instead of sitting in a frame. Names, amounts and dates have uneven lengths, as in life. A standalone sample is one `index.html`, without a build step.

## Three passes on the result

Wait until you have a batch of changes. One photograph per edit costs a lot and teaches little.

```sh
node <skill>/scripts/shoot.mjs index.html --sizes desktop,desktop:full,phone --light --out shots
```

Keep only the size of the device the page is made for. To see what follows an action, add `--do "menu open: click .menu"`. A screenshot tool in your environment does not replace the checks of this one.

**The machine's list.** `✗` marks a fault: correct it. `·` marks a habit: change it, or be able to say in one sentence why this page needs it. A server error unrelated to the look goes in the delivery note, without touching business code.

**Your eyes.** A saved file is not a file you have seen. Name the lead and the main action within three seconds. Look at how the image meets the ground, and whether it feels like this brand. On the phone, look for a word left alone, a line cut, two lines touching, an action below the screen.

**Your hands.** In a permitted test environment, take the main action from the entrance to its end. Then be a difficult visitor. For the lamp page:

> I cut the connection and send my request. The error appears beside the button, my text is still there, and a second try creates one request, not two. The message "Request sent" does not cover the last button. I open the request from the list, change the lamp and go back: the list agrees. I reload, and it is still there. In the workshop's inbox, the message has really arrived.

If you cannot follow a claim to its end, the interface must say that it is a simulation.

After a correction on the main action, walk the whole path again. What still fails is listed as failing. Run the project's interaction tests if they exist, and its type and style checks. Leave the production build and the full test suite until the user asks.

Without a browser, at least run `node <skill>/scripts/shoot.mjs index.html --code-only`. It finds a script that cannot be read, not a button that does nothing. Say that the interactions were not tried.

## Then other eyes

Give a new interface or a redesign to somebody who has not followed the work: [Asking for a review](ask-review.md). Take their remarks from the most harmful down, open the page of this skill that covers each one, correct, and look again at the affected screens. If no separate agent can look at images, do it yourself with the same page, and write "No independent review" when you deliver.

Before handing over, check that no working file slipped into the product ([Where files go](workspace.md)), and say where the evidence is.
