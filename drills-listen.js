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

function renderDictation(b, it) {
  b.appendChild(el('div', 'q', it.prompt));

  let remainingReplays = 3;
  function speak() {
    if (!window.speechSynthesis) {
      b.appendChild(el('div', 'psg', 'Speech not available. Text: ' + it.say));
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(it.say);
    const voices = window.speechSynthesis.getVoices();
    const gb = voices.find(v => v.lang.startsWith('en-GB'));
    const en = voices.find(v => v.lang.startsWith('en'));
    if (gb) u.voice = gb;
    else if (en) u.voice = en;
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  speak();
  remainingReplays--;

  const replayBox = el('div');
  const replayBtn = el('button', 'btn sec', '\u{1F50A} Replay (' + remainingReplays + ' left)');
  replayBtn.onclick = function() {
    if (remainingReplays <= 0) return;
    speak();
    remainingReplays--;
    replayBtn.textContent = '\u{1F50A} Replay (' + (remainingReplays > 0 ? remainingReplays + ' left' : 'none left') + ')';
    replayBtn.disabled = remainingReplays <= 0;
  };
  replayBox.appendChild(replayBtn);
  b.appendChild(replayBox);

  const input = el('input');
  input.type = 'text';
  input.autocapitalize = 'off';
  input.autocorrect = 'off';
  input.spellcheck = false;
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
