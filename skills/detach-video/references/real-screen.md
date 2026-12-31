# Filming a real site or app

> Read to make a film out of real pages, seen as if a camera stood in front of the screen. For an invented or rebuilt interface, start from `window.html` instead.

A screen recording shows everything at once, flat, at the speed of a mouse. A camera chooses. It comes close to one thing, lets the rest go soft, and moves on. The page fills the picture: no room, no laptop drawn around it. A drawn device would be an invention, and it makes the text smaller.

## Contents

[What may be filmed](#what-may-be-filmed) · [The story](#the-story) · [Take the captures](#take-the-captures) · [Place the camera](#place-the-camera) · [What must be read](#what-must-be-read) · [Check](#check) · [What goes wrong](#what-goes-wrong)

## What may be filmed

- The user's own product, or pages they have the right to show. Ask if you aren't sure.
- Public pages, or a demonstration account filled with example data. Never a sign-in, an account, a payment, or somebody's private data. The capture tool refuses a page that asks for a password, a code or a card.
- What is on the screen, exactly. Don't add a figure, a customer or a function in the page, and don't hide a fault of the product to make the film nicer: tell the user about it, and choose another shot while they repair it.
- Nothing is sent. The tool stops every request that would send data, including visitor counters, and won't click on a button that submits a form.
- A person's face on the page is still a person's face. That it is on the site doesn't mean they agreed to a film: ask.

[Pictures and facts](pictures.md) has the rules for labels, rights and credits.

## The story

[Direction](direction.md) holds for this film too. A site is not a story: a tour of its menu is the film to put aside. Look for the sentence of the site that the other pages prove, then keep only those.

- One idea per shot. A promise, two to four proofs, an end.
- Open close, on a detail that makes one ask what it is. The whole page in the first picture says "screen recording" and is too small to read.
- At each cut, change both the scale and the side: near then wide, turned to the left then to the right. Two shots of the same page with nearly the same frame look like a mistake.
- Cut straight, while both cameras are moving. The new shot is already on its way: no fade, no start from rest. [A cut on a movement](scenes.md#a-cut-on-a-movement) explains how speeds meet.
- A shape that comes back does more than a sentence: a hand and another hand, a button and what it opens. Look for such pairs in the captures.
- The first picture isn't black and doesn't fade in: it is often the one shown before anyone presses play.
- End on the name or the logo as the site shows it, and let it rest two seconds without moving.

## Take the captures

First list what a page contains, with a selector for each thing:

```sh
node <skill folder>/scripts/capture-site.mjs https://site.example/ --list
```

Then write a plan. `aim` gives names to the elements that the camera will look at or focus on. Aiming by name survives a change of the page: take the captures again, and the film follows.

```json
{
  "viewport": [1440, 900],
  "scale": 3,
  "hide": [".chat-button"],
  "block": ["analytics.example"],
  "screens": {
    "home":  { "url": "https://site.example/", "aim": { "title": "h1", "end": { "in": "h1", "text": "in one hour" }, "photo": "main img" } },
    "price": { "url": "https://site.example/offer", "from": "#prices", "height": 800, "scale": 4, "aim": { "first": "#prices li:nth-child(1)", "last": "#prices li:last-child" } }
  }
}
```

```sh
node <skill folder>/scripts/capture-site.mjs plan.json --out my-film/screens
```

| Key | Use |
| --- | --- |
| `viewport`, `phone` | The real size of the device, so that the page has its real layout. `"phone": true` with `[390, 844]` for a phone |
| `scale` | Points for each pixel of the page: 2 for a wide shot, 4 or 5 for a close one. The camera says when it isn't enough |
| `from`, `margin`, `height` | Start above an element that is far down, and stop there. The picture may be 8,192 points high and wide at most |
| `view` | Only what a visitor sees with this element in the middle: for a page whose content depends on the scroll |
| `click` | Before the capture: refuse the cookies, close a window, open a menu |
| `hide` | What passes in front and isn't the subject, such as a chat button. Not a fault |
| `avoid`, `avoidText` | What must never enter the frame. The camera reports it. Unfinished words such as "lorem ipsum" are found without asking |
| `block` | Hosts never to contact |
| `wait` | Milliseconds to add, for a drawing that starts late |

A key at the top applies to every screen. The tool scrolls through the page to load the pictures and let things arrive, waits for the fonts, comes back to the top, then waits for two identical pictures. A bar fixed at the top stays where a visitor sees it first. Other fixed elements, such as a cookie banner, are hidden and named: check that none was the subject.

**Look at every capture**, flat, before any camera. `home-check.jpg` frames each aimed element in colour. A picture that isn't loaded, a menu left open or a wrong element costs a minute here and an hour in the film.

For an app that has no public address, take the captures by hand, at two or more points per pixel, and write `screens.js` in the same form: `window.SCREENS = { home: { src: 'data:image/png;base64,…', w: 390, h: 844, scale: 3, boxes: { title: { x, y, w, h, text, size } } } }`, in pixels of the page.

## Place the camera

```sh
cp <skill folder>/assets/film.js <skill folder>/assets/screen.js my-film/
cp <skill folder>/assets/screen.html my-film/index.html
```

```js
const film = Film({ width: 1920, height: 1080, seconds: 12 }), screen = Screen(film, SCREENS)
screen.shot('home', {
  from: 0, to: 3,
  start: { aim: 'photo', fill: 0.9, turn: 24, tilt: 6 },
  end: { aim: 'title', turn: 12 },                            // what is not repeated stays as at the start
  focus: [{ on: 'photo' }, { on: 'title', at: 1.2, for: 0.6 }],
  read: 'title',
})
```

| Setting | Effect |
| --- | --- |
| `aim` | A name, several names to hold together, a share of one (`{ of: 'photo', part: [0, 0, 0.5, 1] }`), or a box |
| `fill`, `shift` | Share of the picture taken by the target, and its distance from the middle, as with `look` in [Movement](movement.md) |
| `turn`, `tilt`, `roll` | Degrees. Positive `turn`: the camera stands to the right of the target. Positive `tilt`: it stands below |
| `focus` | What is sharp. Without it, the middle of the picture. A second entry moves the focus, `at` a second of the film |
| `lens` | Size of the opening: more gives more blur. For the whole film as an option of `Screen`, or for one shot |
| `ease`, `rest` | `linear` by default, so that the camera moves through the cuts. For the last shot, `ease: 'out'` and `rest: 2` |
| `read` | The texts that the viewer must read, for the review |

The screen is a flat plane, and the distance of each of its points is known. The blur is calculated from it, as a lens does: soft where the page goes away from what is in focus, never a filter over the whole picture. This has a consequence: **seen from the front, everything is sharp**. To separate two elements, turn the camera, come closer, or open the lens.

Five movements are enough:

- **Close-up**: one element, slightly turned, that grows by a tenth.
- **Slow push**: `fill` goes up a little, and `turn` comes back towards 0. It says "read this".
- **Slide along a row**: `aim` goes from the first element to the last. The eye must be able to rest on one of them before it leaves.
- **Turn**: the same `aim`, another `turn`. For a picture or an object, not for a sentence.
- **Change of focus**: two elements at different distances, half a second to go from one to the other. The camera nearly stops meanwhile, or nobody sees it.

A little grain and a very faint reflection are there by default: `grain` and `gloss`, 0 to remove them. Grain hides the bands in soft areas, and makes the file heavier. For a film in 4K, give `quality: 2` to `Screen`, or the picture will only be enlarged.

`screen.js` draws in `#film`, behind `#world`: a caption, a cursor or a sound from `film.js` goes over it as usual.

## What must be read

- A sentence to read is held nearly from the front, with a small `lens`. Turned further, its first or last word goes soft: that is the most common fault here.
- Mark it with `read`. The review then counts it as readable only while it is whole in the picture **and** sharp at both ends, and measures its size on a phone and its contrast in the finished film.
- Aim at the whole title, even if only its first line matters. A second line cut by the frame attracts the eye.
- During a slide, a text can be read if it crosses less than about a third of the picture in a second. Faster, it is texture: don't mark it, and don't count on it.
- If there isn't time, lengthen the shot or choose a shorter text. Don't add a caption that repeats the page.

## Check

Follow steps 5 to 7 of the skill. `record.mjs` also prints what the camera noticed: the edge of the page in the picture, too few points, something to avoid. It tries thirteen moments per shot, so look at the rest yourself:

1. The last picture of a shot beside the first of the next, for each cut.
2. For each change of focus, the moment before, the middle and the moment after.
3. The first and last picture of each movement: no empty edge, no word cut, nothing stretched.
4. The film beside the site: the same words, the same figures, still online today. Note the date of the captures on the direction page.

## What goes wrong

| You see | Cause and remedy |
| --- | --- |
| An element is refused as empty | It hasn't arrived, or needs a gesture. Use `view`, `click` or `wait` |
| "is itself invisible, but something is drawn at its place" | The page draws it another way, on a canvas for instance. Look at the picture: the place is usually right |
| A dark band at the edge | The camera sees past the page. Reduce `turn`, move with `shift`, or capture more with `height` |
| A logo in a header can't be centred | There is no page above it. Place it in the upper part with a negative `shift`, and come close enough to leave the title below out of the picture |
| Everything is sharp, and looks flat | The camera is in front, or too far. Turn, come closer, open the lens |
| The picture is soft everywhere | Too few points: capture that screen again at a larger `scale` |
| A capture says something never stops | A game, a video or a carousel. The film shows one moment of it: choose it with `wait` |
| A part of the page is missing | A request was stopped. If the page needs to send something to load its content, add `--allow-post`, after checking that it is safe |
