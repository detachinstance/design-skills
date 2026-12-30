# Directions

> Read when the user wants to compare several looks or layouts.

This is added to the job, it does not replace it: facts, limits and checks stay the same. The user's number wins, three is the default.

## Make them different

Changing the colour of the same page is one direction, three times. Start from different places:

- **the subject**: its objects, tools, archives, technical drawings;
- **the person**: what they look at before and after, what worries them, what makes them proud;
- **the act**: compare, wait, collect, repair, celebrate;
- **another field** that solved a similar problem: a transport map, a seed packet, a score sheet.

For each start, set aside the first idea that comes: everyone has it. Keep the second or third. Include one close to what the user expects, one further away, and one you would defend. Each must be good enough to be chosen: no filler to flatter your favourite, no loud colour just to look different. [Finding a direction](find-direction.md) has the method and the tests.

A reference, a brand book or a precise style puts all the directions inside it. They then differ by composition, main image and page structure.

## Words first, usually

Send three or four lines per direction: the feeling, the first screen, the main action, type, colour, main image. Say which one you recommend and why. Ask whether to build one or to see them side by side, then stop. If they choose from the words, build that one and skip the comparison page. If only a note was requested, write that nothing has been drawn.

Someone who asked to **see** options, or to "change style", does not need this step.

## Then first screens

One HTML file per direction: one screen size, first screen, main state. No interaction, small-screen version, movement or review yet.

The facts and sample data are shared and written once. Structure, styles, titles and main image belong to each direction: one template with three stylesheets does not count. If a direction lives by its image, make that image, and make it again once at most. Other image places wait as flat areas in the page's colours. Agents may each take one direction, never the same shared stylesheet.

```sh
node <skill>/scripts/shoot.mjs explore --sizes desktop --out shots
node <skill>/scripts/compare.mjs explore --title "Home page, round 1" --language fr
```

Look at `sheet.png` from the first command and repair only overlaps, cuts and clumsy details. The second writes `compare.html` beside the candidates. The user sees all directions or one at a time, at computer or phone width, fitted or at real size, and copies a sentence that gives their choice. Keep the candidates and this page together: it loads them from the same folder, writes nothing to the project and sends nothing.

To show more than titles, add a `directions.json` in the folder. `--help` has a complete example. What to know:

- Redesigning something? Include the site as it is, with `"current": true`.
- A page that needs a local server uses `url` instead of `file`, with the command in `start`. Leave the server running when you deliver. If the user says later "open the comparison page", run that command, wait for an answer, then open it.
- `image` shows a drawing or a screenshot when nothing can run.
- `"screen": "390x844"` fixes the size of an app screen.
- `strength` and `cost` help to choose: photographs to take, long titles that will not fit, a font to buy.

Show one screen per direction: the entrance, or the step where they differ most. Check that each frame shows what you announced, with its real fonts, and judge text at real size. After changing a name or description, run the command again with `--force`. Without Node, copy [assets/compare.html](../assets/compare.html) and fill in the list it contains.

Deliver with your recommendation, ask what they like and what they do not, and end the turn.

## After the choice

Match the round and the letter with the current list, so that an older choice is not applied to a new round.

- They name one: include their remarks and build the page.
- They mix two: check that the two can live together, say which one leads, and show the mixed first screen before going on.
- "You decide", or nobody there: look at all of them reduced to 480 px wide, choose, write the reason in a line, deepen only that one.

Write the decision where the next person will look: the idea, the decisions, the values, what is forbidden ([The design document](design-document.md)).

## Layouts, or degrees of change

To compare layouts, the chosen type, colours and controls do not move: only composition, place of the main image and page structure do. Describe two or three in words, and build them only if words are not enough. To compare degrees of change, keep today's version beside them.
