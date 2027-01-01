# A check on each pull request

> Read when the user wants to stop new problems from entering. To correct an agent while it works, see [A check after each edit](each-edit.md).

## What it does

```sh
node <skill>/scripts/check-system.mjs path/to/project --since origin/main
```

It reads the project twice: as it is now, and as it was where the branch left `main`. It prints only what was added, with file, line, reason and repair, and exits with 1 if there is a new fault. Old faults, even moved to another line or another file, stay silent. So a project full of old mistakes can start today.

It gives no score. A threshold on a score blocks someone for faults that are not theirs, and lets a new fault pass as long as the average is good.

## Try it here first

Run the command in the current branch. Then add one hand-written copy of a named value in a scratch branch or copy, run it again, and check that it is found. Look at the findings of the last few merged branches too, with `--since <commit>`: if half of them would have annoyed the team for nothing, correct the names or use `--skip` and `--exclude` before switching it on.

## With GitHub Actions

The skill must be in the repository, for example where `npx skills add` put it. Replace the path by the real one, and `main` by the target branch if it has another name.

```yaml
name: Design system
on: pull_request
permissions:
  contents: read
jobs:
  new-problems:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v7
        with:
          node-version: 20
      - run: node .claude/skills/detach-design-system/scripts/check-system.mjs . --since "origin/${{ github.base_ref }}"
```

`fetch-depth: 0` matters: without the history, Git cannot find where the branch started, and the script stops with 2.

With another service, keep the three elements: the whole history, Node.js 20, and the target branch after `--since`.

Write the file, show it, and let the user commit it. Whether a failure blocks the merge is a setting of the repository. Suggest two weeks as a simple warning first.

## When a difference is wanted

A comment on the line, or just above it, with the reason:

```css
/* design-ok: colour of the partner, imposed by their guide */
.partner { background: #ff5a1f; }
```

Without a reason, it is not accepted. The complete report lists them all, so that they can be read again later.

## Limits

It reads text, not screens. It sees a new hand-written colour when that colour already has a name, comes very close to a named one, or is written at least three times without a name. It also sees an undefined name, a pale declared pair, a removed focus outline, an undescribed component, or an example with an option that does not exist. It does not see a broken layout or a keyboard trap. Keep the visual and accessibility tests the project already has.
