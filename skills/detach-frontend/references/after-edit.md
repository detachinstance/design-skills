# A check after each edit

> Read when the user wants the page to be watched while an agent works, instead of waiting for the end.

After each edit, `after-edit.mjs` opens the real page in a browser and compares it with the page as it was before the first edit of the session. It speaks only of what has just become wrong: overflow, cut or overlapping text, covered or unnamed controls, missing images, script errors, neighbours that jump on hover. Old faults stay silent, and a new one is said once. It corrects nothing.

It changes the settings of the project, so switch it on only if the user asked for it or agreed. Show the lines first. If `detach-ui` is installed too, one of the two is enough: this one looks at three screen sizes and at covered controls, the other measures legibility as well.

## With Claude Code

The page must be open to the script: a development server already running, or an HTML file. In `.claude/settings.json` of the project, merge these lines with what is there. Put the real address, and the real path if the skill is elsewhere:

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "node", "args": ["${CLAUDE_PROJECT_DIR}/.claude/skills/detach-frontend/scripts/after-edit.mjs", "http://localhost:3000"], "timeout": 60 }] }
    ],
    "PostToolUse": [
      { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "node", "args": ["${CLAUDE_PROJECT_DIR}/.claude/skills/detach-frontend/scripts/after-edit.mjs", "http://localhost:3000"], "timeout": 60 }] }
    ]
  }
}
```

Both lines are needed, with the same arguments: the first one photographs the starting point, once per session. Choose the page being worked on, and change the address when the work moves to another page. Options of `check.mjs` can follow it, such as `--ignore`, `--pause` or `--playwright`.

## What to expect

- Each edit of an interface file costs a few seconds, the time to open the page. Styles, markup and scripts count; notes, tests and images do not. `--sizes` with a single screen makes it quicker.
- It sees one page, in the state it opens in. Another page that shares the same component, or a closed dialog, is not checked.
- If the page cannot be opened, the user is told once and the work goes on. Files changed by a command in the terminal do not start the check.
- A change made of several edits can look broken halfway. Finish it, then run `check.mjs` yourself: the message does not come back.

It does not replace [Checking on screen](check-on-screen.md) before the end.

## With another agent

If it can start a command before and after an edit, give it the same command. It expects this on the standard input, and answers 2 with a message on the error output, or 0:

```json
{ "hook_event_name": "PostToolUse", "session_id": "one-per-session", "tool_input": { "file_path": "/path/to/the/file.css" } }
```

If it has no such mechanism, add one line to `AGENTS.md`: after each visible change, run `check.mjs` on the page and correct what you added.

## Try it

In a file that can be restored, have the agent write a visible fault, for instance a block wider than the phone. The message must appear and name the element. Restore the file: silence.
