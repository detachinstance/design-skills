# Where files go

> Read when the work produces candidates, screenshots, intermediate images or logs.

The product and the working files stay apart. A place named by the user, or already used by the project (`shots/`, `_work/`), always wins. Otherwise use `.detach-ui/<task>/` at the root of the project:

```text
.detach-ui/
  .gitignore          two lines: "*" then "!.gitignore"
  home-page/
    explore/          directions, compare.html, notes not yet agreed
    images/           originals and trials
    shots/            screenshots and films
```

Create only the folders you need. Continue in the same task folder only for the same task: if the name is taken, add a suffix. One page or one change needs no folder at all.

Some care:

- If `.detach-ui` exists as a file, or as a link to somewhere else, do not write there. Tell the user.
- The inner `.gitignore` hides the working files from Git. If one with other rules is already there, leave it and mention that working files may show. Do not touch the project's own.
- Never put a password, a token or real customer data there. Do not clean up old tasks, move them or send them anywhere without being asked.
- Tests, rules and documents that must last go to their real place in the project. An unconfirmed draft is not a rule.

## With the scripts

Give `shoot.mjs` the option `--out .detach-ui/<task>/shots`, and `--root <project>` if a page uses files from other folders. `compare.mjs` writes beside the candidates. Final images go directly to the project's image folder: run `image.mjs` from the root of the site, so that the paths in the `<img>` tag are right.

## Before delivering

Read `git status` and `git diff`. They show only the product and the documents you were asked to change, nothing staged from the working folder, nothing new at the root, nothing old moved or removed. Search the product for `.detach-ui`: no page, style or script may refer to it, and every image used must exist in the project. Then tell the user where the product files and the evidence are.
