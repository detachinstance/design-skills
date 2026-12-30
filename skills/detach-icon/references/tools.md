# Image tools

> Read before the first generation: choosing the tool, agreeing on the cost, using a key safely.

## Which tool

The rest of the work needs one thing: an image with the icons on a flat background, or already transparent. Any tool that gives this will do, so take the closest one and add nothing new to the user's life.

Closest means a tool you can call yourself in this session. Next comes a program or service the user already has, including another agent on the machine: give it the request file and the path to write. Only the user can add a new service; ask which one, and do not open an account for them. With no tool at all, draw in SVG if the style allows it, or hand over the request for them to paste where they like, then cut the image they bring back.

If several are equally close, one question decides: do approved icons exist? If yes, take the tool that accepts reference images, whatever its other qualities. If no, take the one that keeps to a layout of 9 or 16 places, with at least 1000 pixels per side. Judge from its description or from one trial image, not from its name.

## Agree first

Before anything that may cost money or use up credits, tell the user in one message: the tool, the number of images including the trial, the price per image if it is shown, or "price not shown", and which files will be sent. Wait for a yes. It covers that number of images, not more: ask again beyond it. Reference images leave the machine too, so never send private material without agreement.

Try once more after a failure only if you know the first attempt was not charged.

## Files

Some tools choose where they write. Copy the image into the working folder as `raw/<name>.png` and keep it: it allows another cut without another payment. Ask for a flat background even when the tool offers transparency, unless you have checked that its transparency keeps the edges and the holes clean. The size does not matter to the cutting script, it reads the real one.

## The script for OpenAI images

Use it only for case 3, when the user has chosen this service. It shows what would leave, and sends only with `--send`:

```sh
node <skill folder>/scripts/request-image.mjs --prompt-file raw/sheet-1.txt --out raw/sheet-1.png --model <name>
```

Read the current model name in the service's documentation: names change often. `--reference approved.png` adds an approved image and can be repeated. The script makes one image per run and never replaces a file. For another service, call it according to its own documentation, with the same rules.

## Keys

A key is a password that spends the user's money.

- Look first for what already works: a connected tool, or a variable already set. Do not ask for a key that is not needed: SVG, cutting and checks need none.
- The user stores it, in their own terminal. Never ask them to paste it here, and do not type it for them.
- Never write a key in a file, a command, a log or a reply. Do not print the variable to check it: run the script, it says if the key is missing.
- One entry per service. Do not reuse the key of another service or another account.

The script reads `OPENAI_API_KEY`, then the system keychain. To store the key there, the user runs one of these commands. It asks for the key without it appearing in the command:

```sh
# macOS
security add-generic-password -U -s detach-icon-openai -a "$USER" -w
# Linux, with secret-tool and an unlocked keyring
secret-tool store --label="detach-icon" service detach-icon-openai
```

On Windows and on servers, use the environment variable set by the user or by the secret store of the host. If a key does appear in the conversation, do not repeat it, and advise the user to replace it.
