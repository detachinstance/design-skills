# Feel: curves, springs, times

> Read when choosing the curves of a page, or when a movement is correct but feels heavy, dry or cheap.

## The first two images decide

After 33 ms, two images on an ordinary screen, `arrive` has covered 56 % of the way. `ease-in-out` over the same 220 ms has covered 5 %, and a soft spring starting from rest 10 %. All three "last a quarter of a second"; only the first one answers.

So when a control feels slow, change the curve before shortening it. A spring from rest is slow at the start by nature, since its speed is zero. It is worth it in two cases:

- the object **already has a speed**, because a finger has just thrown it;
- it is a **small thing that may bounce**: heart, badge, switch.

```css
:root {
  --arrive: cubic-bezier(.2, .8, .2, 1);      /* comes, answers */
  --leave: cubic-bezier(.4, 0, 1, .6);        /* goes */
  --slow-settle: cubic-bezier(.16, 1, .3, 1); /* a large picture, a first screen */
}
```

`node scripts/spring.mjs --all` prints the four springs: `tick` (232 ms), `settle` (490), `stage` (662), `lively` (383, passes its goal by 5 %). Take those you use. If the project has its own names, keep them.

## One voice for the whole page

One curve to come and one to go are enough. The rest is time: the same curve is light over 160 ms and has weight over 700. Five curves on one page sound like five people talking.

How long? Start from what the thing would weigh. One value each, to move by a third either way:

| It weighs like | Time | Distance or size at the start |
| --- | --- | --- |
| A key under the finger | 90 ms | down to .97 |
| A slip of paper: menu, hint | 170 ms | 6 px, .96 |
| A door: dialog, drawer | 280 ms | 12 px, or its full width |
| A painting: large photo, first screen | 720 ms | 1.05 |

A group follows its first member, 45 ms apart; the last one starts before 320 ms. Leaving takes two thirds of coming, accelerates, and goes less far. A longer distance needs a longer time, but less than in proportion: 100 px in 200 ms, 800 px in about 400.

The character of the product moves these numbers. A tool or a form stays in the lower half and never bounces. A gallery or a brand keeps its painting times, and shares one slow curve for photos, cards and controls. A game adds `lively` on badges only, on a base as steady as a tool's. A rough brand may cut, or move in `steps(4)`, if its still design has the same tone.

A large surface never bounces: with stiffness 380 and damping 12, a panel passes its end by 36 % and everybody sees the hole behind it. `spring.mjs --stiffness 380 --damping 12` tells you.

## Why it looks cheap

- **It comes from nowhere.** Grown from a point, or from the centre of the screen. Let it come out of the thing that was touched, or start at .95.
- **It has no main character.** Everything starts together by the same amount. The subject goes first; what it carries follows 40 to 70 ms later, over less distance.
- **It moves what must be read.** On hover, the photo moves inside its frame and the title stays. An arrow moves the way it points.
- **It asks to be watched.** It leaves as slowly as it came, or the next click has to wait.
- **It contradicts itself.** The old page goes left and the new one rises; opened from the right, it closes in a fade. One change has one direction, and closing is opening read backwards. If the button it came from has gone, fade in place rather than fly to a wrong spot.
