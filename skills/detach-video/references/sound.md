# Sound

> Read when the film has effects, music or a voice, or when the review reports something about its sound.

## Effects

`node <skill folder>/scripts/sound.mjs --list` names them, and `--write <folder>` makes WAV files to listen to.

| Effect | Suits |
| --- | --- |
| `click`, `tap`, `key` | A mouse, a finger, a keyboard. The cursor adds the first two by itself |
| `pop` | Something small appears |
| `tick` | A value or a state changes |
| `whoosh` | The camera or a large panel moves |
| `thud` | Something heavy lands |
| `rise` | The second and a half before the strongest moment |
| `chime` | It worked |
| `bell` | The name, the end |

They're calculated, always the same, and belong to nobody else. For another sound, put a file beside the page and give its name: `film.sound('door.wav', 3.2)`.

- The sound falls on the contact, not on the start of the movement. If a card lands 0.2 s after it starts, so does the sound.
- `rise` lasts 1.4 s: start it 1.4 s early.
- Not everything makes a sound. For five cards, one `pop` each at low volume, or one for the group.
- One loud moment in the film. The others are at 0.3 to 0.8.
- A short silence before the strongest moment costs nothing and is always heard.

## A tune without music or network

If the user has no track and wants none, a few plucked notes calculated from the moments of the film say more than silence, and carry no rights. Write the file once with Node.js, then listen, or ask the user to:

```js
// node tune.mjs: writes tune.wav. notes: [second, MIDI number, volume]. 60 is the middle C.
import { writeFileSync } from 'node:fs'
const notes = [[0.4, 62, .5], [0.8, 65, .5], [1.2, 69, .6], [3, 74, .8]], seconds = 5, R = 48000, out = new Float32Array(seconds * R)
for (const [at, midi, v] of notes) {
  const n = Math.round(R / (440 * 2 ** ((midi - 69) / 12))), string = Array.from({ length: n }, (_, i) => (Math.sin(i * 127.1) * 43758.5) % 1)          // always the same "chance"
  for (let i = 0, o = Math.round(at * R); i < 2 * R && o + i < out.length; i++) { out[o + i] += string[i % n] * v * .5 * Math.min(1, (2 * R - i) / 4800); string[i % n] = (string[i % n] + string[(i + 1) % n]) * .498 }
}
const top = out.reduce((m, x) => Math.max(m, Math.abs(x)), 0) || 1, head = Buffer.alloc(44)
head.write('RIFF'); head.writeUInt32LE(36 + out.length * 2, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22)
head.writeUInt32LE(R, 24); head.writeUInt32LE(R * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(out.length * 2, 40)
writeFileSync('tune.wav', Buffer.concat([head, Buffer.from(Int16Array.from(out, (x) => x / top * 26000).buffer)]))
```

If the film has a chain, do not copy its moments by hand. Put `window.T = T` in the page and read them there: `const { page } = await openFilm(await openBrowser(), 'index.html'), T = await page.evaluate(() => window.T)`, with both functions from `scripts/common.mjs`. Close the browser afterwards.

Then `film.sound('tune.wav', 0, { volume: 0.8 })`. Five notes of one scale are enough. The important ones fall on the contacts, and the last on the message. Say when you hand over that it was calculated, and that nobody has listened to it.

## Music

The skill has none and doesn't fetch any. If the user has a track, copy it beside the page:

```js
film.music('music.mp3', { volume: 0.5, from: 12, fadeIn: 0.4, fadeOut: 1.8 })
```

`from` is the second of the track to start at: skip the slow introduction. Set the strongest moment of the film on a strong moment of the track. It's easier to move the film than the music. If you can't hear, ask the user for the second where the track opens up.

If they have none, suggest where to look and let them choose: [Openverse](https://openverse.org) and [Free Music Archive](https://freemusicarchive.org) show the licence of each track, and paid libraries sell one that covers commercial films. Before using a track, read its own page and check:

- **commercial use**, if the film promotes something. "NC" forbids it;
- **use with pictures.** Under Creative Commons, setting music to a film counts as adapting it, so "ND" forbids it;
- **the credit** required, and where it goes;
- **where the film will be shown.** A licence for social networks may not cover advertising or television;
- **automatic claims.** Platforms can recognise a track even when it was paid for. Keep the receipt or the licence page.

"Royalty-free" doesn't mean free, and a well-known song is never free because the extract is short. Keep the title, author, address and licence in `credits.md`.

## Voice

```js
film.voice('line-1.wav', { at: 1.2 })
```

One file per sentence makes it easier to move them. The music goes down when the voice speaks and comes back after it.

Record or generate the voice before animating: the pictures follow it, not the reverse. Count about 140 words a minute in English or in French, then leave some air. Put the sentence in `say` in the scene, so that it appears in the storyboard. What the voice says, the picture shows; it doesn't write it out again, except as subtitles.

A cloned or imitated voice needs the agreement of the person it belongs to.

## Levels

The whole mix is brought near −14 LUFS, a usual level for online video, with its peaks held under −1 dB. In the MP4, compression may bring them up to about −0.5: the review only reports what goes above −0.3. Lower one effect with its `volume` rather than all of them. A film with a few isolated effects may stay quieter: it isn't pushed beyond +12 dB.

If the client gives another target, such as −23 LUFS for European television, do the final sound in an audio tool.
