# Interfaces in French

> Read when the task touches text, dates, prices, numbers, sorted lists, search or input in French.

Tone and word choice follow the product's rules, or `detach-ux-writing` if there are none. This page covers what breaks in the code.

## Length

French often takes more room than English. Check buttons, tabs, table headers and error messages with the real text. Widen or wrap before abbreviating.

## Typography

- Non-breaking space before `:` and inside « » quotes. Narrow non-breaking space before `;`, `!` and `?`. If the font draws the narrow one badly, use the ordinary non-breaking space everywhere.
- Non-breaking space between a number and what it counts: « 3 jours », « 20 places », « 45 € ». In « 3 h 30 », both spaces are non-breaking.
- A period uses an en dash: « 1973–2022 ».
- Make these spaces visible in the code: `\u00a0` and `\u202f` in JavaScript, JSON or Python, `&nbsp;` and `&#8239;` in HTML, or a shared function. An invisible special space is lost at the first copy and paste.
- Curly apostrophe `’` in displayed text, if the product follows that rule. Leave identifiers, keys and entered data alone.
- Capital on the first word only: « Voir les formations », not « Voir Les Formations ».
- Keep accents on capitals. Check that a tight `line-height` with `overflow: hidden` does not cut `É`.
- Set `lang="fr"` on the page or the passage. Hyphenation and screen readers depend on it.

## Numbers, prices and dates

In JavaScript, use `Intl` instead of joining strings by hand. In another language, keep the project's function if it gives the same result.

```js
new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(1234.5)
// 1 234,50 €

new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' }).format(date)
// 4 mars 2027
```

- `Intl` puts `U+202F` between thousands and `U+00A0` before `€` and `%`. A test that compares with an ordinary space fails while the screen is right.
- French usage is « 1er mars », but `Intl` writes « 1 mars ». Correct this case in the shared function.
- `new Date('2027-03-04')` means midnight **UTC**: displayed in New York, it becomes 3 March. For a day with no time, keep the string or fix the time zone.
- For an event, say whether the time is local to the place or to the reader.
- The week starts on Monday.
- Rounding must not change a price: €4,900 for 8 people is 612,50 € each, not 613 €. Show cents whenever there are some, or write « environ ».
- Say HT or TTC (before or after tax) when the amount requires it. Do not guess the rate: ask.

## Plurals

In French, 0 and 1 are singular: « 0 place », « 1 place », « 2 places ». The English test `n === 1` writes « 0 places ».

```js
const rule = new Intl.PluralRules('fr')
const places = (n) => `${n}\u00a0${rule.select(n) === 'one' ? 'place' : 'places'}`
```

`select()` also returns `many`, for example for 1,000,000: treat it as a plural. Make the whole phrase agree, not only the noun: « 2 places restantes ». For zero, a full phrase is often clearer: « Complet ».

## Sorting and searching

- Sort with `new Intl.Collator('fr').compare`. A plain `sort()` puts « Élodie » after « Zoé ».
- In a search, « elodie » must find « Élodie »: compare versions without accents and display the original. `normalize('NFD')` does not split `œ` and `æ`; replace them with `oe` and `ae` if the data contains such words.

```js
const key = (t) => t.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')
  .normalize('NFD').replace(/\p{Diacritic}/gu, '')
```

## Input

- `parseFloat('12,5')` returns `12`. Accept the comma, remove spaces between thousands, then validate.
- Postcode, phone number and SIRET are **text**: `01000` becomes `1000` as a number. Use `inputmode="numeric"`, not `type="number"`.
- Accept `06 12 34 56 78`, `0612345678` and `+33 6 12 34 56 78`. Clean them up in the code without scolding anyone. Do not refuse a foreign number without a business reason.
- A name can contain accents, spaces, hyphens and apostrophes: « Jean-Noël d’Hérouville » is valid.
- An error says what to do: « Indiquez une adresse e-mail complète, par exemple nom@domaine.fr. »

## Translation

- A translatable sentence is a whole sentence with its variables. Pieces glued together prevent agreement and word order.
- Do not translate values read by the code (`status: "queued"`): translate their label.
- Look for leftovers: `title`, `alt`, `aria-label`, `placeholder`, server messages, emails, the tab title.

## Check

A name with accents, a four-digit price, zero, one, two, the longest text, the smallest screen. Look at the line breaks: no line starts with `?` or `€`, and no number is separated from what it counts.
