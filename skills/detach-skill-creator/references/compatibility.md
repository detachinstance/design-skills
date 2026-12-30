# Working elsewhere than on your computer

> Read when a skill has scripts or settings, or when other people, systems or agents will use it.

A skill leaves home three times: when somebody reads its instructions with another agent, when they run its scripts on another system, and when they update it.

## Another agent reads it

Name the ability, not the product: "if you can start a separate agent", "if you can see images". The agent finds out by looking at its tools. Its name tells it nothing. For each ability that may be missing, give the second-best way and what is lost with it.

Files made for one agent, such as `agents/openai.yaml`, stay beside the skill, which must work without them. A skill that truly serves one agent says so in the header's `compatibility` field and in the README, with the reason.

## Another system runs it

Most surprises come from these:

| It worked at home because… | Write instead |
| --- | --- |
| the folder had no space or accent | arguments as a list, never a command glued together as text |
| `open`, `brew` or `chmod` existed | Node or Python functions, or one tested version per system |
| the path was yours, with `/` in it | `path` or `pathlib`, and the system's own answer for home and temporary folders |
| `python3` was there | `sys.executable` from Python. In instructions, also `py -3` for Windows |
| the text was in the usual encoding | UTF-8, stated when reading and writing |
| the package was already installed | what Node or Python includes |
| the skill was a real folder | real paths compared: installers often use links |

Let the script look around before it starts: versions, readable input, room to write, settings, key present, result already there, network and account if a service is called. This changes nothing and stays silent when all is well. Otherwise it names what is missing and the remedy.

A skill that needs one system announces it before installation and stops at once elsewhere. Stopping halfway is the worst of the three possibilities. If another way exists, say what it costs.

## A new version arrives

An update replaces the skill's folder. Settings kept there are lost, so keep them in the user's folder, at a place that an environment variable can change. The new version:

- understands the old format, and leaves the old file in place when it converts it;
- touches its own values and preserves those it does not recognise;
- writes beside the file, then renames, so that a cut leaves one good version.

Keys are not settings: see [Access keys](keys.md).

## What to announce

Write in the README what you did, not what you believe: "Used on macOS 26. Never started on Windows. Without a separate agent, the comparison is left to you. Works without a network." A reader needs these four facts: systems, missing agent abilities, no screen or browser, no network. "I found nothing tied to macOS" comes from reading. "It ran on Windows" comes from running. Do not write one for the other. Also mention a service's price, limits and closed countries.
