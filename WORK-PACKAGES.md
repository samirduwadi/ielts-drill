# Work packages

Briefs for agents extending this app. **Read this whole file before starting.**
Take one package, finish it, stop. Do not start a second package in the same
branch.

Context you need: this is an IELTS drill app for one person sitting IELTS
Academic on 22 August 2026. His Writing is 5.5 and is the binding constraint —
he needs no band below 6.5. Reading is 6.5, Listening 8.0. Everything here
exists to move those numbers, so an item that is merely *correct* is not good
enough; it has to teach the reason behind the answer.

---

## Non-negotiables

**1. Do not build an essay marker.** No feature that assigns band scores to his
writing. A miscalibrated band score is worse than no band score, because the gap
between his guessed band and his real band is the single most important number
he tracks. Marking is done by a human. If your package seems to need this,
you have misread the brief.

**2. Do not copy Cambridge IELTS material.** Not verbatim, not lightly reworded,
not "inspired by" a passage you have seen. He owns Cambridge 11–19 and is saving
specific books for unseen mock tests; leaking that material into drills destroys
their diagnostic value. Everything you write must be original.

**3. Do not touch the scoring core.** In `index.html`, these are off limits:
`card()`, `isDue()`, `dueCount()`, `buildQueue()`, `rollDay()`, `answered()`,
`reveal()`, `finish()`, and the `DEFAULT` state shape. They hold his streak,
his spaced-repetition schedule and his calibration history. Content packages
touch **only** their own file in `content/`.

**4. Never renumber or reuse an id.** Progress is keyed to item ids. Changing
`pp07` to `pp08` silently transplants his history onto a different item. Ids are
permanent. Append; never renumber.

**5. Do not edit `sw.js`.** The cache version is bumped at release time by the
maintainer. Getting it wrong makes installed copies serve stale content, which
is very hard to debug from a phone.

---

## How to work

```bash
git checkout main && git pull
git checkout -b pack/3-paraphrase        # pack/<number>-<short-name>
node validate.js                          # must be clean BEFORE you start
```

Then, for content packages, **work in batches of 20 items and commit each
batch**. Quality drops noticeably across a long generation run — batch 1 is
reliably better than a single unbroken run of 60. Commit message:
`pack N: <drill> items <first id>-<last id>`.

Before every commit:

```bash
node validate.js
```

It must print `clean` and exit 0. The validator rejects malformed items,
duplicate ids, duplicate text, thin explanations, unbalanced answer keys, and
the giveaway where the correct option is reliably the longest. **A clean
validator run is the floor, not the goal** — it cannot tell whether an answer
key is actually right. Every item is read by a human afterwards.

For code packages, also open `http://localhost:8123` and click through your
drill on a phone-sized viewport before committing:

```bash
python -m http.server 8123 --directory drill
```

When the package is done, push the branch and stop. Do not merge to `main`
and do not push to `main`.

---

## Rules for all content

**The `why` field is the product.** It carries the reason, never a restatement
of the answer. Compare:

- Bad: `"The answer is False because the passage contradicts it."`
- Good: `"'At least five years' is a floor; 'no more than five' is a ceiling.
  Reversing the direction of a limit makes the statement False."`

The second one transfers to items he has not seen yet. The first is noise.
Minimum 40 characters, but length is not the point — a rule he can reuse is.

**Register.** Academic, neutral, British spelling (`-ise`, `-our`, `-re`).
Topics that actually appear in IELTS: education, environment, urban planning,
technology, health, work, transport, migration, research methods, heritage.
No pop culture, no brand names, no jokes, no invented statistics that a
reader would find implausible.

**Difficulty.** Target band 6.5–7.5. Items should be losable by someone who is
reading carelessly and winnable by someone reading properly. An item that
everyone gets right teaches nothing and wastes a slot in his day.

**Distractors must be wrong for a reason you can name.** If you cannot write one
clause explaining why an option is wrong, it is filler — replace it. Common
good distractor types: right idea but wrong strength (*most* vs *some*), right
direction but wrong magnitude, a reversed relationship, a plausible real-world
fact the source never states, and a scope shift (one company vs the industry).

**Do not make the correct option the longest or the most hedged.** This is the
single most common tell in generated multiple choice, and the validator will
fail your batch for it.

---

## Package 1 — Not Given, to 90 items

**Files:** `content/passages.js`, `content/ng.js` · **Ids:** `ng28`–`ng90`

Add about 20 new passages and take the item count from 27 to 90. Each passage is
2–4 sentences of academic prose and carries **2–4 statements**, exactly as a
real test does — that is what forces close reading rather than keyword hunting.

Balance the key roughly evenly across True, False and Not Given. The validator
fails any file where one of the three drops below 20%.

The whole point of this drill is the True/False/Not-Given boundary, so build
items around the specific confusions that cost marks:

- **Not Given vs False** — the passage is silent, versus the passage
  contradicts. Silence is Not Given however obviously true the statement is in
  the real world.
