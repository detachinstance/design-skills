# Forms

> Read when someone enters something and sends it. The worst fault is silent: people think they sent it, and nothing arrived.

## Clicking too early

A form handled by JavaScript appears before its code runs. A click at that moment reloads the page and can put an email address in the URL.

- Give the form a real destination (`method="post"` and `action`) when the server can receive it.
- Otherwise, ship the button with `disabled` and enable it in the script, once sending is wired up.
- Offer another way to get in touch inside `<noscript>`.

## While sending

- Block a second send as soon as the first one starts, in the code and not only in how the button looks.
- Say what is happening on the button: "Sending…". `disabled` can lose keyboard focus: prefer `aria-disabled="true"` with the block in the code, or restore focus afterwards.
- Also freeze the choices that change the result, such as the date or the number of places.
- Limit the wait. `fetch` does not give up by itself after a reasonable time.

```js
async function send(url, data) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`Response ${response.status}`)
  return response.json()
}
```

`fetch` does not throw for a 404 or 500 response: read `ok`. With a tool that cannot be cancelled, limit the wait with `Promise.race`, and remember that the request keeps going.

## Three endings, not two

| What you know | What to show |
| --- | --- |
| The server confirmed | Success, and what happens next |
| The server refused | The reason, and what the person can change |
| No answer | "We couldn't confirm your request", and how to check |

The third ending is the one most often forgotten. The server may have saved the request, so "failed" would be untrue. Only say "it's safe to try again" if the server recognises duplicates. For the wording, use `detach-ux-writing` if it is installed.

Keep what the person typed in the last two cases.

## Input errors

- Put the message next to the field and link it with `aria-describedby`. Set `aria-invalid="true"` on the field.
- On send, take the person to the first field to correct.
- Do not flag an incomplete address while it is still being typed.
- Validate again on the server. Validation in the page helps people; it does not protect data.

## Fields

- Use a visible label linked to the field. A `placeholder` disappears at the first letter.
- Set the right `type`, `autocomplete` and `inputmode`, so the phone offers the right keyboard and values.
- Use a text size of at least 16 px: below that, Safari zooms in on iPhone.
- Enter sends the form, except in a long text field.
- Enter also presses the **first** submit button of the form. A `<button>` without a type is one: put `type="button"` on "Remove", "Show password" and every other button that does not send.
- `maxlength` cuts pasted text without a word, and the field stays valid. For anything people paste, accept it all, show the count and what is over, and refuse on sending.

## Enter while composing

In Japanese, Chinese or Korean, Enter often confirms the word being composed. A `keydown` written by hand that sends on Enter then sends half a sentence. Check first:

```js
field.addEventListener('keydown', (e) => {
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter' && !e.shiftKey) sendMessage()
})
```

`keyCode` is old but still needed: [at the end of a composition, `isComposing` can already be false](https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event). The same goes for Escape, and for the arrows in a list of suggestions.

## Leaving before sending

**Warn** when a form has changed and is not saved. Add the `beforeunload` listener at the first change and remove it once saved.

- The browser chooses the words, and shows nothing if the person has not touched the page.
- It does not see a change of page inside an app: use the router's own guard.
- [It is not reliable on phones](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event). It does not replace a draft.

**Keep long text as a draft**, saved shortly after typing pauses and when the page is hidden (`visibilitychange`). `sessionStorage` survives a reload and stays in its tab. `localStorage` also survives closing, on a computer that may be shared. Say that a draft was restored, offer to erase it, and delete it once the server confirms.

Never store passwords, one-time codes, card or bank details, identity numbers, health information or files in it: any script on the page can read it. If in doubt, leave the field out. [State](state.md) covers what can go wrong with storage.

## Try

Server down, answer after thirty seconds, refusal, double click, missing script, Back button, a reload halfway, a paste longer than the limit. Always against a fake response.
