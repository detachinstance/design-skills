# Arranging the content

> Read when a skill grows, when agents open the wrong page, or when a smaller model must use it.

## Who reads it, and when?

Four readers use a skill. Put each sentence where its reader will be.

- **An agent that has not opened it** sees the description, among those of all the other skills. It needs to recognise its moment, nothing more.
- **An agent that has just opened it** sees `SKILL.md`. It must be able to choose its job, follow the order, know when to stop, and know which page to open and when. Tables of details delay it.
- **An agent in the middle of one step** opens a page of `references/`, runs a file of `scripts/` without reading it, or copies something from `assets/`.
- **A person** reads the README: what they get, how to install it, what it needs and risks.

Trials, opinions and old versions have no reader here. They go to a work folder outside the skill. A sentence that seems to belong in two places goes to one of them, and the other links to it: two copies end up disagreeing.

## Separate or keep together?

Follow one ordinary request and mark what the agent uses.

**Never used together: separate.** The strongest case is two jobs that contradict each other. "Keep this design" and "invent a design" on one page give the agent both sets of orders. The same goes for the details of one system, a long table used by one branch, or a template with a life of its own. A script that must be tested alone is already separate.

**Always used together: keep.** Colour, type and spacing are judged in one look. On three pages, they cost three openings and one gets forgotten. A sequence of under a hundred lines is not worth a second door either.

**Never used: link it or delete it.** An empty folder made for symmetry belongs here.

Move text first and improve it another day. Doing both at once loses rules without a trace. Then close the circle: a sentence and a link where it was, a link from `SKILL.md`, and "Read when…" at the top.

## Length

Aim for 100 to 150 lines in `SKILL.md`, and 50 to 150 on a page that serves one case. A handbook that people consult by subject may reach 250. Beyond 250 or 300, look for two jobs sharing a page or a table that could leave. It is a reason to look, not to cut.

From 200 lines, or when readers come for one subject among several, begin the page with "Contents" and links to its headings. `SKILL.md` needs none: its jobs are its contents.

## Cost in tokens

The description is paid for in every conversation, `SKILL.md` at each opening, a page when it is read, a script when it prints. Dividing a text saves nothing if all the parts are then read. Neither does shortening it, if the agent has to search or try twice. So measure whole tasks, not characters. Let scripts answer in a line or two and keep the rest for a file or `--json`.

## For smaller models

They follow well and guess badly. Compare:

> Handle the images as usual, unless they are too big, and check everything.

> 1. Run `resize.mjs photos/`. It writes to `photos/small/`.
> 2. If it prints "too big", stop and show the user the names.
> 3. Open one image from `photos/small/`. If it is sharp, go to step 4.

The second is longer and easier. Each line has one action, its object and its result. The exception stands beside the step it concerns. Nothing refers to an earlier habit, a thing keeps its name, the script says what comes next. Headings and lists stay shallow. Values in examples are safe, because they will be copied.

`check-skill.mjs --deep --simple` watches the form: 300 lines, 70 per section, 600 characters per paragraph, three levels of headings and lists. Only a trial shows whether it is understood. Give the smallest model you want to serve three tasks, without explanations: one to carry through, one where it must stop, such as a review without changes, and one that is not for this skill. Watch which job it chooses, which pages it opens, whether it uses the scripts or writes its own.

If it goes wrong, change a name, move a choice or clarify a message before adding text. If the job is beyond it, write in the README which models are too small.