- **Real-world knowledge** — a statement that is true in life but unsupported by
  the passage. This is his most expensive error type; write plenty.
- **Quantifiers** — *most / some / few / all / the majority*. This is where True
  and False are usually decided.
- **Proposed vs done** — *called for, recommended, plans to, is considering*
  never means it happened.
- **Comparisons the passage never makes** — two facts stated separately do not
  license a comparison between them.
- **Attribution** — *researchers claim X* means the claim was made, not that X
  is true.

Do not let statement length correlate with the answer; the validator warns on
this. Long hedged sentences for Not Given and short crisp ones for True is a
generation artefact, not a test design.

---

## Package 2 — Fix the sentence, to 90 items

**File:** `content/fix.js` · **Ids:** `fx29`–`fx90`

One error per sentence, marked with `*asterisks*`, span of 1–2 words, `fix` is
the replacement (`""` deletes). Sentence length 8–20 words. `tag` is required
and drives the weak-area routing, so reuse the existing tag strings exactly
rather than inventing near-duplicates (`subject–verb agreement`, not
`subject verb agreement` or `SVA`).

These are the errors that actually cap a 5.5–6.5 writer, roughly in order of
how often they cost marks. Weight the batch accordingly:

1. **Articles** — missing `the` with specific nouns, `a`/`an` with countables,
   wrong article with generalisations. The highest-frequency band-6 marker.
2. **Subject–verb agreement**, especially where a prepositional phrase hides the
   subject (*the results of the trial was*), and with `each`, `every`,
   `the number of`, `there is/are`.
3. **Countable vs uncountable** — research, information, advice, equipment,
   evidence, knowledge; `amount` vs `number`.
4. **Verb patterns and prepositions** — *discuss about*, *suggest to do*,
   *emphasise on*, *interested of*, *responsible of*, *consist of*.
5. **Tense** — past simple with finished time, present perfect misuse, tense
   consistency inside a paragraph, first-conditional `if ... will`.
6. **Punctuation as grammar** — comma splices, and the `Although ... but ...`
   double conjunction.
7. **Comparatives** — *worse/worst*, *less/fewer*, *more easier*, *as ... than*.
8. **Word form** — *effect/affect*, *economic/economical*, *rise/raise*,
   noun-for-adjective slips.

Every sentence should read like something that could appear in his own Task 2
essay: an academic claim about a real topic, not a textbook example about cats.
The error has to be a plausible slip, not an absurdity.

---

## Package 3 — Paraphrase, to 80 items

**File:** `content/para.js` · **Ids:** `pp23`–`pp80`

Source phrase in `s`, four options in `o`, index of the true paraphrase in `a`.
Options are shuffled at render time, so `a` may stay 0 — position carries no
information.

This drill serves Reading and Writing at once: paraphrase-tracking is the core
Reading skill, and precision of this kind is what Lexical Resource actually
measures. It is **not** a vocabulary list — never test a word in isolation.

Cover: the academic verbs he needs to recognise and use (*attribute, contend,
undermine, corroborate, mitigate, exacerbate, precede, comprise*); hedging and
strength (*may, tends to, invariably, is likely to*); quantity and change
language; cause and correlation; and the phrasings that reverse meaning
(*inversely, notwithstanding, far from*).

Distractors should each fail on one identifiable axis — strength, direction,
scope, or type — so that the `why` can convict all three in a sentence.

---

## Package 4 — Listening spell-it (code + content)

**Files:** `drills-listen.js` (renderer), `content/listen.js` · **Ids:** `ls01`–`ls60`

The full implementation brief is in the header comment of `drills-listen.js` —
read it, it is specific about the API, the replay cap and the input attributes.

Why this drill exists: he is taking the **computer-delivered** test, which has
**no 10-minute transfer time**. Every answer is typed final, in real time,
correctly spelled and correctly pluralised. Candidates who trained on paper
routinely lose half a band here. He is at 8.0 in Listening, so this package
protects a strong score rather than chasing a weak one.

The input must have `autocapitalize="off" autocorrect="off" spellcheck="false"`.
This is not a detail — an input that quietly fixes his spelling for a month
teaches him nothing and then abandons him on test day.

Content, weighted toward what actually loses marks:

- Plurals, and the singular/plural trap (*two application forms*)
- `-tion`/`-sion`, `-ance`/`-ence`, double letters (accommodation, occurred)
- British spellings: organise, colour, centre, travelled, programme
- Dates and times in the formats IELTS accepts (`9.30`, `14 March`)
- Numbers over a thousand, decimals, percentages, phone numbers
- Names and streets spelled out letter by letter in `say`
- Compounds and hyphens: car park, part-time, follow-up
- Words commonly misheard: *thirteen/thirty*, *fourteen/forty*

Keep `say` to one natural sentence, as an examiner would read it. The canonical
answer in `a[0]` should be one to three words, like a real Listening answer.

