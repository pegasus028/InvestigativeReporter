# Investigative Reporter
English 4 · Unit 5 · passive voice (all forms of *be*, no modals).
- `index.html` student app: Detective (passive → active) and Reporter (active → passive), 3 tasks per case.
- `leaderboard.html` teacher board: live scores, timer, podium.
- `data.js` sentence bank · `config.js` backend URL · `apps-script/Code.gs` backend (Script Properties, no Sheet).

## Advanced mode (15 Nov 2026)
Chosen on the sign-in screen (Standard / Advanced). Same three-task cases, 50 new cases in `data-adv.js` built on the E4-U5 Passive Shells deck:
25 Detective (passive → active) and 25 Reporter (active → passive) covering modal + be, modal + have been, will have been, to be, to have been,
preposition / verb + being, having been, is / was being, had been, used to be and be used to being.
Detective Task 1 asks for the form of be after the shell; Reporter Task 2 asks for the whole passive verb group.
Scores go to the same board (no backend change).


## Advanced II mode (23 Nov 2026)
Third button on the sign-in screen. 50 cases in `data-adv2.js` (25 Detective + 25 Reporter) built on the deck
"E4-U5 V2 vs V3, impersonal passives and reduced relatives": Set A V2 vs V3 and headlines, Set B impersonal passives
(It is expected that… / is said to be… / There are thought to be…), Set C reduced relatives (the roads closed last week…).
Same three tasks and scoring; every prompt, the Reporter frame sentence, the Set C "Next sentence" and the feedback come from each case.
Also new for every mode: the key's position is drawn from a balanced deck (each of the 4 positions equally often, never 3 in a row),
and "All cases closed" offers "Keep going" into a mode not played yet (the score keeps adding up on the board; backend cap 5000).

Checks: `node tools/check-adv2.js` (bank rules, longest-key share) · `node tools/e2e.js [shots]` (all modes, mocked backend) ·
`node tools/e2e-board.js [shots]` (teacher board + 3 students in 3 modes against an in-memory copy of Code.gs).

## Unit 6 mode (29 Nov 2026)
Top button on the sign-in screen, "Unit 6 · Who did it?" (`data-mode="u6"`; header "· Unit 6", "· U6" on phones; the sign-in label reads
"English 4 · Unit 6" while it is chosen). Link `?mode=u6` preselects it. Same engine, roles, scoring, board, podium and music; 50 cases in
`data-u6.js` on the causative passive (have / get + thing + V3) as a variant of the Unit 5 passive, in hotel, café, homestay and tour settings,
using the 10 Unit 6 words.
- **Detective** (25): a sentence → Task 1 who did the action (the subject herself, someone else, the thing…) · Task 2 which structure
  (four fixed labels in `U6_STRUCT`: active · passive be + V3 · causative passive have/get + thing + V3 · past perfect) · Task 3 rebuild it
  as the other structure (causative → Unit 5 passive keeping the tense: *is having it replaced → is being replaced*; passive, active and
  past perfect → causative passive).
- **Reporter** (25): what happened → Task 1 tap the thing that received the action · Task 2 the form after have/get or the form of have
  (tense, do/did in questions and negatives, after / to / should / can, had it made vs had made it, bad experiences) · Task 3 build the sentence.
- "Keep going" offers the other three modes (and Unit 5 players get Unit 6). Solo practice works for holiday self-study (no board).
- Backend: no change needed; scores reach the board. `Code.gs` keeps only `std/adv/adv2` as modes, so Unit 6 players show **no mode dot**
  until `'u6'` is added to that list (one line, then a new deployment version). The board already draws the purple Unit 6 dot.
- Checks: `node tools/check-u6.js` (counts, one key, struct keys, block rules, fences: no adjective-like V3, no other verb patterns,
  no by-phrase in Detective sentences, 10/10 words, longest-key share 25%). `tools/e2e.js` and `tools/e2e-board.js` now cover Unit 6
  (`U6_BACKEND=1 node tools/e2e-board.js` emulates the patched Code.gs and expects the purple dot).

## Passive Lab (`lab/`)

Self-study page for the three passive question types (fill in the blank, error ID, same meaning), added 27 Nov 2026: https://pegasus028.github.io/InvestigativeReporter/lab/

- One file, no backend; progress is kept in the browser (`localStorage` key `passivelab-v1`).
- Six labs: Flip machine (role cards), Brick fit, Socket and count, Error scanner, Same-story check, Mixed practice.
- Uses the same visual language as the deck "E4-U5 Three tools for passive questions": green = does it, blue = gets it; bricks be / been / being / am·is·are·was·were.
