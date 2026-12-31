# Charts

> Read when several quantities have to be compared.

## Say it first

Write in one sentence what the reader should see: "Repairs take half as long since May." That sentence becomes the title of the chart, and it chooses the form. If you cannot write it, the chart has nothing to say yet: a table will do, or nothing.

| The sentence is about | Form |
| --- | --- |
| One number | The number, large, with what it is compared with |
| Which is larger | Horizontal bars, the largest first. The names stay readable on a phone |
| A change over time | A line. Bars in order of date if there are fewer than six periods |
| A share of a whole | One bar cut in two or three. Beyond that, sorted bars |
| Exact values to look up | A table |

## Stay true

- **Bars start at zero.** People read their length: a bar cut at the bottom turns 4 % more into twice as much. A line may start elsewhere, if the axis says so.
- **An unfinished period looks unfinished.** Half a month always seems to be a fall. Hatch it or dash it, and write "until 14 June" beside it. Or leave it out.
- **Few cases are counted.** "3 people out of 4", not "75 %". A percentage of four people promises a precision that nobody has. Under about thirty, give the count.
- **A missing value is not zero.** Leave the place empty and write "not recorded". A line stops, then starts again: do not join the two ends as if you knew.
- **Good is not always up.** For a cost, a loss, a delay or a number of complaints, a fall is the good news. Give the colour to the meaning, not to the direction of the arrow.
- **Same scale for what is compared.** Two charts side by side with two scales make a false comparison.

## Make it readable

- Write the name of each series at the end of its line or on its bar, rather than in a legend: the eye does not have to travel.
- One series takes the accent, the one the title speaks of. The others stay grey.
- Never by colour alone: add the name, the value, a dash or a pattern. The page will be printed in grey, and some readers do not tell red from green.
- Keep the text at 14 px or more on a phone. A drawing 900 wide shrunk to 360 loses more than half of its size.
- Give the source, the period and the number of cases under the chart.

## Bars, ready to use

```html
<figure>
  <h3>May was our busiest month</h3>
  <dl class="bars">
    <div class="none"><dt>March</dt><dd>not recorded</dd></div>
    <div style="--share: 62.5"><dt>April</dt><dd>30</dd></div>
    <div class="main" style="--share: 100"><dt>May</dt><dd>48</dd></div>
    <div class="now" style="--share: 25"><dt>June</dt><dd>12, until the 9th</dd></div>
  </dl>
  <figcaption>Objects repaired in 2026, from the workshop's register. Example figures.</figcaption>
</figure>
```

`--share` is the value divided by the largest one, times 100. Calculate it, do not guess. `main` takes the accent, `now` marks a period that is not finished, `none` a missing value. The names and values are real text, so nothing else is needed for a screen reader.

## A line, or any drawing

Draw it in SVG inside the page. Give the `<svg>` a `role="img"` and an `aria-label` that says what the title says, with the first and the last value. Then put the figures in a small table, folded in `<details>` if it is long: it serves those who cannot see the drawing and those who want the exact value.

## Before delivering

Cover the title and look at the chart: do you still arrive at the same sentence? Then compare three values with the source.
