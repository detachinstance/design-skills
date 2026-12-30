# Files

> Read when the words live in code or in translation files.

## Find them all

Words hide in more places than the screen shows: `aria-label`, `alt`, `title`, `placeholder`, the tab title, `label` and `message` properties, notifications, server answers, validation rules, emails, system permission texts (`Info.plist`, `strings.xml`). Search for one string of the screen, then follow its neighbours. Note which texts are used in several places before changing one.

## Change only the words

- Keep keys, even badly named ones. A key is an address: renaming it breaks the screens that use it.
- Keep each variable exactly: `{name}`, `{{count}}`, `%s`, `%1$s`, `$t(…)`, `<b>`, `<0>`. Its place may move. Several bare `%s` keep their order, unless the format allows `%1$s`.
- Keep the file's own quoting, escapes, indentation and order, so that the comparison shows only the words.
- Do not translate values the code compares: `status === 'pending'`, a `value`, an event name, a route.
- Tests may look for the old text. Search for it, and report the tests to update.
- A text typed in the code while the project has translation files is a finding. Move it only if asked.

After editing, parse each file: `node -e "JSON.parse(require('fs').readFileSync('fr.json','utf8'))"` for JSON, `msgfmt --check` for PO if it is installed, the project's own build or type check for code. Then read the difference line by line.

## Plurals

Each language has its own forms. Do not copy the English conditions.

- In French, `one` serves 0, 1 and 1.5. So « 1 fichier » written in full in `one` shows "1" when there are none: use the variable. French also has `many`, for exactly one million for instance; keep it if the file has it.
- In English, `one` serves 1 only.
- ICU (`{count, plural, one {…} other {…}}`): keep `plural`, `select`, `one`, `other` and `#`. Put the whole sentence in each branch rather than gluing pieces around it. An exact `=0 {…}` lets zero have its own sentence.
- Separate keys (`seat_one`, `seat_other`): each language has the forms it needs, so the lists of keys may differ.
- PO: `msgid` stays as it is, `msgstr[0]`, `msgstr[1]` follow the `Plural-Forms` line at the top. For French, `plural=(n > 1)`. Remove the `fuzzy` mark only on a text you have really checked.
- `count === 1 ? '' : 's'` in the code writes « 0 places ». The words cannot repair it: report `count < 2`, or a plural function.

## Whole sentences

A sentence cut into pieces (`"You have " + n + " new " + thing`) cannot be translated: order and agreement change. Rewrite it as one string with variables if you may touch the code. Otherwise choose words that survive the cut, such as « Messages non lus : 3 », and report it.

A variable can hold anything: a long name, a word starting with a vowel (« de Omar » or « d’Omar »), a feminine word. Write around it: « Dossier : Omar ».

## Between languages

- Start from the meaning on the screen. If the source is unclear or wrong, say so before copying the fault into another language.
- Same fact, same promise, same number of choices in every language. Tone and sentence length may differ.
- Note for each new string where it appears and its limit in length, if the format has comments. Strings without context are translated wrongly: "Open" is « Ouvrir » or « Ouvert ».
- Correct languages you were not asked about? No. List the strings that will need the same change.
