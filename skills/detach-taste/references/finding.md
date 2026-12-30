# Finding corrections

> Read when the user edited files, when the session is long or was shortened, or when they ask for earlier sessions.

## Edits in the files

Users often correct without a word. You need two versions: yours and theirs.

**You committed your work.** Compare the files with your commit, and look at who committed since:

```sh
git log --format='%h %an %ad %s' --date=short -10
git diff <your commit> -- path/to/file
git status --short
```

**You did not commit.** Compare the file as it is with what you last wrote in the conversation. `git diff` alone shows your changes and theirs together.

**No git.** Reread the files you wrote and look for what you do not recognise.

Then find out whose change it is. Set aside:

- what you changed yourself after the commit, at the user's request or not. Go back through the conversation, value by value;
- what a formatting tool does: quotes, spaces, order of imports, the same change everywhere;
- what another person committed;
- generated files.

If the author is still uncertain, ask: "Did you change the row height yourself?" Do not make a rule from it before the answer.

An edit shows what, never why. Look for the sense of the whole change: smaller margins, a smaller gap and a smaller heading are one wish, a denser screen. The reason remains a guess until the user confirms it.

Read every changed line, not only the largest change. Two edits in one file may be two separate remarks.

Compare texts too. Which words did they take out? Did they shorten, soften, put a fact first? In French, look also at « vous » or « tu », at the English words they replaced, at spaces before punctuation and at capitals in titles.

## Remarks that are easy to miss

- **Impatience**: "again", "as I said", « je te l’ai déjà dit ». There is probably a rule already, and it did not work.
- **A question that is a refusal**: "do we really need this?", followed by its removal.
- **An example**: "like on the contact page". The rule is in the thing shown. Open it.
- **A yes with a reason**: "keep it, I know it's odd, but…". This is the reason a fresh agent would lack.
- **A remark about you**: too many questions, answers too long, a file touched without asking.

Praise in passing ("nice", « parfait ») confirms nothing in particular.

If they changed their mind, the last word counts. Do not keep the steps.

## A long session

If the beginning was shortened or summed up, you no longer have the exact words. Say so, quote only what you can still see, and ask the user whether an early remark is missing. Do not rebuild a quote from a summary.

## Earlier sessions

They may contain other clients, personal messages and keys. Open them only if the user asks, and only those they named. "The last few" needs a question first: list dates and titles if you can see them without opening the contents, and let them choose.

Read only the user's messages and what surrounds a correction. Copy no transcript into the project, not even in part. In the proposal, say which session each correction comes from.

If you cannot reach them, ask the user to paste the remarks they remember.
