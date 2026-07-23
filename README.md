# IELTS Drill

A phone-first drill app for the sentence layer of IELTS: Not Given judgement,
grammatical accuracy, and paraphrase precision. Built to replace doom-scrolling,
not study hours — see `../AGENTS.md` for where it sits in the plan.

It deliberately does **not** try to fix Writing structure. A 5.5 in Writing is
structural, and that is what the daily Task 2 write→mark→rewrite cycles are for.

## What is in here

| File | Purpose |
|---|---|
| `index.html` | App shell, scoring core, generic renderers |
| `drills.js` | Drill registry — one entry per drill |
| `drills-listen.js` | Dictation renderer (Package 4, not yet built) |
| `content/*.js` | All drill content, one file per drill |
| `validate.js` | `node validate.js` — content checks, run before every merge |
| `WORK-PACKAGES.md` | Briefs for agents extending the app |
| `sw.js` | Service worker, for offline use |
| `manifest.webmanifest` | Makes it installable to the home screen |
| `make-icons.js` | Regenerates the icons. Run once, already done |

A drill whose content file is empty is hidden from the home screen
automatically, so new drills appear the moment their content lands — no code
change required.

No build step, no dependencies, no backend. Progress lives in the browser's
`localStorage` on the device — it does not sync between phone and laptop, and
clearing site data wipes it.

## How the drills score

Leitner spaced repetition: get an item right and it moves out a box
(1 → 2 → 4 → 8 → 21 days); get it wrong and it drops to box 0, returns later in
the same session, and comes back tomorrow. Miss the same item three times and it
is flagged as a trap.

The confidence tap is the point of the whole thing. **Sure but wrong** is the
tracked number — it is the same measurement as the guessed-band vs real-band gap
in AGENTS.md §7. Above 20 per cent means you cannot yet see your own errors.

`Your traps → Copy for error log` produces text in the error-log format: reason,
never correction.

## Adding items

Append to the array in the relevant `content/*.js` file. Each file's header
documents its schema. Ids must be unique and must never be reused or renumbered —
progress is keyed to them.

```js
// Not Given — `p` keys into PASSAGES, `a` is "T" | "F" | "NG"
{ id:"ng28", p:"cycle", s:"Statement to judge.", a:"NG", why:"Why it is Not Given." }

// Fix the sentence — mark the wrong word with *asterisks*.
// `fix` is the replacement; "" means the word should be deleted.
{ id:"fx29", s:"The data *are* wrong.", fix:"is", tag:"agreement", why:"..." }

// Paraphrase / Task 1 / combining — `a` indexes `o`, which is shuffled at render
{ id:"pp23", s:"Source phrase.", o:["true one","near miss","reversed","wrong scope"], a:0, why:"..." }
```

Then run the validator, which must exit 0:

```bash
node validate.js
```

It catches schema breaks, duplicate ids and text, thin explanations, unbalanced
answer keys, and the generated-content tell where the correct option is reliably
the longest. It cannot tell you an answer key is *right* — that needs a human.

After editing, bump `CACHE` in `sw.js` (`ielts-drill-v2` → `-v3`), or installed
copies keep serving the old content.

## Running it locally

```bash
python -m http.server 8123 --directory drill
```

Then open `http://localhost:8123`.
