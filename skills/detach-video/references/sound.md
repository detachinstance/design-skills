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

The whole mix is brought near −14 LUFS, a usual level for online video, with its peaks held under −1 dB. Lower one effect with its `volume` rather than all of them. A film with a few isolated effects may stay quieter: it isn't pushed beyond +12 dB.

If the client gives another target, such as −23 LUFS for European television, do the final sound in an audio tool.
