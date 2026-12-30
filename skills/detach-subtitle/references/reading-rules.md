# Reading rules

> Read when a report needs interpreting, when changing the limits, or when the subtitles are for deaf and hard-of-hearing viewers.

## The limits used

| | Value | Where it comes from |
| --- | --- | --- |
| Lines | 2 | [Code of Good Subtitling Practice](https://www.esist.org/wp-content/uploads/2016/06/Code-of-Good-Subtitling-Practice.PDF.pdf), Netflix [general requirements](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements) |
| Characters per line | 42 | Netflix guides for [French](https://partnerhelp.netflixstudios.com/hc/en-us/articles/217351577-French-Timed-Text-Style-Guide) and [English](https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977-English-USA-Timed-Text-Style-Guide) |
| Characters per line, vertical video | 24 | Our choice: at the default size, a line takes about two thirds of the width. We found no public standard |
| Reading speed, French | 17 characters per second | Netflix, French guide, adult programmes |
| Reading speed, English | 20 characters per second | Netflix, English guide, adult programmes |
| Time on screen | 1 to 7 seconds | Code of Good Subtitling Practice |
| Gap between two subtitles | 0.1 second | Our choice, between the two frames of the Netflix [timing guide](https://partnerhelp.netflixstudios.com/hc/en-us/articles/360051554394-Timed-Text-Style-Guide-Subtitle-Timing-Guidelines) and the four of the Code |

Other languages use the French speed. The line-break rules below exist for French and English only.

A slower pace helps everybody, above all for a course. The [Belgian charter](https://www.csa.be/wp-content/uploads/documents-csa/20191015-Charte-accessibilité.pdf) asks for 12 to 15 characters per second: use `--speed 15` when the speaker leaves room for it. For children, the Netflix guides say 13 in French and 17 in English.

If the client or the broadcaster has its own rules, they win. Change the limits with `--chars`, `--lines` and `--speed`, and give the same values to `cut`, `check` and `preview.mjs` (which has no `--lines`).

## Where to break

A line, and even more a subtitle, ends where the voice could breathe: after a punctuation mark, or before « et », « mais », « qui », « pour ».

Do not separate:

- an article or a possessive from its noun: « la / suite », "my / team";
- a preposition from what it introduces: « à / Villeurbanne »;
- « ne » from its verb, or the verb from « pas »;
- a pronoun or an auxiliary from its verb: « vous / ouvrez », "has / been";
- a first name from a surname, a number from its unit: « 14 / mars »;
- in French, « ? », « ! », « : », « ; » and « » » from the word before. The scripts use a non-breaking space.

With two possible breaks, prefer the shorter line on top. The script weighs all this together, so it sometimes accepts a weaker break to avoid a worse one. Move it by hand if you see better.

## Reading the report

- **Too fast**: first give it more time if a silence follows, then join it with a short neighbour. Trimming the text comes last, with agreement. A few subtitles slightly over the limit are normal with a lively speaker. If most are, tell the user.
- **Too short**: often a lone "Yes." Join it with its neighbour.
- **A line ends on a small word**: right as it is if the speaker stops there.
- **Overlap**: correct the times. Some players show only one of the two.

## For viewers who do not hear

Subtitles that carry only the words leave these viewers out. [W3C](https://www.w3.org/WAI/media/av/captions/) recalls that automatic captions are not enough without a check, and that captions include the sounds needed to understand.

- Sounds that matter, in brackets: « [rires] », "[phone rings]". Not every noise.
- The speaker, when the picture does not show who talks: « Léa : … ». For two voices in one subtitle, one line each, starting with a hyphen.
- Text on screen that is not spoken but needed.

You cannot hear these sounds. Ask the user, or leave them to the correction page. Do not announce that subtitles are accessible, or comply with a law, on the strength of this check.
