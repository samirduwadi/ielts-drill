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

/* Voice list loads asynchronously in Chrome — getVoices() is empty on the first
   call. Resolve it once at load and keep the result. */
let PREFERRED_VOICE = null;
function pickVoice() {
  if (!window.speechSynthesis) return;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return;
  PREFERRED_VOICE = voices.find(v => v.lang && v.lang.replace('_','-').startsWith('en-GB'))
                 || voices.find(v => v.lang && v.lang.startsWith('en'))
                 || null;
}
if (window.speechSynthesis) {
  pickVoice();
  window.speechSynthesis.onvoiceschanged = pickVoice;
}

function renderDictation(b, it) {
  b.appendChild(el('div', 'q', it.prompt));

  const canSpeak = !!window.speechSynthesis;
  if (!canSpeak) b.appendChild(el('div', 'psg', 'Speech is unavailable on this browser. Text: ' + it.say));

  /* First play is an explicit tap. Mobile Chrome refuses speech that is not
     triggered by a user gesture, and an autoplay would fail silently on the
     one device this drill is actually for — while still burning a play. */
  let plays = 0;
  const MAX_PLAYS = 3;                    // first play + 2 replays

  function speak() {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(it.say);
    if (PREFERRED_VOICE) u.voice = PREFERRED_VOICE;
    u.lang = 'en-GB';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  const replayBtn = el('button', 'btn sec', '\u{25B6} Play');
  function label() {
    const left = MAX_PLAYS - plays;
    replayBtn.textContent = plays === 0 ? '\u{25B6} Play'
      : '\u{1F50A} Replay (' + (left > 0 ? left + ' left' : 'none left') + ')';
    replayBtn.disabled = left <= 0;
  }
  replayBtn.onclick = function() {
    if (plays >= MAX_PLAYS) return;
    speak(); plays++; label();
  };
  if (!canSpeak) replayBtn.disabled = true;
  b.appendChild(replayBtn);

  const input = el('input');
  input.type = 'text';
  /* These must be attributes, not properties — autocorrect and autocomplete are
     not reflected by property assignment on all engines, and the whole point of
     this drill is an input that does not quietly fix his spelling. */
  input.setAttribute('autocapitalize', 'off');
  input.setAttribute('autocorrect', 'off');
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('spellcheck', 'false');
  input.style.cssText = 'width:100%;padding:14px;border-radius:12px;border:1px solid var(--line);' +
    'background:var(--card);color:var(--tx);font:inherit;font-size:16px;margin:12px 0;outline:none';

  const submitBtn = el('button', 'btn', 'Check');

  function check() {
    if (input.disabled) return;
    input.disabled = true;
    submitBtn.disabled = true;
    replayBtn.disabled = true;

    const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
    const answer = norm(input.value);
    const wasRight = it.a.some(a => norm(a) === answer);
    const correctionText = it.a[0];

    const markFn = () => {
      if (wasRight) {
        input.style.borderColor = 'var(--ok)';
        input.style.background = 'rgba(62,207,142,.1)';
      } else {
        input.style.borderColor = 'var(--bad)';
        input.style.background = 'rgba(255,107,107,.1)';
      }
    };

    answered(b, it, wasRight, correctionText, markFn);
  }

  input.onkeydown = function(e) { if (e.key === 'Enter') check(); };
  submitBtn.onclick = check;

  b.appendChild(input);
  b.appendChild(submitBtn);
}
