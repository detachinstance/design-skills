# A conversation with a model

> Read for a chat, an assistant, a generated text: from the question to the sources.

People read while the page is still being written. So what is written does not move any more, only the last words appear, and only one sign of life is active at a time. One attribute carries the whole life of an answer:

`data-state="thinking"` → `writing` → `done`, or `stopped`, or `failed`.

```html
<article class="answer" data-state="thinking" aria-busy="true">
  <p class="thought"><i></i><i></i><i></i> <span>Thinking</span></p>
  <div class="text"></div>
  <footer class="sources"></footer>
</article>
<button class="send swap" data-now="0"><span>Send</span><span>Stop</span></button><p role="status" class="visually-hidden"></p>
```

The button is the one cell with several labels of [A control](touch.md) (`.swap`).

```css
.thought i { display: inline-block; inline-size: 5px; block-size: 5px; border-radius: 3px; background: currentColor; opacity: .3; }
[data-state=thinking] .thought i { animation: think 1.1s ease-in-out infinite; } .thought i:nth-child(2) { animation-delay: .14s !important; } .thought i:nth-child(3) { animation-delay: .28s !important; }
@keyframes think { 45% { opacity: 1; translate: 0 -2px } }
.answer:not([data-state=thinking]) .thought { color: GrayText; } .answer:not([data-state=thinking]) .thought i { display: none; }
.text { white-space: pre-wrap; } .text .new { animation: ink .18s ease-out backwards; } @keyframes ink { from { opacity: 0; translate: 0 3px } }      /* text inside a line only fades */
.sources a { display: inline-block; animation: ink .2s calc(var(--i) * 45ms) ease-out backwards; }
@media (prefers-reduced-motion: reduce) { .thought i, .text .new, .sources a { animation: none !important; } }
```

```js
let running
async function ask(question, answer) {
  running?.abort(); const mine = running = new AbortController(), text = answer.querySelector('.text'), since = Date.now()
  const state = (s) => { answer.dataset.state = s; answer.ariaBusy = String(s === 'thinking' || s === 'writing') }
  const note = (t) => { answer.querySelector('.thought span').textContent = t }
  let store = '', timer
  const pour = (all) => {                               // whole words only, one node per group
    const end = all ? store.length : store.search(/\S{0,24}$/)     // 24: languages without spaces flow too
    if (end) text.append(Object.assign(document.createElement('span'), { className: 'new', textContent: store.slice(0, end) }))
    store = store.slice(end)
  }
  state('thinking'); note('Thinking'); send.dataset.now = 1
  try {
    for await (const piece of stream(question, mine.signal)) {
      if (answer.dataset.state === 'thinking') { state('writing'); note(`Thought for ${((Date.now() - since) / 1000).toFixed(1)} s`) }
      store += piece; timer ??= setTimeout(() => { timer = null; pour() }, 60)
    }
    clearTimeout(timer); pour(true); state('done'); status.textContent = 'Answer complete'
  } catch (e) {
    clearTimeout(timer); if (e.name !== 'AbortError') tellFailure(e)
    const stopped = e.name === 'AbortError'; state(stopped ? 'stopped' : 'failed'); note(stopped ? 'Stopped' : 'Not finished')
  } finally { if (running === mine) { running = null; send.dataset.now = 0 } }
}
send.onclick = () => running ? running.abort() : ask(...question())     // question(): the text typed, and a new empty answer
```

## Who moves what

### The reader's hand comes first

**Stopping.** The words stop on the image of the click: abort the request **and** empty the store. What is written stays, with a small "Stopped". The button turns from square to arrow in 230 ms. **Avoid** half a second of text after the click: people click again and send.

**Following the text.** Keep the bottom in view only while the reader is at the bottom. If they scroll up, stop, and show "To the latest".

