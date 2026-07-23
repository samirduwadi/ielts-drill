/* Not Given drill. Schema:
     { id:"ngNN", p:<key in PASSAGES>, s:<statement>, a:"T"|"F"|"NG", why:<reason> }
   `why` explains the reasoning, never just restates the answer. */

const NG_ITEMS = [
  { id: "ng01", p: "cycle", s: "The bicycle-sharing scheme was the first of its kind in the country.", a: "NG",
    why: "The passage never compares the scheme to any other. Being described first in a text does not make it first in the world." },
  { id: "ng02", p: "cycle", s: "Officials believed the expansion of cycle lanes contributed to the rise in users.", a: "T",
    why: "'Attributed the growth to' is a direct paraphrase of 'believed it contributed to'." },
  { id: "ng03", p: "cycle", s: "The number of registered users fell after 2018.", a: "NG",
    why: "The passage stops at the three-year mark. Silence about what happened next is Not Given, not False." },

  { id: "ng04", p: "sleep", s: "Screen use close to bedtime was associated with falling asleep later.", a: "T",
    why: "22 minutes later on average is exactly this association. Note 'associated with', not 'caused' — the statement is careful and so is the passage." },
  { id: "ng05", p: "sleep", s: "Screen use before bed caused students' grades to fall.", a: "NG",
    why: "The passage says academic performance was not measured. A study that did not look at something has not contradicted it — that is Not Given, not False." },
  { id: "ng06", p: "sleep", s: "The study ran for more than a year.", a: "T",
    why: "Two years is more than one year. Simple arithmetic restatements are usually True." },

  { id: "ng07", p: "farm", s: "Vertical farms can produce more per square metre than conventional farms.", a: "T",
    why: "'Exceed by a factor of ten' supports 'more'. The statement is weaker than the passage, which is safe." },
  { id: "ng08", p: "farm", s: "Most vertical farming operators are profitable.", a: "F",
    why: "'Few operators have achieved profitability' directly contradicts 'most'. Quantity words are where True and False are usually decided." },
  { id: "ng09", p: "farm", s: "Vertical farming is better for the environment than conventional agriculture.", a: "NG",
    why: "Energy cost is mentioned as an expense, not as an environmental comparison. No environmental claim is made either way." },

  { id: "ng10", p: "river", s: "Salmon recovered faster than ecologists had expected.", a: "T",
    why: "One season versus a prediction of at least five years. The comparison is made by the passage, so it is available to you." },
  { id: "ng11", p: "river", s: "The dams were removed because of pressure from local fishing communities.", a: "NG",
    why: "The passage gives no reason for the removal. A plausible cause you can imagine is still Not Given." },
  { id: "ng12", p: "river", s: "Ecologists predicted recovery would take no more than five years.", a: "F",
    why: "'At least five years' is a floor; 'no more than five' is a ceiling. Reversing the direction of a limit makes the statement False." },

  { id: "ng13", p: "remote", s: "Remote work now accounts for over a quarter of working days in the US.", a: "T",
    why: "28 per cent is more than 25 per cent. Convert fractions to percentages before you judge." },
  { id: "ng14", p: "remote", s: "Employers report that productivity has fallen significantly.", a: "F",
    why: "'Broadly similar productivity' contradicts a significant fall." },
  { id: "ng15", p: "remote", s: "Junior staff are less productive than senior staff when working remotely.", a: "NG",
    why: "Managers worry about junior staff training. Concern about training is not a claim about relative productivity — the passage never makes that comparison." },

  { id: "ng16", p: "mandarin", s: "Fewer than half of the schools stopped offering Mandarin.", a: "T",
    why: "50 of 240 stopped. Do the subtraction before you answer — the number you need is often not printed." },
  { id: "ng17", p: "mandarin", s: "Difficulty recruiting teachers was the main reason schools discontinued the subject.", a: "T",
    why: "'Cited difficulty recruiting qualified teachers as the main reason' maps word for word onto the statement. When a True item is this direct, the only real risk is overthinking it." },
  { id: "ng18", p: "mandarin", s: "Pupils found Mandarin harder than other languages.", a: "NG",
    why: "The passage gives the head teachers' reason, not the pupils' experience. Nothing about difficulty for learners appears." },

  { id: "ng19", p: "museum", s: "The switch to applications caused attendance to increase.", a: "F",
    why: "'Have not changed markedly' contradicts an increase." },
  { id: "ng20", p: "museum", s: "Older visitors use the applications less than younger visitors do.", a: "T",
    why: "The surveys state exactly this comparison. The test is whether the passage itself makes the comparison — if you have to supply it yourself, it is Not Given." },
  { id: "ng21", p: "museum", s: "Printed guides cost more to produce than applications.", a: "NG",
    why: "Cost is never mentioned. Cost saving is the obvious real-world motive, which is exactly why this trap works." },

  { id: "ng22", p: "krill", s: "There is disagreement about the size of krill populations.", a: "T",
    why: "'Estimates vary widely between survey teams' is disagreement, reworded." },
  { id: "ng23", p: "krill", s: "Standardised survey methods have now been adopted.", a: "NG",
    why: "The Commission has called for them. A call for something is not evidence that it happened. Watch proposed / recommended / called for." },
  { id: "ng24", p: "krill", s: "Whales feed exclusively on krill.", a: "F",
    why: "'Primary food source for several whale species' means main, not only. 'Exclusively' overshoots and makes it False." },

  { id: "ng25", p: "week", s: "Employees were paid less under the four-day week.", a: "F",
    why: "'Without reducing pay' contradicts it directly." },
  { id: "ng26", p: "week", s: "Staff turnover more than halved in the first year.", a: "T",
    why: "18 to 7 is more than half. Half of 18 is 9, and 7 is below that." },
  { id: "ng27", p: "week", s: "Other companies in the sector have since adopted a four-day week.", a: "NG",
    why: "The passage covers one company only. What the rest of the sector did is outside the text." }
];
