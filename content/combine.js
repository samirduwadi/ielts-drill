/* Sentence combining drill — PACKAGE 6. Currently empty; the agent fills it.

   This is the complex-sentence gate for Grammatical Range 7.0: producing a mix
   of simple and complex sentences that stay error-free. Uses the generic choice
   renderer, so NO new code is needed. Schema:

     { id:"scNN",
       s:      "The scheme was expensive. It reduced congestion significantly.",
       prompt: "Which single sentence combines these best?",   // optional
       o:      ["Although the scheme was expensive, it reduced congestion significantly.",
                "The scheme was expensive, it reduced congestion significantly.",
                "Despite the scheme was expensive, it reduced congestion significantly.",
                "The scheme was expensive, however it reduced congestion significantly."],
       a:      0,
       tag:    "concession",
       why:    "Although + clause. Option 2 is a comma splice, 3 puts a clause after Despite (which needs a noun), and 4 uses however as if it were a conjunction." }

   Every distractor must be wrong for a NAMED grammatical reason, not merely
   clumsy — the `why` has to be able to convict each one. */

const COMBINE_ITEMS = [];
