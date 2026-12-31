# A check after each edit

> Read when the user wants an agent to be corrected while it works, not only in the pull request.

An instruction can be forgotten, and a tool may never be called. A check that starts by itself after each edit does not depend on memory. The pull request check stays useful: it also sees what people write, and what an edit breaks in another file.

It changes the settings of the project, so switch it on only if the user asked for it or agreed. Show the lines first.

## What it does

`check-system.mjs <project> --hook` receives the name of the edited file, compares the project with the last commit, and speaks only of new faults in that file. It answers in under a second in most projects. It corrects nothing. If something prevents it from working, such as no Git or no commit yet, it stays silent and the work goes on.

## With Claude Code

In `.claude/settings.json` of the project, to be merged with what is already there. Replace the path if the skill is elsewhere:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": [
              "${CLAUDE_PROJECT_DIR}/.claude/skills/detach-design-system/scripts/check-system.mjs",
              "${CLAUDE_PROJECT_DIR}",
              "--hook"
            ]
          }
        ]
      }
    ]
  }
}
```

The options `--exclude` and `--skip` can be added at the end of `args`. Files changed by a command in the terminal do not start the check.

## With another agent

If it has a similar mechanism, its documentation says what it sends. `--hook` expects this on the standard input, and answers 2 with a message on the error output, or 0 in silence:

```json
{ "tool_input": { "file_path": "/path/to/the/file.css" } }
```

If it has none, add one line to `AGENTS.md`: before finishing, run `check-system.mjs . --since HEAD` and correct what you added.

## Try it

In a file that can be restored, write by hand a value that already has a name, through the agent. The message must appear, and name the line. Remove it: silence. Then run the agent on a usual task. If the message annoys for nothing more than once, correct the names, or leave a line out with `--skip`, before keeping it.
