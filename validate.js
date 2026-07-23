/* Content validator. Run before every merge:   node validate.js
   Exit 0 = clean, exit 1 = at least one ERROR. Warnings do not fail the build
   but should be looked at.

   This catches malformed content and the statistical fingerprints of lazy
   generation. It cannot tell you whether an answer key is actually RIGHT —
   that still needs a human read, and a wrong key teaches the wrong instinct. */

const fs = require('fs'), path = require('path'), vm = require('vm');

const ERR = [], WARN = [];
const err  = (f, m) => ERR.push(`${f}: ${m}`);
const warn = (f, m) => WARN.push(`${f}: ${m}`);

/* ---- load the content files in a sandbox, exactly as the browser would ---- */
const FILES = ['passages.js','ng.js','fix.js','para.js','listen.js','task1.js','combine.js'];
const ctx = vm.createContext({});
for(const f of FILES){
  const p = path.join(__dirname, 'content', f);
  if(!fs.existsSync(p)){ err(f, 'missing'); continue; }
  try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, {filename: f}); }
  catch(e){ err(f, 'does not parse — ' + e.message); }
}
const get = n => { try { return vm.runInContext(n, ctx); } catch(e){ return undefined; } };

const PASSAGES = get('PASSAGES') || {};
const SETS = {
  ng:      {items: get('NG_ITEMS'),      prefix: 'ng', file: 'ng.js'},
  fix:     {items: get('FIX_ITEMS'),     prefix: 'fx', file: 'fix.js'},
  para:    {items: get('PARA_ITEMS'),    prefix: 'pp', file: 'para.js'},
  listen:  {items: get('LISTEN_ITEMS'),  prefix: 'ls', file: 'listen.js'},
  task1:   {items: get('TASK1_ITEMS'),   prefix: 't1', file: 'task1.js'},
  combine: {items: get('COMBINE_ITEMS'), prefix: 'sc', file: 'combine.js'}
};

/* ---- shared checks ---- */
const seenIds = new Map();
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();

function common(set, key){
  const {items, prefix, file} = set;
  if(!Array.isArray(items)){ err(file, 'array is missing or not an array'); return false; }
  const texts = new Map();
  items.forEach((it, n) => {
    const at = `${file}[${n}]${it && it.id ? ' ' + it.id : ''}`;
    if(!it || typeof it !== 'object'){ err(at, 'not an object'); return; }
    if(!new RegExp(`^${prefix}\\d{2,3}$`).test(it.id || ''))
      err(at, `id must match ${prefix}NN — got "${it.id}"`);
    if(seenIds.has(it.id)) err(at, `duplicate id, also in ${seenIds.get(it.id)}`);
    else seenIds.set(it.id, file);
    if(typeof it.why !== 'string' || it.why.trim().length < 40)
      err(at, 'why must be a real explanation of at least 40 characters');
    if(/^(the answer is|correct answer|because it is)/i.test((it.why||'').trim()))
      warn(at, 'why restates the answer instead of giving the reason');
    const t = norm(it.s || it.say || '');
    if(t && texts.has(t)) err(at, `duplicate text, same as ${texts.get(t)}`);
    else if(t) texts.set(t, it.id);
  });
  return true;
}

/* ---- four-option drills: para, task1, combine ---- */
function checkChoice(set){
  const {items, file} = set;
  if(!Array.isArray(items)) return;
  let longestWins = 0, counted = 0;
  items.forEach((it, n) => {
    const at = `${file}[${n}] ${it.id||''}`;
    if(!Array.isArray(it.o) || it.o.length !== 4){ err(at, 'needs exactly 4 options'); return; }
    if(!Number.isInteger(it.a) || it.a < 0 || it.a > 3){ err(at, 'a must be an index 0-3'); return; }
    if(new Set(it.o.map(norm)).size !== 4) err(at, 'options are not all distinct');
    it.o.forEach((o,i) => {
      if(typeof o !== 'string' || !o.trim()) err(at, `option ${i} is empty`);
      else if(o.length > 130) warn(at, `option ${i} is ${o.length} chars — too long to scan on a phone`);
    });
    const lens = it.o.map(o => String(o).length);
    if(lens[it.a] === Math.max(...lens)) longestWins++;
    counted++;
    if(!it.s || typeof it.s !== 'string') err(at, 's (the stem) is missing');
  });
  /* cheap models reliably make the correct option the most elaborate one */
  if(counted >= 10 && longestWins / counted > 0.5)
    err(file, `the correct option is the longest in ${longestWins}/${counted} items `
      + `(>50%) — the drill is guessable without reading. Rebalance distractor lengths.`);
  /* no check on which index holds the answer: renderChoice shuffles the options,
     so the stored position is never what the user sees. */
}

