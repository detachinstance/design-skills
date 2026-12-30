# A first system from what exists

> Read when the project has no declared name, or when the user asks for a first small system.

The aim is not to add a system on top of the site. It is to name the decisions the site has already made, so that the next page repeats them.

## 1. Look at the values in use

```sh
node <skill>/scripts/check-system.mjs path/to/project --inventory
```

For each kind, it lists the values written by hand, how often, for which properties, and the colours that are almost the same. Look at the pages too: the list says how often, not how important.

## 2. Choose few names

Start with what repeats and has one clear meaning. For a small site, this is often enough:

- colours: the text, the quiet text, the page, a raised surface, the border, the action, and the text on the action;
- text sizes: three to five;
- spaces: four to six;
- one corner, one font for text, one for titles if there is one.

Name the role: `--text-quiet`, not `--brown-2`. Leave alone a value used once: it can wait for its second use. Merge two colours the eye cannot tell apart, and say which one stays.

No dark mode, no brand level and no component library unless the user asks. A system bigger than the site is another thing to maintain.

## 3. Show it before touching the files

One table: name, value, what it is for, number of places. Under it, two lists: the values that will change slightly, with before and after, and those you leave as they are. Mention the pairs of colours that are hard to read, but do not correct them silently: "same look" and "readable" may disagree, and the user decides.

Wait for the agreement, unless the request already asked for the change.

## 4. Put it in place

- Declare the names at the top of the main CSS file, in one `:root` block, grouped, with a comment of a few words where the role is not obvious.
- Replace the values by the names, property by property. See [Repairing](repairing.md).
- Compare the pages before and after.
- Write ten lines for people and agents where the project keeps its notes: where the names are, how to choose one, what to do when none fits.

## 5. Measure

Run the script again, now without `--inventory`: there is something to score. This first score is a starting point for later comparisons, not a mark for the site as it was.
