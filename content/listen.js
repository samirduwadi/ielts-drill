/* Listening spell-it drill — PACKAGE 4. Currently empty; the agent fills it.

   Drills what computer-delivered IELTS actually punishes: there is no 10-minute
   transfer time, so every answer must be typed final, correctly spelled and
   correctly pluralised, in real time. Schema:

     { id:"lsNN",
       say:    "The seminar begins at half past nine on the fourteenth of March.",
       prompt: "When does the seminar begin?",
       a:      ["9.30", "9:30", "half past nine"],   // accepted answers, first is canonical
       tag:    "times",
       why:    "Times are written as digits in Listening. 9.30 and 9:30 are both accepted; 'half past nine' is three words and would break a TWO WORDS limit." }

   `say` is spoken by the browser's speech synthesis — no audio files, and no
   Cambridge audio is used. `a` is an array of accepted spellings; matching is
   case-insensitive and ignores surrounding punctuation.

   Weight it toward what actually loses marks: plurals, -tion/-sion endings,
   double letters, British spellings (-ise, -our, -re), spelled-out names,
   dates, addresses, and numbers over 1,000. See WORK-PACKAGES.md. */

const LISTEN_ITEMS = [];