```js
const low = () => box.scrollHeight - box.scrollTop - box.clientHeight < 40
let follow_ = true, was = 0       // only a movement upwards stops following: text that arrives also takes the bottom away
box.addEventListener('scroll', () => { follow_ = low() || (follow_ && box.scrollTop >= was); was = box.scrollTop; latest.hidden = follow_ }, { passive: true })
latest.onclick = () => { follow_ = latest.hidden = true; box.scrollTop = box.scrollHeight }
new ResizeObserver(() => { if (follow_) box.scrollTop = box.scrollHeight }).observe(box.firstElementChild)
```

**Asking again.** The former answer goes upwards by 6 px in 200 to 260 ms, the zone keeps its height meanwhile (`min-height`), the new one is written in the same place, and "2 / 2" lets people return to the first. **Avoid** a page that collapses and grows back, and two texts one over the other.

### What the model shows

**Thinking.** Three dots of 5 px, 140 ms apart, 1.1 s per breath, and a line that says what is being done. They stop with the first word: the line folds into "Thought for 2.4 s". No glowing border and turning logo on top.

**Writing.** Groups of 3 to 8 letters or a few words every 60 ms or so, each fading in over 180 ms (a blur of 2 px is acceptable). Text already there keeps its nodes: setting `innerHTML` again for each piece makes the whole answer blink. No thick blinking caret. When Markdown is rendered, render complete blocks once and stream only the last one. Announce the end once instead of reading every group.

**What comes in a frame.** Code: at the opening fence, the frame arrives at once at its place (6 px, .985, 400 ms) and lines enter it; no hesitation between paragraph and frame while the fence is incomplete. "Copy" and "Copied" share one cell, so the bar does not move. A tool: one line per call, with its name, its state and a chevron; what it received and answered stays in a closed fold ([Something opens](open.md)).

**A long task.** One list, in the order things happen. A step has four states: to come, running, done, failed. Only the running one is alive. When it ends, its mark is replaced in the same cell (180 ms) and the next one starts to breathe 80 ms later. A finished group folds into one line, "6 files read", unless the reader opened it: what a hand opened, only a hand closes. A failed step stays open with its reason. Show a duration that is measured; never a percentage nobody calculated.

**Sources.** After the last word: at most 300 ms for all of them, 45 ms apart, 4 px. The number in the text opens a small card at its own place, in 200 ms, from .96 ([menu](open.md)). Not from the centre of the page.

### What waits for a person

The model asks before it sends, pays, deletes or publishes. That moment must be calm, because the answer matters more than the movement.

```html
<section class="ask" data-state="waiting" aria-labelledby="ask-7">
  <h3 id="ask-7">Send this e-mail to 214 members?</h3>
  <details><summary>Read the e-mail</summary>…</details>
  <p class="end"><button>Send to 214 members</button> <button>Don’t send</button></p>
</section>
```

- **It arrives** where the conversation is, once: 8 px and a fade, in 200 ms. Everything else that moves stops, and the running step says "Waiting for you". It does not shake, blink or cover the page. Leave the focus where the person is typing, and announce the request in the status line.
- **The buttons do not move** under the finger. If the request changes while someone reads it, show a new request; never swap the text of a button already on screen.
- **No countdown** that accepts by itself, and no pre-pressed "yes". If the request expires, it closes as refused and says so.
- **The answer stays.** The two buttons give way, in the same height, to "Sent at 14:05" or "Not sent" (180 ms), then the section folds to one line that can be reopened. Only show "Sent" when the server has confirmed it; until then, "Sending…".
- **Several requests** make a list, not a pile of windows. The one answered folds and the others move up in 220 ms. The next one never lands under a pointer about to click: wait for the movement to end before accepting a click on it.

### Around the text

**Something listens or speaks.** A shape that follows the level of the sound says "I hear you", never "I am 60 % done". Without sound it rests; no invented trembling.

**In calm mode** groups appear without a fade, the dots are still and the words "Thinking" and "Stopped" do the work.

## Check

`film.mjs page.html --click ".send" --timeline 3000@".answer"`: in every image, the text already there is at the same place. Then stop in the middle, twice, and compare the text one second later. For a request, press its button twice quickly: the action must happen once.
