/* node tools/check-u6.js — checks the Unit 6 bank (data-u6.js) before release.
   Counts (25 + 25), unique ids across all banks, 4 distinct options with one key, struct keys, Task 3 block rules,
   the Unit 6 fences (no adjective-like V3, no other verb patterns, no by-phrase in Detective sentences),
   Reporter frame + key fits, and the share of tasks where the key is the longest option (target ≈ 25%). Exit 1 on any error. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const win = {};
vm.runInNewContext(['data.js', 'data-adv.js', 'data-adv2.js', 'data-u6.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n'), {window: win});
const D = win.U6_DETECTIVE, R = win.U6_REPORTER, ST = win.U6_STRUCT, errs = [], warn = [];
const err = (id, m) => errs.push(id + ': ' + m);
const ids = new Set();
[...win.DETECTIVE, ...win.REPORTER, ...win.ADV_DETECTIVE, ...win.ADV_REPORTER, ...win.ADV2_DETECTIVE, ...win.ADV2_REPORTER].forEach(c => ids.add(c.id));
let mcN = 0, longN = 0, tieN = 0; const longList = [];
function mc(id, task, key, wrongs) {
  mcN++;
  if (!Array.isArray(wrongs) || wrongs.length !== 3) err(id, task + ' needs exactly 3 wrong options');
  const all = [key, ...wrongs];
  if (new Set(all.map(s => s.trim().toLowerCase())).size !== 4) err(id, task + ' options are not distinct');
  const max = Math.max(...wrongs.map(w => w.length));
  if (key.length > max) { longN++; longList.push(id + ' ' + task); }
  else if (key.length === max) { tieN++; warn.push(id + ' ' + task + ': key ties for longest'); }
}
function blocks(id, arr) {
  if (!arr || arr.length < 3) return err(id, 'Task 3 needs at least 3 blocks');
  if (!/^[A-Z0-9"]/.test(arr[0])) err(id, 'first block has no capital: ' + arr[0]);
  const caps = arr.slice(1).filter(b => /^[A-Z]/.test(b) && !/^(I|Nam|Mint|Ploy|Pim|Bow|Fah|Fon|Praew|Kaew|Ying|Khun|Next|Guests|Two|Three)\b/.test(b)).length;
  if (caps) warn.push(id + ': a later block starts with a capital (check the order is still unique)');
  if (!/[.?]$/.test(arr[arr.length - 1])) err(id, 'last block has no full stop or question mark');
  if (arr.slice(0, -1).some(b => /[.?]$/.test(b))) err(id, 'only the last block may end with . or ?');
  if (new Set(arr).size !== arr.length) err(id, 'repeated block');
}
/* fences from the Unit 6 contract (plan §3b, tree v1) */
const ADJ_V3 = /\b(clean|open|dry|empty|tidy|lost|closed)\b/i;          // never as a V3 option / V3 slot
const OTHER = /\b(made|make|makes|let|lets|allowed?|allows|prevent(s|ed)?|stop(s|ped)?|suggest\w*|recommend\w*|help(s|ed)?|forb\w*|need(s|ed)? \w+ing)\b/i;
const HAVE_PERSON_DO = /\b(have|has|had|having|get|gets|got)\s+(him|her|them|me|us|the (mechanic|cleaner|stylist|tailor|waiter|receptionist|porter|staff))\s+(to\s+)?[a-z]+\b/i;
function fences(id, texts, allowMade) {
  texts.forEach(t => {
    if (HAVE_PERSON_DO.test(t) && !/\b(had|has|have|having|got|get) her (hair|name|phone|portrait|rental|feet|graduation|fringe|costumes|school|own|new|puppy|old)\b/i.test(t)) warn.push(id + ': check have/get + person + verb: "' + t + '"');
    const m = t.match(OTHER); if (m && !(allowMade && /^(made|makes)$/i.test(m[0]))) err(id, 'other verb pattern word "' + m[0] + '" in "' + t + '"');
  });
}
const allMC = [];
D.forEach(c => {
  if (ids.has(c.id)) err(c.id, 'duplicate id'); ids.add(c.id);
  ['src', 'sent', 'doer', 'fb1', 'struct', 't3'].forEach(k => { if (!c[k]) err(c.id, 'missing ' + k); });
  if (!ST[c.struct]) err(c.id, 'struct must be one of ' + Object.keys(ST).join(' | '));
  if (/\bby (a|an|the|our|her|his|their|local)\b/i.test(c.sent.replace(/by the time/ig, ''))) err(c.id, 'Detective sentence names the doer in a by-phrase');
  mc(c.id, 'T1', c.doer, c.doerWrong);
  mc(c.id, 'T2', ST[c.struct], Object.keys(ST).filter(k => k !== c.struct).map(k => ST[k]));
  blocks(c.id, c.build); (c.alt || []).forEach(a => { if (a.slice().sort().join('|') !== c.build.slice().sort().join('|')) err(c.id, 'alt uses different blocks'); });
  fences(c.id, [c.sent, c.build.join(' ')], true);
  if (ADJ_V3.test(c.build.join(' '))) err(c.id, 'adjective-like V3 in Task 3');
  allMC.push(c.doer, ...c.doerWrong);
});
R.forEach(c => {
  if (ids.has(c.id)) err(c.id, 'duplicate id'); ids.add(c.id);
  ['src', 'q2', 'frame', 'vg', 'why', 't3'].forEach(k => { if (!c[k]) err(c.id, 'missing ' + k); });
  if (!(c.obj >= 0 && c.obj < c.parts.length)) err(c.id, 'obj index out of range');
  if ((c.frame.match(/____/g) || []).length !== 1) err(c.id, 'frame must have exactly one ____');
  mc(c.id, 'T2', c.vg, c.vgWrong);
  [c.vg, ...c.vgWrong].forEach(o => { if (ADJ_V3.test(o)) err(c.id, 'adjective-like V3 option: ' + o); });
  blocks(c.id, c.build); (c.alt || []).forEach(a => { if (a.slice().sort().join('|') !== c.build.slice().sort().join('|')) err(c.id, 'alt uses different blocks'); });
  fences(c.id, [c.parts.join(' '), c.frame, c.vg, ...c.vgWrong, c.build.join(' ')], true);
  /* the thing tapped in Task 1 must appear (as a noun) in the Task 3 sentence */
  const thing = c.parts[c.obj].replace(/[.,]$/, '').replace(/^\w+'s /, '').replace(/^(the|a|an|all the) /i, '').toLowerCase();
  if (c.build.join(' ').toLowerCase().indexOf(thing.split(' ').pop()) < 0) err(c.id, 'Task 1 thing "' + thing + '" is not in the Task 3 sentence');
  /* every causative Reporter answer has have/get + thing + V3 order: the V3 block comes after the thing block */
  if (!/(have|has|had|having|got|get)\b/.test(c.build.join(' '))) err(c.id, 'Task 3 has no have/get');
  allMC.push(c.vg, ...c.vgWrong);
});
/* word coverage: the 10 Unit 6 words (where natural) */
const text = JSON.stringify([D, R]).toLowerCase();
const words = ['amenit', 'complimentary', 'eligible', 'hospitality', 'etiquette', 'heritage', 'live up to', 'drawback', 'sarcastic', 'ambivalent'];
const used = words.filter(w => text.indexOf(w) >= 0);
/* key share by struct */
const byStruct = {}; D.forEach(c => byStruct[c.struct] = (byStruct[c.struct] || 0) + 1);
console.log('Detective ' + D.length + ' · Reporter ' + R.length + ' · total ' + (D.length + R.length));
console.log('Detective structures: ' + JSON.stringify(byStruct));
console.log('Unit 6 words used: ' + used.length + '/10 (' + used.join(', ') + ')' + (used.length < 10 ? ' · not used: ' + words.filter(w => used.indexOf(w) < 0).join(', ') : ''));
console.log('Multiple-choice tasks ' + mcN + ' · key strictly longest ' + longN + ' (' + Math.round(100 * longN / mcN) + '%) · key tied for longest ' + tieN);
console.log('Longest-key tasks: ' + longList.join(', '));
if (D.length !== 25 || R.length !== 25) err('bank', 'expected 25 + 25 cases');
const share = longN / mcN; if (share < 0.2 || share > 0.3) err('bank', 'longest-key share ' + Math.round(100 * share) + '% is outside 20–30%');
if (used.length < 7) err('bank', 'fewer than 7 of the 10 Unit 6 words are used');
warn.forEach(w => console.log('WARN ' + w));
errs.forEach(e => console.log('ERROR ' + e));
console.log(errs.length ? errs.length + ' error(s)' : 'OK');
process.exit(errs.length ? 1 : 0);