/* ---- ng ---- */
function checkNG(set){
  const {items, file} = set;
  if(!Array.isArray(items)) return;
  const tally = {T:0, F:0, NG:0};
  items.forEach((it, n) => {
    const at = `${file}[${n}] ${it.id||''}`;
    if(!['T','F','NG'].includes(it.a)) err(at, `a must be T, F or NG — got "${it.a}"`);
    else tally[it.a]++;
    if(!it.p || !PASSAGES[it.p]) err(at, `p "${it.p}" is not a key in PASSAGES`);
    if(!it.s || String(it.s).trim().length < 15) err(at, 's must be a full statement');
  });
  const tot = tally.T + tally.F + tally.NG;
  if(tot >= 15){
    for(const k of ['T','F','NG'])
      if(tally[k] / tot < 0.2)
        err(file, `answer balance is off: ${k} is ${tally[k]}/${tot}. Each of T/F/NG must be at least 20%.`);
    /* a lazy generator writes long hedged statements for NG and short ones for T */
    const avg = k => { const a = items.filter(i => i.a === k).map(i => String(i.s).length);
                       return a.length ? a.reduce((x,y)=>x+y,0)/a.length : 0; };
    const lens = {T:avg('T'), F:avg('F'), NG:avg('NG')};
    const spread = Math.max(...Object.values(lens)) - Math.min(...Object.values(lens));
    if(spread > 30) warn(file, `statement length correlates with the answer `
      + `(T ${lens.T|0}, F ${lens.F|0}, NG ${lens.NG|0} chars) — length is leaking the key`);
  }
  /* every passage should carry more than one statement, as in the real test */
  const used = {};
  items.forEach(i => used[i.p] = (used[i.p]||0) + 1);
  Object.keys(PASSAGES).forEach(p => { if(!used[p]) warn('passages.js', `passage "${p}" is unused`); });
}

/* ---- fix ---- */
function checkFix(set){
  const {items, file} = set;
  if(!Array.isArray(items)) return;
  items.forEach((it, n) => {
    const at = `${file}[${n}] ${it.id||''}`;
    const s = String(it.s || '');
    const stars = (s.match(/\*/g) || []).length;
    if(stars !== 2){ err(at, `needs exactly one *marked* span — found ${stars} asterisks`); return; }
    const words = s.split(/\s+/);
    const marked = words.map((w,i) => w.includes('*') ? i : -1).filter(i => i >= 0);
    const span = marked[marked.length-1] - marked[0] + 1;
    if(span > 2) err(at, `marked span is ${span} words — keep it to 1 or 2`);
    if(words.length < 6) warn(at, 'sentence is short; give the error somewhere to hide');
    if(words.length > 22) warn(at, 'sentence is long for a phone screen');
    if(typeof it.fix !== 'string') err(at, 'fix must be a string ("" means delete the word)');
    if(!it.tag) err(at, 'tag is required — it is what the weak-tag routing uses');
    /* the correction must actually produce a clean sentence */
    const out = [...words.slice(0, marked[0]), ...(it.fix ? [it.fix] : []),
                 ...words.slice(marked[marked.length-1]+1)].join(' ');
    if(out.includes('*')) err(at, 'applying fix still leaves an asterisk');
    if(/\s{2,}/.test(out)) err(at, 'applying fix leaves a double space');
    if(norm(out) === norm(s.replace(/\*/g,''))) err(at, 'fix does not change the sentence');
  });
}

/* ---- listen ---- */
function checkListen(set){
  const {items, file} = set;
  if(!Array.isArray(items)) return;
  items.forEach((it, n) => {
    const at = `${file}[${n}] ${it.id||''}`;
    if(!it.say || String(it.say).trim().length < 10) err(at, 'say must be a full spoken sentence');
    if(!Array.isArray(it.a) || !it.a.length){ err(at, 'a must be a non-empty array of accepted answers'); return; }
    it.a.forEach(x => { if(typeof x !== 'string' || !x.trim()) err(at, 'empty accepted answer'); });
    if(String(it.a[0]).split(/\s+/).length > 3)
      warn(at, 'canonical answer is over three words — IELTS answers are rarely longer');
    if(!it.prompt) err(at, 'prompt is required — the user must know what to type');
    if(!it.tag) err(at, 'tag is required');
    /* the answer has to be somewhere in what is spoken */
    const said = norm(it.say);
    if(!it.a.some(x => said.includes(norm(x))))
      warn(at, 'no accepted answer appears in `say` — check this is deliberate (e.g. a spelled-out number)');
  });
}

/* ---- run ---- */
for(const [k, set] of Object.entries(SETS)) common(set, k);
checkNG(SETS.ng);
checkFix(SETS.fix);
['para','task1','combine'].forEach(k => checkChoice(SETS[k]));
checkListen(SETS.listen);

const counts = Object.entries(SETS)
  .map(([k,s]) => `${k} ${Array.isArray(s.items) ? s.items.length : '?'}`).join('  ');
const total = Object.values(SETS)
  .reduce((n,s) => n + (Array.isArray(s.items) ? s.items.length : 0), 0);

console.log('items:', counts);
console.log('total:', total);
if(WARN.length){ console.log('\nWARN (' + WARN.length + ')'); WARN.forEach(w => console.log('  ! ' + w)); }
if(ERR.length){  console.log('\nERROR (' + ERR.length + ')'); ERR.forEach(e => console.log('  x ' + e)); }
console.log(ERR.length ? '\nFAILED' : '\nclean');
process.exit(ERR.length ? 1 : 0);
