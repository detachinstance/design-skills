# Versions to try

> Read when the user hesitates over one part of an interface, such as a menu, a card, a form or a step, and wants to try several versions in the real product.

[Directions](directions.md) compares the look of whole pages, side by side. Here the look is settled. What is open is how one piece behaves, and that is judged by using it, at full size, one version at a time.

If they can show the place better than describe it, or want to correct words themselves, see [Pointing at the page](point.md).

## Before building

Write what the versions must answer: "Is sharing quicker in a window or in a small panel?" Without a question, people choose the prettiest.

Then fix what does not change: the same data, text, colours, components and actions in every version. Three versions is the default, five the most. If the user named the options, build those.

Make them disagree about something real:

- **where it appears**: in the page, over it, beside it, on its own screen;
- **how much shows at once**: everything, step by step, or only what was asked for;
- **who does the work**: the person fills in, or the product suggests and the person corrects;
- **what the hand does**: click, type, drag, choose from a list;
- **what gets the space**: the content, the action, the result.

Round corners against square ones is a setting, not a version. If two versions would get the same remark, drop one. Name each after its idea, "Side panel" or "One question at a time", never "Modern" or "Version 2".

Say the names and ideas in one line each before coding, unless the user asked to see them straight away.

## Building

Put them on a page of the product that only developers reach, such as `/prototype/share`, with the real components and styles. Follow the project's habit for such pages. Nothing on the live pages changes yet, and the real actions are replaced by harmless ones: no email sent, no payment, no deletion.

One file per version and one for the shared data. Then add the switcher, [assets/switcher.js](../assets/switcher.js), copied beside the prototype.

In a plain page, opened through the project's local server because browsers refuse modules opened as files:

```html
<section data-version="Side panel">…</section>
<section data-version="Small menu">…</section>
<script type="module">
  import { switcher } from './switcher.js'
  switcher({ language: 'fr' })
</script>
```

In a component library, let the project show the version, so that only one exists at a time:

```jsx
const versions = { 'Side panel': SidePanel, 'Small menu': SmallMenu }
const [now, setNow] = useState({ name: Object.keys(versions)[0], turn: 0 })
useEffect(() => switcher({ names: Object.keys(versions), onChange: setNow }), [])
const Version = versions[now.name]
return <Version key={now.name + now.turn} />
```

The function returned removes the switcher. `turn` goes up at each replay, so the component starts again from nothing.

What the person gets: a button per version, the keys `1` to `9`, `R` to play the entrance again, `H` to hide the bar. The address keeps the version (`?version=2`), so a link opens the right one. The keys do nothing while someone types in a field.

## Before showing them

Use each version from beginning to end, with a mouse, a keyboard and a phone-sized window. Try long text, nothing to show, and an error. Photograph them:

```sh
node <skill>/scripts/shoot.mjs "http://localhost:3000/prototype/share?version=2" --sizes desktop,phone --out shots
```

All versions need the same care. A neglected one loses because it is unfinished, and the comparison says nothing.

Give the address, one line per version with what it gains and what it costs, and your recommendation. Ask which one, and what they would take from another. Then stop.

## After the choice

1. Build the chosen version in its real place, with the real actions, the missing states and the project's tests.
2. Apply the remarks. If they mix two versions, show the mix on the same prototype page first.
3. Remove the prototype page, the other versions and the switcher. Search the project for `switcher` and for the prototype's address. If the user wants to keep the trials, move them out of the product: [Where files go](workspace.md).
4. Write in one line what was chosen and why, where the project keeps its decisions.

If nobody chooses, keep the prototype and say it is still there. Do not put it in production by default.
