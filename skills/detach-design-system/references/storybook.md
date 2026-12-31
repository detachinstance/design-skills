# When the project uses Storybook

> Read only if a `.storybook` folder exists. Do not install Storybook for the score: comments and a few pages do the same job in a small project.

The stories are examples for people, for agents and for tests. Three things decide whether they help.

## Names

An agent often chooses a story from its name alone. The name must say what this one shows and the others do not:

| Vague | Clear | Because |
| --- | --- | --- |
| `Disabled` | `WithDisabledItem` | one item is disabled, not the whole list |
| `Test2` | `TestThemeLoaded` | says what is verified |
| `Minimal` | `ContentOnly` | says which parts are absent |

Renaming a story changes its address, and its reference picture in visual tests. Look for links first, and count it as a change that others notice.

## Content and order

- First an ordinary use with real words, then the states: empty, loading, error, disabled, long text. Then how to assemble several components.
- Put the most useful ones at the top of the file: some tools show an agent only the first ones.
- A dozen colour variants teach less than one real case. Keep them if a visual test needs them.
- A story that shows a fault, or a state that never happens, must not serve as a model. Recent versions can hide it from agents with the tag `!manifest`, while the test still runs. Check that the installed version knows it.

## A loop that corrects itself

Look at the version in `package.json` and at `npx storybook --help` before quoting a command: they change between versions. If the project can run its stories as tests:

1. look up the components before writing;
2. change the component, and the story of each state concerned;
3. run the tests of the stories concerned, with accessibility;
4. correct what the change caused, and only that. A fault that was there before is reported, not repaired in passing;
5. when a test and the code disagree, ask which one says what was requested. Never weaken a test to make it pass;
6. show the result. Green tests do not say that it looks right.

A correction that changes the look, even for accessibility, is a decision for the user.

Write these steps in the project's `AGENTS.md`, in a few lines, if the user agrees. If Storybook has already written its own section there, leave it alone: an update would replace it.

## Giving it to other projects

Recent versions can serve the components, options and pages to agents, on this computer or online. Online means that the documentation leaves the company's network: the user decides.
