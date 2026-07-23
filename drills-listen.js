/* Listening spell-it renderer — PACKAGE 4. Not implemented yet.

   Define one global function here:

     function renderDictation(b, it) { ... }

   `b` is the session body element to append into. `it` is an item from
   content/listen.js. When the user submits, call:

     answered(b, it, wasRight, correctionText, markFn)

   exactly as the other renderers do — see renderChoice in index.html for the
   shape. Do not call reveal() directly and do not touch the scoring core.

   Requirements:
   - Speak `it.say` with window.speechSynthesis. Prefer an en-GB voice; fall
     back to any English voice, then to the default. Rate around 0.95.
   - A Replay button. Cap replays at 2 and show how many are left — unlimited
     replays turn a listening drill into a reading drill.
   - A text input, autocapitalize and autocorrect and spellcheck ALL off. This
     is the whole point: the real test gives no spellcheck, and an input that
     silently fixes his spelling for a month teaches nothing.
   - Submit on Enter as well as by button.
   - Mark correct if the trimmed, lower-cased, punctuation-stripped answer
     matches any entry in `it.a`. Pass `it.a[0]` as the correction text.
   - If speechSynthesis is unavailable, show `it.say` as text and skip the item
     rather than throwing.

   Test on the phone, not just the laptop — mobile Chrome requires speech to be
   triggered by a user gesture, so an autoplay on render may silently fail. */
