# Pointing at the page

> Read when the user would rather show than describe: "this block here", "let me correct the words myself", or several small remarks on a running page.

A description of a place often leads to the wrong element. [assets/pointer.js](../assets/pointer.js) adds a small bar to the page in development. The user clicks an element and writes a remark, or edits the words directly, then copies the whole list for you. Nothing leaves their computer and no file changes until you work.

## Put it in

Copy the file where the project keeps its development helpers, and load it only in development:

```js
if (import.meta.env.DEV) import('./dev/pointer.js').then(({ pointer }) => pointer({ language: 'fr' }))
```

The condition depends on the tools of the project: `process.env.NODE_ENV === 'development'` in many of them. In a plain page, use `<script type="module">` and the project's local server, because browsers refuse modules opened as files.

Tell the user in two lines: **Point**, click, write, **Keep**. **Edit the words**, click a text, type, Enter. Escape goes back. **Copy** gives the list to paste here. The list survives a reload of the page, and disappears with the tab.

## When the list comes back

Each line has the address of the element, its words, its size for a remark, and the request. The first line gives the page and the width of the screen: a remark made on a phone may concern the phone only.

1. Find the source, not the copy on screen. Search for the words first, then for the class. Words may live in a translation file, a content manager or a database. If they come from live data, say where they are edited instead of writing them into the code.
2. Check whether the element is shared. "Bigger" on one card of a list concerns all of them, "bigger" on a shared button reaches other pages: ask once if the remark does not settle it.
3. New words go in as they were typed. Point out a spelling mistake, do not correct it silently. If the text exists in other languages, list what now needs translating.
4. Do the whole list in one pass, photograph, and answer with the same numbers.

Only a text that stands alone in its element can be edited in place. For a sentence with a link or bold words inside, the user points and writes the new sentence as a remark.

To try several versions of the element they pointed at, go on with [Versions to try](versions.md), at its real place in the page.

Remove the import when the work is over, or leave it if the project wants it. Check that it is absent from the production build: search the built files for `detach-pointer`.
