# Accessibility rules

> Read when the user asks for a WCAG check, names RGAA, EN 301 549, BITV or another national text, or asks what the law requires.

## Which text?

Nearly every European text asks for the same thing, the criteria A and AA of WCAG, under other numbers. If the country is not known, ask. Whether the organisation is public or private does not change the check: run it first, and ask at the end if the user wants to know what the law requires.

| Option | Text | Contains | State on 31 December 2026 |
| --- | --- | --- | --- |
| `--rules wcag` | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | 55 criteria A and AA | The W3C recommendation. The default when no country is named |
| `--rules en301549` | [EN 301 549 V3.2.1](https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf) | WCAG 2.1, chapter 9 for the web | The version [the European Commission refers to](https://digital-strategy.ec.europa.eu/en/policies/web-accessibility-directive-standards-and-harmonisation) for the directive on public sites |
| `--rules en301549-4` | EN 301 549 V4.1.1 | WCAG 2.2 | Published by ETSI in September 2026. We found no reference to it in the Official Journal of the European Union: check again |
| `--rules rgaa` | [RGAA 4.1.2](https://accessibilite.numerique.gouv.fr/), France | 106 criteria, WCAG 2.1 | In force |
| `--rules rgaa5` | [RGAA 5](https://rgaa5.accessibilite.numerique.gouv.fr/), France | 126 criteria for the web, WCAG 2.2 | Beta, "pas encore applicable". Useful to prepare, never to declare compliance |
| `--rules raweb` | [RAWeb 1.1](https://accessibilite.public.lu/fr/raweb1.1/index.html), Luxembourg | 136 criteria, WCAG 2.1 and more of EN 301 549 | In force |
| `--rules bitv` | [BITV 2.0](https://www.gesetze-im-internet.de/bitv_2_0/BJNR184300011.html), Germany | Refers to the harmonised standard | In force. Numbers are those of EN 301 549 V3.2.1 |

For another country, use `en301549` and name the national law from `scripts/laws.json`. If a project serves several countries, the strictest reading is WCAG 2.2: meet it, and the web criteria of the others are covered, apart from the additions of each text.

```sh
node <skill>/scripts/check-system.mjs path/to/project --rules rgaa
```

Use `--all` for a report: it prints every place and every doubt. `--json` gives them to a program. A fault can be accepted in the code with a reason, as for the others: `<!-- design-ok: ... -->`. The score out of 100 does not change with `--rules`.

## What the answer means

- **Faults**: visible in the code, almost certain. Open a few before reporting: a component may receive its label from its parent.
- **Doubts**: a question to settle by reading or trying. Never report one as a fault without having looked. Start with a text or a background "which does not exist": it is often a real fault.
- **To examine by hand**: the script says nothing. It does not mean that all is well.

The script never writes "passed", because reading code cannot prove it. It finds images without `alt`, fields, buttons and frames without a name, what only a mouse can click, blocked zoom, a wrong order of focus, a page without a language or a title, pale texts, removed focus outlines, and controls under 24 px. In Swift, Kotlin and Dart, it finds buttons that hold only an icon, and texts of a fixed size. Everything else needs you or a person.

## Start with the design system itself

A fault in a shared colour or a shared component comes back on every screen, so it goes first in the report. The part of the answer called "The design system" gives:

- **Named colours.** Each text name is measured on each surface name declared in the same file, in each appearance, and needs a contrast of 4.5. Focus colours and edges of fields need 3. The script does not know which names are used together, so these are doubts: look for the real uses. If a pair is never used, propose a line of documentation that forbids it.
- **Components.** The faults and doubts found in the file of each one. A component without a remark has not been approved. Examine the most used ones with the questions below, one by one.

Pairs made to go together, such as `--on-action` and `--action`, or the text and background of one rule, are already in the score: they are faults.

If the names say nothing of their role, or are not in English ("no names of texts and surfaces to compare"), make the list of texts and surfaces yourself and measure the pairs that the components use.

Then answer the questions of `behaviour` in [Examining](examining.md#behaviour-can-everybody-use-them) for each component: they cover what the script cannot see, such as where the focus goes when a dialog opens and closes.

If no file activates an appearance, such as a dark theme that nothing switches on, its faults come after the others: say so.

Then look at what the system says to its users: does the page of each component give its keys, its name for a screen reader, and what must not be done? Without this, a good component is badly used. See [Component pages](component-pages.md).

## Examine the rest

Choose what the design system decides. A page audit checks the others.

| Question to ask of the components | WCAG |
| --- | --- |
| Does any information depend on colour alone: error, link in a text, series of a chart? | 1.4.1 |
| Do icons, borders of fields and the focus outline reach a contrast of 3? | 1.4.11 |
| Do they hold at 320 CSS px wide, with text at 200 %, and with wider line and letter spacing? | 1.4.4, 1.4.10, 1.4.12 |
| Can a tooltip be closed with Escape, and hovered without vanishing? | 1.4.13 |
| Does everything work with a keyboard, without a trap, in a logical order? | 2.1.1, 2.1.2, 2.4.3 |
| Does a sticky header or a banner hide the element that has the focus? | 2.4.11 |
| Does what can be dragged also work with clicks? Are targets at least 24 by 24 CSS px, or spaced? | 2.5.7, 2.5.8 |
| Is the visible label part of the name read aloud? | 2.5.3 |
| Is an error named in words, tied to its field, with a way to correct it? | 3.3.1, 3.3.3 |
| Are name, role and state given for each control, and messages announced? | 4.1.2, 4.1.3 |
| Can a movement longer than five seconds be stopped? Does anything flash more than three times a second? | 2.2.2, 2.3.1 |

For the first question, compare the colours of states and of chart series two by two, as people with a complete colour blindness see them:

```sh
node <skill>/scripts/colour.mjs success=#388e3c error=#d32f2f warning=#f9a825
```

Give the values of one appearance at a time. The program simulates the three forms, protan, deutan and tritan, with the method of [Machado, Oliveira and Fernandes, 2009](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html), then names the pairs less than 0.07 apart in OKLab. No standard sets that number. It is a hint: a palette chosen for colour-blind readers passes, and a usual red and green do not. `--apart` changes it. For tritan vision, the rarest, the simulation is rougher. A pair that passes still needs a word, a shape or a label beside the colour: WCAG 1.4.1 asks for that, not for a distance.

Write what you tried, with what: browser, keyboard, screen reader. "Read, not tried" is an honest answer.

Cannot be judged from a design system, only from pages: titles, languages of passages, headings, order of reading, captions, several ways to reach a page, consistent navigation and help, repeated entry, signing in.

### Which number of the RGAA?

The script lists every national criterion linked to the WCAG one. For the usual faults of a component, these are the ones of RGAA 4.1.2:

| Fault | RGAA 4.1.2 |
| --- | --- |
| Image without its text; decoration read aloud | 1.1; 1.2 |
| Frame without a title | 2.1 |
| Information given by colour alone | 3.1 |
| Pale text; pale icon, border or state | 3.2; 3.3 |
| Link without a name | 6.2 |
| Control built with a script: no name, role or state; no keyboard; message not announced | 7.1; 7.3; 7.5 |
| Page without a language; without a title | 8.3; 8.5 |
| Text at 200 %; 320 px wide; wider spacing | 10.4; 10.11; 10.12 |
| Focus that cannot be seen; content that appears on hover | 10.7; 10.13 |
| Field without a label; button with a poor name; error badly given | 11.1; 11.9; 11.10 |
| Order of focus; keyboard trap | 12.8; 12.9 |
| Movement that cannot be stopped | 13.8 |

## Report

If the user asks to be "compliant", answer first with two facts: a design system cannot be declared compliant, only a site or an application can, after an audit; and the law does not cover every company, so its scope has to be checked. Then give the state of the kit.

1. The text used, its version, and the date on which it was checked. Without a connection, give the date of the table above, and say that you could not check it again.
2. The faults, the ones that block people first: what cannot be reached, then what cannot be read or named, then the rest. Give the WCAG number and the national one: "WCAG 1.4.3, RGAA 3.2". Add your estimate of the work, as in a review.
3. What you examined by hand, and how.
4. For the design system: a table with one line per component examined, and what was found for keyboard, name, contrast and size.
5. The doubts, as questions to settle, and what was not examined.
6. For each country served, the best rate still possible, the law, who checks it and the highest fine: [The countries](board.md#the-countries).
7. The step that remains: an audit of real pages, with disabled people if possible. End by asking which repairs to make.

Never write "compliant" or "accessible". The only percentage allowed is the ceiling of [the board](board.md#the-countries), always with "at best". In France, the rate of the declaration comes from an audit of a sample of pages with the method of the RGAA, not from code. The same goes for a statement in any other country. This guide is not legal advice.

## What the texts ask beyond WCAG

**European Union.** Two directives. [2016/2102](https://eur-lex.europa.eu/eli/dir/2016/2102/oj) covers the sites and applications of public bodies, with a statement and a way to report a problem. [2019/882](https://eur-lex.europa.eu/eli/dir/2019/882/oj), the European Accessibility Act, has applied since 28 June 2025 to products and services such as online shops, banking, e-books and passenger transport. It has exceptions, among them very small companies that provide services. Whether it covers a given service is a legal question.

**EN 301 549.** Chapter 9 is the web, 10 is documents, 11 is software and mobile applications, 12 is documentation and support. An application on a phone is therefore judged on chapter 11, not on the RGAA of web pages.

**France.** Article 47 of the law of 11 February 2005 and the decree 2019-768 cover public bodies, bodies with a public mission, and companies above 250 million euros of turnover in France. They ask for an accessibility statement, a multi-year plan, and the state of compliance written on the home page. The services covered by the European Act follow other articles. RGAA 5 adds two sets of criteria, for mobile applications (106) and office documents (51); the script knows only the web one. In the beta read on 31 December 2026, 35 of the 126 web criteria name no WCAG criterion, among them those on links and buttons (6.1, 6.2, 11.8, 11.9), dragging (13.13) and signing in (16.3): the script then writes "no criterion states this link" or gives an incomplete list.

**Germany.** For public bodies, BITV 2.0 also asks for an explanation of the site in German Sign Language and in Easy Language on the home page (section 4), and for the best possible accessibility of navigation, forms, sign-in and payment (section 3).

**Luxembourg.** RAWeb has companions for mobile applications (RAAM) and PDF documents (RAPDF).

## Other countries

`scripts/laws.json` gives, for the 27 members of the Union, Norway, Switzerland and the United Kingdom, the law for companies and the one for public bodies, who checks them, the highest fine found and the address of the text. [The countries](board.md#the-countries) says how to show them. Open the official text before you name a law in a report.

Three countries do not follow the usual text. The United Kingdom checks its public sites on WCAG 2.2, and has not taken over the European Accessibility Act. Norway asks private companies for 35 criteria of WCAG 2.0, and public bodies for 12 more. Switzerland is not bound by the directives.
