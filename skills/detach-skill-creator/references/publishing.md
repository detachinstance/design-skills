# Publishing a skill

> Read before putting a skill online, sending it to others, or changing its version.

## Rights

- List what comes from elsewhere: text, code, fonts, images. Keep the notices their licences require, or replace the material with your own.
- Choose a licence with the user. Without one, people may read but have no permission to reuse. Explain in one sentence what the choice allows: selling, modifying, publishing a modified version.
- Put `LICENSE` at the root of the repository, where hosting sites look for it, and in each skill folder, because installers copy only that folder.

## Repository

```text
repository/
├── README.md
├── LICENSE
└── skills/
    └── my-skill/
```

Common installers search `skills/` for folders containing a `SKILL.md`. Settings, keys, caches, trial results and the `skill-work/` folder stay out.

## The page people read

A visitor asks three things, in this order.

**Is it for me?** One or two concrete sentences on what it does for them, then three to five requests they could type. "Helps your agent work better" could be written on any skill. The short text of the repository repeats the first sentence: the task, not a list of brands.

**How do I start?** The easier way first, usually a sentence for the agent with the full address ("Install this skill: https://github.com/…"), then a command such as `npx skills add owner/repository --skill my-skill`. Try both exactly as printed. Replace one that fails with how to copy the folder. `npx` needs Node.js for the installation: do not present it as a need of the skill. Say what must be set up, or "nothing to set up".

**What am I agreeing to?** What the agent will do and leave alone. Software, accounts and costs. Every service that receives data or money, by its exact name. The systems and agents really tried. How to run the tests. The licence.

The instructions of `SKILL.md` stay there: they serve the agent. A picture comes last, once the facts are right, and shows a result. If the user wanted only an image, leave the text alone.

## Versions

A version is useful when other people install the skill. It is written in one place, the header:

```yaml
metadata:
  version: "1.4.0"
```

Three numbers, on a line of its own, plain or in double quotes: many tools read it line by line.

Think of someone who installed 1.4.0 and updates without reading anything.

- Their requests work as before, only better: **1.4.1**.
- As before, and there is something new to try: **1.5.0**.
- Something they relied on is gone, renamed or different, the skill opens at other moments, or it needs new software or a new permission: **2.0.0**.

```sh
<tool> compare path/to/published-copy path/to/skill
<tool> version path/to/skill --bump minor
<tool> version path/to/skill --bump minor --write
```

`compare` lists what changed since the public copy and warns if the version did not. `version` shows first and writes only with `--write`. For a skill without a version, look at its history and tags, then use `--set 0.1.0`, or `1.0.0` if people already rely on it.

Changing the number publishes nothing. Several corrections can go out together. For a release: commit, then a tag `v1.5.0` with the same number, then notes for people on the hosting site, not in `SKILL.md`. A number already used is never used again. Whether an installer can choose a version depends on the installer: try it before promising it.

## Archive

If people receive a file rather than a repository:

```sh
<tool> package path/to/skill --public --strict
```

It runs all the checks, then writes `my-skill.skill`, a zip file. Test requests, git, caches and logs stay out. The same files with the same version of Node.js give the same archive, so its fingerprint can be published. It refuses links and does not replace an existing file without `--replace`.

## Before going online

Look from five places.

**The skill's folder.** `check-skill.mjs path/to/skill --public --deep` finds nothing. The three traces of [Review](review.md) are written down. Blocking and important faults are corrected, or accepted by the user. The version has changed.

**The past.** No personal path, address, key, customer name or test result in the old commits either. The checker reads the text of the present files only, not images, archives or history: use a dedicated secret scanner, or say that the history was not checked. Commits carry the intended name and address, on the intended account.

**An empty folder.** Install there. The scripts run from that copy.

**The words.** Each announced improvement has its comparison, judged by a person if it is a matter of taste. Services, permissions, costs and data are all named. What was not tried is called "not tried", and what breaks existing use is announced.

**The user's chair.** They have read the public text and said yes.

If a key was published, even for a minute, cancel it at the service first. Then clean the history. Deleting the file is not enough: copies already exist.

## After

Install from the public address and compare with the local files. Look at the page as a visitor: image, links, licence, languages. Then say what is online, and what was not checked.

Later, remove rules that no longer change anything. Convert old settings with a script rather than keeping two paths in the text for ever.
