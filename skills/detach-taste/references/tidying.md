# Tidying old rules

> Read when the user wants existing rules cleaned up, or when rules are no longer followed.

Rules pile up because adding is easy. An agent that receives two hundred lines, some of them opposed, chooses among them, and not as the user would.

## 1. Gather

List the files that are really loaded and the guides they mention: see [Is it really read?](placing.md#is-it-really-read) Read them all before proposing anything, because contradictions hide between files. Keep to the project unless the user includes their personal files.

## 2. Look for

- **Opposites.** Two rules that no agent can follow together. Also look for a rule of the project against a personal one. If git shows which is newer, say so. Newer is a hint, not an answer: the user decides.
- **No longer true.** Test what can be tested: does this file, this command, this variable, this package still exist? A rule about something removed can go.
- **Said twice.** Keep one, in the place where it will be read, and carry over the detail that only the other had.
- **Too vague to fail.** "Write good copy" has never stopped anyone. Ask the user what they had in mind. If they no longer know, propose removing it.
- **Not a rule.** Session notes, finished tasks, a list of what changed.
- **In the wrong place.** Details that serve one kind of task, loaded at every session. Move them to a guide and leave the line that says when to read it.
- **Private.** A name, a client or a key in a shared file. Removing the line does not remove it from the history of git: say so, and have any key replaced.

A rule that seems strange is not a fault. It may be exactly what a fresh agent would get wrong. Ask before touching it.

Do not judge whether a rule is good design or good writing. You are tidying the user's taste, not giving yours.

## 3. Propose

Use the numbered list of `SKILL.md`. For each item give the file, the present line, the new line or "remove", and the cause in a few words. Opposites come first, since only the user can settle them.

Say how many lines there are now and how many there would be. A shorter file is a consequence, not the goal: do not lose a reason to save a line.

## 4. Change

Before the first change, check that the old text can be recovered: `git status --short` should show nothing for the file. If it has changes in progress or is not in git, tell the user and make a copy outside the project.

Move first, reword after, and compare the two versions. Every line that disappeared must match an accepted number.
