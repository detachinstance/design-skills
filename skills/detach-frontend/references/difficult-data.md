# Difficult data

> Read when a screen looks right with tidy examples and is about to receive real data.

A screen is usually drawn with short names, a photo for everyone and a round number. Fill it with the hardest data it can really receive, look at what gives way, and repair the cause.

## 1. List what changes

Read the code of the screen. For each value it shows, note where it comes from, whether it can be missing, and its limit. Do not forget the total in the title, dates, statuses, button labels, images and the number of rows.

Look for the limit in this order: the database schema, the server's validation, the import or service that supplies the value, then the form. A `maxlength` in the form alone does not protect the screen from older rows or an import.

- **The data allows it**: test it, even if it is rare.
- **The data forbids it**: leave it out. A 300-character name is not a fault if the column stops at 80.
- **No limit found**: say so, and choose a long value that a person could really have.

Try both sides of each limit: a value exactly at it, and one past it. At the limit everything must hold. One past must be refused with a message, never cut in silence or answered with an error page.

Units differ. `maxlength` counts most emoji as two or more, while a `varchar(80)` in PostgreSQL counts characters.

## 2. Choose the values

Take the lines that apply. Spread the difficulties over several rows, so that one does not hide another.

| What | Try | Look for |
| --- | --- | --- |
| Short text | `O`, `Li` | A box that collapses, initials that need two letters |
| Long name | `Anne-Éléonore Vandenbroucke-Lachassagne` | A neighbour pushed out, a photo squashed |
| Text that cannot break | `anne-eleonore.vandenbroucke-lachassagne@comptabilite.example.org`, a long web address | A page that slides sideways |
| Nothing | `null`, an empty string, a field that is absent | `null` or `undefined` on screen, a separator left alone |
| How many | 0, 1, 2, and the most the screen can receive | « 0 places », an empty page with no explanation, slow scrolling |
| Numbers | 0, a negative amount, cents, the column's maximum (2,147,483,647 for a PostgreSQL `integer`) | A minus sign alone on its line, columns that no longer line up |
| Another alphabet | `王小明`, `Nguyễn Thị Ngọc Ánh`, `ณัฐวุฒิ` | Accents cut by a tight line height, missing characters |
| Right to left | `ليلى منصور`, `נועה לוי`, next to a number | A number or a bracket that changes sides |
| Emoji | `👩🏽‍🚀 Zoé` | Initials that show half a character |
| Images | Absent, address that fails, very tall, very wide | A broken image, a stretched face |
| French labels | « Se désinscrire », « Télécharger la facture » | A button sized for "Leave" or "Invoice" |

In French, 0 and 1 are singular. [Interfaces in French](french-ui.md) has the function.

Use invented people and addresses at `example.org`, never a copy of real customers.

## 3. Switch between the two

Put the difficult data beside the normal examples, with the same shape, and let it in where the screen reads its data. Do not edit the HTML or CSS to imitate a fault.

With Vite, for example:

```js
export async function readMembers() {
  if (import.meta.env.DEV) {
    const wanted = new URLSearchParams(location.search).get('data')
    if (wanted) return (await import('./members.difficult.js')).sets[wanted]
  }
  return fetch('/api/members').then((r) => r.json())
}
```

`?data=difficult`, `?data=none`, `?data=one` and `?data=many` then open each set, and the address survives a reload. If the user prefers a control, add a small one that changes this address, inside the same condition. Elsewhere, use the project's own development flag.

- **Never in production.** Build the site, then search the result for a name found only in the difficult set. Finding it means the condition does not work.
- **Never in a real database.** The set stays in a file. While it is shown, buttons that save, pay or send must reach a fake response.

## 4. Look

Run the check on each set, with screenshots:

```sh
node <skill folder>/scripts/check.mjs "http://localhost:3000/members?data=difficult" --screenshots <temporary folder>
```

It finds what overflows, is cut or overlaps, and missing images. It does not notice « 0 membres », the word `null` or a wrong initial: read the screenshots for those.

### Open, save, reopen

If the screen edits these values, take each one, open its form, save **without changing anything**, then reopen it. Compare what is stored before and after, not what is displayed.

Saving nothing must change nothing. The usual losses: `null` becomes an empty string, `01000` loses its zero, `12,50` becomes 12, a date moves back a day, a line break or an outside space goes, `&` becomes `&amp;`, a value missing from the list becomes the first choice, a long text is cut. Setting a value by script passes over `maxlength`, so an old long value looks fine until someone edits it.

Use a test server, or a fake response that keeps what it receives. If a change is intended, such as trimming spaces, check that a second save changes nothing more.

## 5. Repair

Repair the cause in the shared component, not in the difficult row. [Layout](layout.md) covers overflow. For the rest:

- **Missing value**: remove its line and its separator, or write what is missing if the person can act on it.
- **Missing image**: a neutral drawing or initials, at the same size. Take initials with `Intl.Segmenter`, which keeps an emoji or an accented letter whole.
- **Mixed directions**: put the value in `<bdi>`, or give its element `dir="auto"`.
- **Long text**: wrap what identifies a person or a thing. Shorten secondary text only, and keep the full version reachable. Never shorten an amount or a date.
- **Very long list**: load it in parts.

Wrapping or shortening may change the design. If both are reasonable, make a recommendation and ask. If the request was only a review, stop before this step.

Then open every set again, the normal one included.

## 6. Report

For each fault: the value, the screen and size, what happens, why, and the file and line of the repair. Then say what held, which limits were not found, and how to open the difficult data again.
