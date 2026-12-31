---
name: detach-tone
description: "Write or rewrite text in French or English so it sounds natural, reads easily and stays true to its facts. Use for: an article, a web page, a product page, a bio, a post, an email, a talk or voice-over script, slides; making a text clearer, less stiff or less like AI; tidying up notes or an interview; adapting a text from one language to the other. Not for the words inside an interface (detach-ux-writing), looking up facts, or code changes that touch no text. — FR : Écrire ou reprendre un texte en français ou en anglais pour qu’il sonne naturel, se lise facilement et reste fidèle aux faits : article, page web, bio, post, e-mail, discours, diapositives, texte trop raide ou qui sent l’IA, notes à mettre au propre, adaptation d’une langue à l’autre."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.4.0"
---

# Detach-tone

A good text says what its author means, in words its reader already uses. Being short, polished or clever comes after that.

Write in the language of the text requested. Talk to the user in theirs.

## Before writing

Settle three things. Take them from the request and the material; ask one question only if a missing answer would change the text.

- **Reader**: who they are, and what they already know.
- **Point**: what they should know or do at the end.
- **Material**: the facts you have, and where each comes from.

If the user has a sample of their own writing, read it first. Note how they address people, how long their sentences run, which words they repeat on purpose. Their habits win over the preferences in this skill.

## Choose what to read

| Situation | Read |
| --- | --- |
| The text is in French | [French](references/french.md) |
| The text is in English | [English](references/english.md) |
| Rewriting, tidying notes, or moving between languages | [Working from an existing text](references/rewriting.md) |
| A web page, a post, a bio, a talk, slides or an email | [Kinds of text](references/kinds.md) |

## Four rules

They are in order. When two conflict, the first one wins.

### 1. Only say what is true

- Never invent a number, a quote, a customer, a result, a memory or a feeling.
- That includes the reader's life. "We've all been there" and "many teams struggle with" are claims too.
- Keep apart what the author did, what a source says, what is a guess and what is planned.
- If the text cannot be published without a missing fact, such as a contact address, leave a visible gap: `[email address?]`. If the fact would only help, leave the text whole and suggest it afterwards.
- If the material contradicts itself, keep its wording and point out the contradiction. Do not choose for the author.
- If the facts do not fill the length requested, deliver a shorter text and say what would extend it.

### 2. Follow the reader

- Start with what they came for. Background comes when they need it.
- Explain a new name, tool or term where it first appears, with words that need no explanation themselves.
- Answer each question once, in the place where the reader asks it. If two sections explain the same thing, merge them.
- A paragraph does one job. When two neighbours do not connect, change their order or add the missing step. A linking word does not repair a gap.
- The text must make sense without opening its links. Put each link on the words it supports.

### 3. Write the way people speak

- Say who does what: "the server refused the payment", not "a refusal was encountered".
- Prefer the common verb: do, make, see, write, change, send.
- Give the effect instead of naming that there is one: "you wait ten seconds", not "it impacts performance".
- Keep the small words that hold a sentence together. A text with every article and link removed reads like a telegram.
- Vary sentence length because ideas vary, not to create rhythm.
- Name the thing itself. A comparison earns its place only when the thing is hard to picture.

### 4. Remove what says nothing

Delete a sentence, then reread. If no fact and no link is lost, leave it out. The usual suspects:

- the opening about the industry or our times;
- the announcement of what is about to be said;
- praise of the text itself: "simply put", "the key insight";
- the question asked only to be answered in the next line;
- "it's not X, it's Y" when nobody had said X;
- three items because three sounds complete;
- the closing line that lifts the subject to humanity.

Each of these can be right once. A text where they pile up sounds like nobody.

## Shape

- A title names its subject in a few words. It does not summarise the section below, and it promises nothing the text does not hold.
- Reasoning goes in paragraphs. Lists are for steps, parallel items and things to look up.
- Do not say in a list what a table has just said.
- Bold marks what a hurried reader must not miss. If every paragraph has some, none of it stands out.

## Before handing over

1. **Read only the titles and first sentences.** The story should still hold, with nobody appearing unannounced.
2. **Check every fact** against the material: names, numbers, dates, quotes, and how certain each claim is.
3. **Read it in full at speaking speed.** Rework any sentence you would have to read twice, or would never say. Then follow the last pass in the guide for [French](references/french.md#last-pass-without-the-source) or [English](references/english.md#last-pass-without-the-source): a sentence can be correct and still sound translated.
4. **After a local change, reread its surroundings**: title, summary, captions, the example that depended on it.
5. **For a text saved in a file**, and if Node.js is available, run the checker:

```sh
node <skill folder>/scripts/check-text.mjs text.md
```

After a rewriting, add `--against original.md`: it lists the facts and hedging words that vanished or appeared, as [Working from an existing text](references/rewriting.md#what-must-survive) explains.

Without it, the checker points at stock phrases, exaggeration, long sentences and repeated openings, in French and English. It cannot tell whether a text is good. Look at each remark in context, and keep the wording when it is right.

## Handing over

Give the text first. Then, only if there is something to say: the gaps to fill, the facts to confirm, and any change of meaning the user should approve. Do not list every edit or compliment the result.
