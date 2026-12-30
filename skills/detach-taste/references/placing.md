# Where rules live

> Read before proposing a place for a rule, creating a file, or proposing a check.

## Contents

- [Choose the file](#choose-the-file)
- [Is it really read?](#is-it-really-read)
- [Shape of an entry](#shape-of-an-entry)
- [Checks](#checks)
- [Privacy](#privacy)

## Choose the file

Use what the project has. A rule about words goes where the words are discussed, under whatever name: `WRITING.md`, `REDACTION.md`, a section of the README.

| The rule is about | Usual place |
| --- | --- |
| Looks: colour, space, type, movement | `DESIGN.md` or the design guide |
| Words: tone, vocabulary, spelling | the writing guide |
| Code habits, commands, packages | `AGENTS.md` or `CLAUDE.md`, or the contribution guide |
| How to work with this user, here | the same, unless the file is shared and the rule is personal |
| How to work with this user, everywhere | their own file for all projects |

Nothing exists yet? For a handful of rules, a section in `AGENTS.md` or `CLAUDE.md` is enough. Propose a separate guide when a subject has grown enough to weigh on tasks it does not concern, and leave one line that says when to open it.

If the project is shared with other people, their rules count too. A personal preference such as "stop asking me about typos" should not bind the whole team: propose the user's own file.

## Is it really read?

A perfect rule in a file that nobody opens changes nothing. According to their documentation in December 2026:

| | Claude Code | Codex |
| --- | --- | --- |
| Project | `CLAUDE.md` or `.claude/CLAUDE.md`, `.claude/rules/*.md` | `AGENTS.md`, from the root of the project down to the current folder |
| Personal, this project | `CLAUDE.local.md`, to keep out of git | nothing separate |
| Personal, all projects | `~/.claude/CLAUDE.md` | `~/.codex/AGENTS.md` |

Two traps:

- By default, Claude Code reads the project's `AGENTS.md` only if there is no project `CLAUDE.md` or `CLAUDE.local.md`. With both, a rule placed in `AGENTS.md` is invisible to it, and so is a guide mentioned only there. The simplest repair is a line `@AGENTS.md` in `CLAUDE.md`, which includes the other file. Creating a `CLAUDE.local.md` beside a lone `AGENTS.md` sets the same trap.
- Codex prefers an `AGENTS.override.md` in the same folder, and stops adding files when they reach 32 KiB together, unless the user changed the limit.

For any other agent, look at which file it loaded in this session, or ask.

`DESIGN.md` and the other guides are not loaded by themselves. The main file must point to them, with the moment: "Before writing or changing a text of the site, read REDACTION.md."

If the user works with both agents, a personal rule for all projects has to be in both personal files. Name each one in the proposal.

A memory that an agent keeps for itself is no substitute for these files: other agents and colleagues do not see it. If the user prefers it, follow them and tell them this limit.

## Shape of an entry

Follow the form of the file: its list style, its headings, its language. If it has none, one line does:

```md
- Confirmation messages state the result in a word or two, without praise or exclamation mark: the user should be able to go on at once.
```

- The instruction first, then the reason.
- A name or a value from the project when there is one: the variable, the file, the size.
- A short pair, "Sent." rather than "Your request has been submitted!", when words alone leave a doubt. Texts often need one.
- No date, no quote, no story of the session. Git keeps the date, and the quote may be private.
- No mention of "today", "the page above" or "as agreed": the reader was not there.

## Checks

A check is better than a sentence when three things are true: the fault is visible in the file, exceptions are rare, and the project already has somewhere to run it. Otherwise keep the rule.

- Use what is installed: the linter's own settings, a test beside the others, a line in the existing script. Do not add a package for one word.
- Try the search first. `grep -rnE '#[0-9a-fA-F]{3,8}' src --include='*.css'` tells you how many places are concerned, and how many are legitimate, such as the file that defines the colours.
- In the proposal: the check, where it runs, what it finds today, and its exceptions.
- After agreement, show that it fails on a wrong example and passes on a right one. Do not correct the older faults it finds: give their number and ask.

For words, a check knows the spelling and not the sense. A banned word may be right in a quotation or a name. Prefer a warning to a failure.

## Privacy

Before writing, ask who can read this file: `git remote -v`, the README, or the user. If you do not know, assume everyone.

- Replace a person by their role: "customers believe glazing is included", not the name of the one who wrote.
- Leave out private amounts, addresses, health, conflicts, and anything the user said in anger.
- If the reason only makes sense with a private detail, write the rule without it, or propose the personal file.
- An access key seen in a transcript is never repeated, even in the conversation. Say that you saw one and where, so that the user can replace it.
