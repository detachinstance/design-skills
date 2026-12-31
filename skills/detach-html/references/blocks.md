# Blocks

> Read when you choose how to show something in the page. The styles are already in `assets/page.html`: copy the markup only.

Every sample below is invented. Replace it with believable content from the user's subject, in the reader's language.

## Choose

| To show | Block | Keep in mind |
| --- | --- | --- |
| What decides: price, dates, deadline | `facts` | Beside the title, four lines at most |
| The whole path at a glance | `steps across` | Three to five, before the demonstration |
| A path with its details | `steps` | Beside the screen it explains, in a `pair` |
| An assistant, a support exchange, a message | `window app` + `chat` | The moment where the value shows, not the greeting |
| A form filled in for you, one card per service | `window service` + `fields` | Real field names of that service |
| A command and its answer | `terminal` | Only if the reader uses a terminal |
| Any other screen | `window` | Build the part that matters in HTML |
| Before and after | `compare` | The better side comes last: it gets the accent |
| One to four strong figures | `numbers` | Unit and comparison under each |
| Several quantities side by side | `bars` | See [Charts](charts.md): what it must say comes first |
| Options against criteria | `table` in `scroll` | Say what differs, drop identical rows |
| The one idea to remember, or a change of tone | `panel dark` | One per page |
| An idea with no screen to show | `drawing` | See [Illustrations](illustrations.md) |
| A category, a result, a progress | `tag`, `state` | Words first: the colour only confirms |

## Arrange

- `pair`: two things read together, side by side, stacked on a phone. This is what keeps a page short.
- `columns`: equal items. Set the smallest width with `style="--least: 200px"` to fit four across.
- `card`, `card outlined`, `card raised`: soft background, border, or border with shadow. One kind per page is usually enough. A card inside a card is one too many.
- `panel`: a large rounded area for a module of its own. `hr` separates two parts when space is not enough.
- `<body class="squared">`: a faint grid behind the top of the page. It gives a plain page some texture. Leave it out if the brand has its own background or the page holds many tables.

## Overview strip

```html
<ol class="steps across">
  <li><h3>Send the video</h3><p>From your phone</p></li>
  <li><h3>Check the subtitles</h3><p>Two minutes</p></li>
  <li class="later"><h3>Publish</h3><p>When you are ready</p></li>
</ol>
```

`later` marks a step still to come. Do not repeat the same steps in full below the strip.

## Conversation

```html
<figure>
  <div class="window app">
    <header>Subtitle assistant</header>
    <div class="chat">
      <p class="me">Add subtitles to the interview, in French and English.</p>
      <p>Both versions are ready. Two names need your eye: “Maëlle” and “Kervran”.</p>
      <div><span class="state good">French, 214 lines</span><br><span class="state warn">English, 2 names to check</span></div>
    </div>
  </div>
  <figcaption>Example of an exchange.</figcaption>
</figure>
```

Four to six messages are enough. Let each answer contain something concrete: a title, a file, a choice. A message can hold a `state`, a `tag` or a short list.

## Service card

```html
<div class="columns">
  <div class="window service" style="--brand: #b3123b">
    <header>Photo network <span>Draft</span></header>
    <div>
      <dl class="fields">
        <div><dt>Title</dt><dd>Three ways to fold a map</dd></div>
        <div><dt>Topics</dt><dd><span class="tag">travel</span> <span class="tag">paper</span></dd></div>
        <div><dt>Cover</dt><dd><span class="state good">Vertical, ready</span></dd></div>
      </dl>
    </div>
  </div>
  <div class="window service" style="--brand: #14506e">
    <header>Video channel <span>Draft</span></header>
    <div>
      <dl class="fields">
        <div><dt>Title</dt><dd>Fold a map without tearing it</dd></div>
        <div><dt>Chapters</dt><dd>4</dd></div>
        <div><dt>Cover</dt><dd><span class="state warn">Wide format missing</span></dd></div>
      </dl>
    </div>
  </div>
</div>
```

`--brand` takes the real colour of the service, `--on-brand` the text on it if white is hard to read. The colour stays in the bar. Use this block to show in one look how the same content differs from one service to the next, instead of a paragraph listing the differences. Naming a service is fine; do not imitate its login or payment screens.

## Phone and paper sheet

```html
<div class="pair">
  <figure><div class="sheet"><strong>Borrow a tool</strong><p>☐ Drill</p><p>☐ Saw</p></div><figcaption>Day 1, on paper</figcaption></figure>
  <figure><div class="phone"><strong>Borrow a tool</strong><div class="card">Drill</div><span class="tag full">Book</span></div><figcaption>Day 2, on a phone</figcaption></figure>
</div>
```

Keep three to five lines inside. Beyond that, show only the part of the screen that matters.

## Terminal

```html
<div class="terminal">
  <header>Terminal</header>
  <pre><i>$</i> <b>subtitle interview.mp4 --to fr,en</b>
<span class="ok">✓</span> 214 lines written
<span class="look">!</span> 2 names to check
<i>Open</i> <span class="link">interview.fr.srt</span></pre>
</div>
```

`b` is what the person types, `i` what can be skipped, `ok`, `look` and `link` colour the answer. Shorten the output to the lines that matter.

## Dark module

```html
<div class="panel dark pair">
  <div>
    <h2>Nothing goes out before you say yes</h2>
    <p>You see the text, the image and the recipients. <mark>One button publishes.</mark></p>
  </div>
  <dl class="numbers">
    <div><dt>confirmation before publishing</dt><dd>1</dd></div>
  </dl>
</div>
```

Colours inside adapt by themselves, including tags, cards and links.

## Highlight, tags, states

```html
<p>You keep <mark>the last word</mark> on every title.</p>
<p><span class="tag">Neutral</span> <span class="tag full">Chosen</span> <span class="tag line">Optional</span> <span class="tag good">Included</span> <span class="tag warn">Limited</span> <span class="tag bad">Closed</span> <span class="tag info">New</span></p>
<p><span class="state good">Ready</span> <span class="state warn">To check</span> <span class="state bad">Refused</span> <span class="state">Not started</span></p>
```

One `mark` per section at most: when everything is highlighted, nothing is. `tag full` also serves as a small number badge.

## Make a replica believable

1. Pick one moment: the title appears, the form is filled, the error is explained.
2. Fill it like a real day: a plausible name, a real length, one imperfect line. No "Lorem", no "Item 1".
3. Keep the text at 14 px or more, even in small cards. If it does not fit, enlarge the card or show fewer fields.
4. Build it in HTML and CSS, so it stays sharp and light. Use a screenshot when the exact look of the product matters or when it is given to you.
5. Buttons inside are drawings: use `<span>`, not `<button>`, so nobody clicks for nothing.
6. Say "Example" in the caption. A replica must not pass for a real result, a real review or real sales.
