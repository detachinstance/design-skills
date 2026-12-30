# Actions that are hard to undo

> Read when the skill changes many things at once, deletes, spends, or fails expensively.

For one small change that can be undone, a preview and a yes are enough. Otherwise a yes proves little: the person approved a sentence, and nobody checked the four hundred operations behind it. So each of the three has its own part, and none can skip the others.

## The agent proposes

It reads, and writes what it intends to do in a file. Nothing else changes.

```json
{ "folder": "photos/2026", "operations": [
  { "id": "p-014", "do": "rename", "from": "IMG_2231.jpg", "to": "2026-05-12-marche.jpg", "only_if_sha256": "9f2c…" }
] }
```

Whatever must be verified has its own field. "Rename the photos sensibly" cannot be verified. The file contains no key and no personal detail that the work does not need.

## The person decides

They see a rehearsal made by the program, not the agent's summary of it: how many files, which ones disappear, what cannot be done, what it costs. Their yes belongs to that exact list, identified by its fingerprint. One changed line, and the rehearsal and the question begin again.

## The program obeys, but not blindly

It is the only one that writes. Before the rehearsal, and again before acting, it looks for a reason to refuse: an action it does not know, a name used twice, two operations that want the same file, a path leading outside the folder, a file that has changed since the list was made. It also knows the rules of the trade, which is why each skill has its own. **One reason is enough to write nothing at all.**

It verifies each operation once done. If one fails, the finished ones stay, and the error says which and why. The approved list is never modified. Progress goes in a second file, written under a temporary name and then renamed:

```json
{ "plan_sha256": "41ab…", "done": { "p-014": { "state": "ok", "proof": "2026-05-12-marche.jpg, same fingerprint" } } }
```

Started again, it reads that file and does only what is missing.

## Try to defeat it

Use a copy of a real folder, and look at the files afterwards rather than at the messages. Run one ordinary list to the end. Then be unpleasant: spoil the list, start the program without the agreement, edit a photo between the yes and the start, pull the plug halfway and start again. The folder must be either untouched or correct, and nothing done twice.
