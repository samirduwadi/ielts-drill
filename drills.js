/* Drill registry.

   Adding a drill means adding a content file and one entry here — nothing in
   the scoring core changes. A drill whose content file is still empty is
   hidden from the home screen automatically, so packages can land in any order.

   `renderer` names one of the generic renderers defined in index.html:
     judge     — True / False / Not Given buttons
     wordpick  — tap the wrong word in a sentence
     choice    — four options, shuffled (used by three different drills)
     dictation — hear it, type it   (implemented in drills-listen.js)

   `prompt` is the default question line for choice drills; an individual item
   can override it with its own `prompt` field. */

const DRILLS = {};
function registerDrill(type, def){ DRILLS[type] = def; }

/* Each `items` guards with typeof so a missing or empty content file is simply
   a hidden drill, not a crash. Note this must be a direct identifier check —
   a top-level `const` in another script is NOT a property of window. */

registerDrill('ng', {
  order: 1, label: 'Not Given discipline', sub: 'Reading · True / False / Not Given',
  icon: '⚖️', renderer: 'judge',
  items: () => typeof NG_ITEMS !== 'undefined' ? NG_ITEMS : []
});

registerDrill('fix', {
  order: 2, label: 'Fix the sentence', sub: 'Writing · grammatical accuracy',
  icon: '🔧', renderer: 'wordpick',
  items: () => typeof FIX_ITEMS !== 'undefined' ? FIX_ITEMS : []
});

registerDrill('para', {
  order: 3, label: 'Paraphrase match', sub: 'Reading + Writing · precision',
  icon: '🔁', renderer: 'choice', prompt: 'Which says the same thing?',
  items: () => typeof PARA_ITEMS !== 'undefined' ? PARA_ITEMS : []
});

registerDrill('listen', {
  order: 4, label: 'Listening spell-it', sub: 'Listening · spelling under time',
  icon: '🎧', renderer: 'dictation',
  items: () => typeof LISTEN_ITEMS !== 'undefined' ? LISTEN_ITEMS : []
});

registerDrill('task1', {
  order: 5, label: 'Task 1 language', sub: 'Writing · describing data',
  icon: '📈', renderer: 'choice', prompt: 'Choose the word or phrase that fits.',
  items: () => typeof TASK1_ITEMS !== 'undefined' ? TASK1_ITEMS : []
});

registerDrill('combine', {
  order: 6, label: 'Sentence combining', sub: 'Writing · complex sentences',
  icon: '🔗', renderer: 'choice', prompt: 'Which single sentence combines these best?',
  items: () => typeof COMBINE_ITEMS !== 'undefined' ? COMBINE_ITEMS : []
});
