/* Task 1 language drill — PACKAGE 5. Currently empty; the agent fills it.

   Uses the generic choice renderer, so NO new code is needed. Schema:

     { id:"t1NN",
       s:      "Overall, car ownership ____ steadily between 1990 and 2010.",
       prompt: "Choose the phrase that fits.",   // optional, has a sensible default
       o:      ["rose", "raised", "arose", "was risen"],
       a:      0,
       tag:    "trend verbs",
       why:    "Rise is intransitive — things rise on their own. Raise needs an object: prices raise revenue." }

   Use exactly four underscores (____) to mark the gap.
   Cover: trend verbs (rise/fall/climb/plummet/level off), adverbs of degree
   (sharply/steadily/marginally), noun forms (a sharp rise in), comparison
   language (twice as many, a threefold increase), approximation (just under,
   roughly), and the overview sentence. See WORK-PACKAGES.md for the full brief. */

const TASK1_ITEMS = [];
