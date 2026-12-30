# Ordering images and shots

> Read before the first use of `generate.mjs`: which service, how to agree on the price, where the key goes, what to do after a cut.

## Which way

A tool you can already call in this session comes first: it needs no key. Then the user's own subscription on a site, where they paste the prompt. The script is for a user who has, or wants, a key for one of these services:

| `--with` | Images | Shots | What to know |
| --- | --- | --- | --- |
| `magnific` | Yes, transparent too | First and last image, 480p or 768p, 5 to 15 s | Gives the exact price, in credits, before making anything. `--seed` works |
| `higgsfield` | Yes, never transparent | First and last image, 2K, 5 to 15 s | Gives the exact price, in dollars. A failed or rejected order is not charged |
| `gemini` | Yes, transparent too | First and last image, 360p to 4K, 3 to 10 s, only 16:9 or 9:16 | The script works out the price from the public rates. It always adds a sound: `prepare.mjs` removes it |
| `openai` | Yes, transparent too | None: this service closed in September 2026 | Price known for 1:1, 3:2 and 2:3 with `--size 1k` only |

A subscription to ChatGPT or to the Gemini app does not include these orders: they are billed apart, on a developer account. Say it before the user opens one. With Magnific, "unlimited" offers do not cover them either.

The user chooses the service, since they pay it. Images and shots may come from two different ones.

## Three steps

```sh
node <skill folder>/scripts/generate.mjs video shot-1.txt shots/1.mp4 --with magnific --first images/K0-green.png --last images/K1-green.png
node <skill folder>/scripts/generate.mjs video shot-1.txt shots/1.mp4 --with magnific --first images/K0-green.png --last images/K1-green.png --price
node <skill folder>/scripts/generate.mjs video shot-1.txt shots/1.mp4 --with magnific --first images/K0-green.png --last images/K1-green.png --send --most 90
```

1. **Show.** Nothing leaves the computer. The script checks the shape, the length, the definition and the images, and says what would leave.
2. **Price.** Magnific and Higgsfield receive the prompt and the images to work it out, without making anything. If those images are private, ask first. For the other two, the price is estimated here, without the text and images sent: say that the bill may be slightly higher.
3. **Send.** Only after a yes to this order at this price. `--most` is the amount the user accepted: above it, nothing is ordered. If no price exists, tell them; `--unpriced` is only for a user who accepts that.

One order, one image or one shot. A yes covers that order, not the next.

For images:

```sh
node <skill folder>/scripts/generate.mjs image K0.txt images/K0.png --with gemini --ratio 16:9 --clear
node <skill folder>/scripts/generate.mjs image K1.txt images/K1.png --with gemini --ratio 16:9 --clear --ref images/K0.png
```

`--clear` asks for a transparent background, then checks that it really is. `--ref` gives the images to follow, in the order the prompt names them.

From the second shot on, the script asks for the approval of the first: `--shot 2 --pilot pilot.json`. If the shots follow without a cut, add `--after shots/1-ends/last.png` and give that same file as `--first`.

## What comes back

- The file, under the name you chose. Nothing is ever replaced.
- For a shot, a folder `1-ends` with its real first and last images.
- An order sheet, `1.mp4.job.json`: prompt, model, settings, price, fingerprints of the images. No key and no link in it once the order is over. Keep it with the sources.

Exit code 1 means that the result is saved but something is wrong: another shape than asked, or a background painted instead of transparent.

## After a cut

The order sheet is written before the request leaves, so the script knows what may already have been paid.

- **"Already ordered"**, or cut while waiting: `node <skill folder>/scripts/generate.mjs fetch shots/1.mp4.job.json`. Collecting is free.
- **"May have been charged"**: the answer to the order was lost. The user looks at their account. If nothing was charged, delete the order sheet and start again. With Higgsfield, `fetch` sends the same order again and it counts once.
- **Refused**: correct what the message says. The sheet does not block a new try.

Services keep results for a limited time, a week for Higgsfield. Collect them the same day.

## The key

A key is a password that spends money. The user creates it on the site of the service and stores it themselves, in their own terminal, never here:

```sh
# macOS: asks for the key without showing it
security add-generic-password -U -s detach-motion-magnific -a "$USER" -w
# Linux, with secret-tool and an unlocked keyring
secret-tool store --label="detach-motion" service detach-motion-magnific
```

Replace `magnific` with `higgsfield`, `gemini` or `openai`. Higgsfield gives two parts: store them together, as `id:secret`. On Windows or on a server, the user sets `MAGNIFIC_API_KEY`, `HIGGSFIELD_API_KEY`, `GEMINI_API_KEY` or `OPENAI_API_KEY`, which are read first everywhere.

To know whether a key is there, run `--price`: the script says if it is missing. Never print it. If a key appears in the conversation, do not repeat it, and advise the user to replace it. When the service allows it, suggest a spending limit on the key.

## Models and prices change

The script uses the models that were current on 30 December 2026. If a service says that a model no longer exists, read its documentation and give the new name with `--model`; the price is then unknown for Gemini and OpenAI. For Higgsfield the script must be changed, because each of its models names its fields differently. Never switch model without saying so: the user agreed to another one.

Gemini often cuts a shot into several views by itself. Write in the prompt "one single continuous shot, no cut".
