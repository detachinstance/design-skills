# Short requests

> Read when the user gives a goal in a word or two, such as "simplify this page", or only the name of the skill.

French, English and close synonyms count. The same word inside a quotation, code or a file name does not. Anything else the user says, such as an area, something to keep, or "just look", wins over this page.

If there is only the name of the skill, or "help", and no interface task is waiting, change nothing. Offer the goals below in one line each, in the user's language, and wait. Add an example they can copy: "Simplify the settings page, keep every switch."

## Goals you carry out at once

Functions, facts and brand never change here. None of these goals calls for a new image: if one is really needed, explain why.

**Phone** (téléphone, mobile). Only the small screen, at 390 × 844. Look for sideways scrolling, small targets, hidden content and ugly line breaks. Rebuild the order for reading on a phone, do not shrink ([Layout and screens](layout.md)). Show both sizes, to prove that the large one did not move.

**Simplify** (simplifier, alléger). Take away what separates or repeats: borders, tinted boxes, dots, badges, explanations given twice. Space does the grouping, and what matters rises. Data, statuses, prices and legal text are not clutter: they may move, fold or fade, and you say where they went. If "simpler" means fewer steps, it is a question of journey, not of look. Ask only if you cannot tell which page.

**Improve** (améliorer). Keep the style and repair the 3 to 5 defects that hurt most in the screenshots: alignment, uneven space, sizes too close, too many lines, missing states, overflow. If a defect can only be solved by moving the structure, describe it and wait.

**Polish** (soigner). Remove the ready-made look. One lead per screen, a real gap between titles and text, one main colour and one support, one set of spaces and corners, complete hover, focus and pressed states. If the layout itself holds the page back, suggest a change of style.

**Bolder** and **Calmer** (renforcer, calmer). One section only, the one they name. The rest of the page keeps every pixel, and proves what "bold" and "calm" mean here: read its largest title, its strongest colour, its widest space first. If no section is named, ask which one.

- *Bolder*: find what the section wants to say, and give that one thing more: size, room, contrast, or a larger picture. One or two levers, pushed far enough to be seen at arm's length. Quieten its neighbours inside the section rather than raising everything. Stay below the lead of the page, unless this section is the lead, and check it again at phone size, where titles are closer together. Three effects added at once make noise, not strength.
- *Calmer*: find what shouts, usually two things at the same level. Lower the second one, then the strongest colour area, then movement, shadows and capitals. "Second" means the one that matters less to the visitor. Stop when the main action of the page leads again and the section can still be told from its neighbours. Keep the main action as visible as before, and the text as dark. Calm is not pale.

Use the sizes, colours and spaces the project already has. A new one is a sign that the lever is the wrong one. A shared component is not changed for one section: use its variant, or a rule limited to this section. Photograph the whole page before and after, with the same command. Outside the section, the two images must be the same. `shoot.mjs page.html --sizes desktop:full --against before.png` says how many pixels are identical from the top and from the bottom, even if the section grew: compare them with the edges of the section. It handles one size at a time, so run it again for `phone:full`. If what follows was pushed by a fraction of a pixel, its text is redrawn slightly differently: look at the image before blaming the change.

## Goals that stop for the user

**Review** (donner un avis). A numbered list, ordered by harm, and no change: [Asking for a review](ask-review.md). Then correct the numbers they choose.

**Change style** (changer de style). They want to see, so skip the written proposal. Make first screens on a comparison page, three unless told otherwise, without touching the present files: [Directions](directions.md). Real code comes after the choice.

**Harmonise** (harmoniser). A wrong choice here spreads to every page, so the user chooses first. List each difference in colours, corners, sizes, borders, shadows and twin components: which pages disagree, the version you suggest, what it will touch. Then end the turn, with no file changed. After agreement, change the rules and shared variables, then all the pages, without a question at each one. The word "harmonise" is not permission to skip the list. "Apply it directly" is, and so is the absence of anybody to answer.

## Showing what you did

Before starting, write 3 to 5 lines: what is wrong, what it becomes, in which file or variable. Each must be visible in a screenshot. "Better hierarchy" is not. Then go on without waiting.

Stay on the goal: no rewritten page, no new framework, no neighbouring screen. Compatible goals can go in one pass. If two pull in opposite directions, ask which leads. What the user approved earlier stays.

At the end, join before and after, same size and same state, with `image.mjs join` ([Tools](tools.md)). Number the changes, so that any of them can be undone, and check the neighbouring areas. If the same place has been corrected twice and still does not please, stop adjusting it and suggest a change of style.