---

## Package 5 — Task 1 language, 60 items

**File:** `content/task1.js` · **Ids:** `t101`–`t160`

Gap-fill using the generic choice renderer — **no code needed**. Schema and an
example are in the file header. Mark the gap with exactly four underscores.

Task 1 is the fastest available points in Writing: it is formulaic, and the same
twenty phrases carry most of it. He does Task 1 daily through the first week of
his plan, so this drill directly feeds that.

Cover:

- **Trend verbs** and their forms: rise/raise, fall/decline/drop, climb, surge,
  plummet, level off, plateau, fluctuate, peak, bottom out
- **Adverbs of degree**: sharply, steadily, gradually, marginally, dramatically,
  slightly — and which pair with which verb
- **Noun forms**: *a sharp rise in*, *a steady decline in*, *a fluctuation of* —
  and the prepositions, which is where most errors live: rise **to** a figure,
  rise **by** an amount, rise **from ... to**
- **Comparison**: twice as many, a threefold increase, three times higher,
  half as many, the gap widened
- **Approximation**: just under, roughly, approximately, nearly, in excess of
- **Overview language**: overall, the most striking feature, by contrast,
  whereas — and the fact that the overview states the pattern, not the numbers
- **Process and map language** for the non-graph Task 1 variants

Distractors should be the errors he would actually make — `raised` for `rose`,
`increased of` for `increased by`, `dramatically` where the data is flat.

---

## Package 6 — Sentence combining, 60 items

**File:** `content/combine.js` · **Ids:** `sc01`–`sc60`

Two simple sentences in `s`, four candidate combinations in `o`, the best one in
`a`. Generic choice renderer — **no code needed**.

This is the Grammatical Range gate. Band 6 produces a mix of simple and complex
sentences with frequent errors; band 7 needs a variety of complex structures
with the majority of sentences error-free. Recognising a correctly built complex
sentence is the step before writing one.

Cover the structures, one per item, tagged:

- Subordination: although, whereas, while, since, as, given that
- Relative clauses, defining and non-defining, and the comma rule that separates
  them
- Participle clauses: *Having risen sharply, the figure then stabilised*
- Conditionals, all three, plus mixed
- Cause and result: consequently, as a result, thereby, which meant that
- Purpose: in order to, so that, with a view to
- Fronted adverbials and inversion: *Not only did ..., Only after ...*
- Nominalisation, which is how academic prose gets dense

Every distractor must be wrong for a **named grammatical reason** — comma
splice, dangling participle, wrong conjunction class (`however` used as a
conjunction), a clause after `despite`, a subordinator with no main clause.
The `why` names the fault in each. "Sounds worse" is not a reason and will be
rejected.

---

## Package 7 — Export / import progress (code)

**File:** `index.html` only · run after 4, alone

Progress lives in `localStorage` on one device. Clearing site data wipes his
streak and, more importantly, his traps list and calibration history. Add a
backup path.

- In Settings, add **Export progress** — serialise the whole state object to a
  JSON file download named `ielts-drill-YYYY-MM-DD.json`.
- Add **Import progress** — a file picker that validates the JSON has the
  expected keys before replacing state, and refuses anything else with a clear
  message rather than throwing.
- Import must **merge, not clobber**, when the incoming file is older: keep the
  higher `xp`, `streak`, `seen`, and for each card keep the higher `box` and the
  later `due`. Silently overwriting a good state with a stale backup is worse
  than not having the feature.
- Confirm before importing. Show what will change: item counts and streak,
  before and after.

Do not add cloud sync, accounts, or a backend. One file in, one file out.

---

## Package 8 — Weak-tag routing (code)

**File:** `index.html` only · run last, alone

`S.tags` already accumulates `{seen, right}` per tag, and Stats already shows the
weakest six. Use it to bias what he is served.

- In `buildQueue`, after the existing due/unseen/rest ordering, apply a weighting
  pass: items whose tag has accuracy below 60% (minimum 4 attempts) are more
  likely to be drawn. Weighted sampling, **not** a hard filter — he still needs
  spaced repetition on everything, and a queue that only ever shows his worst
  tag is demoralising and stops covering the syllabus.
- Roughly one third of a mixed session should come from weak tags. Do not exceed
  half.
- Add a **Weak spots** session button on the home screen, next to the section
  cards, which builds a session entirely from below-60% tags. Hide the button
  when there is not enough data (fewer than three qualifying tags).
- Do not change `card()`, `reveal()` or the Leitner intervals. This package
  changes *selection only*.

---

## Definition of done

A package is finished when `node validate.js` exits 0, the app loads with no
console errors, you have clicked through the affected drill at a 375px viewport,
the branch is pushed, and you have written a one-paragraph summary of what you
added and anything you were unsure about. **Flag your uncertainty explicitly** —
an item you were not confident about is far cheaper to fix at review than after
he has drilled the wrong rule into himself for a week.
