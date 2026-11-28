---
slug: self-reliant-discuss
title: Confidence-tiered discuss, red-first test pruning, claim labels
kind: feature
created: 2026-11-28
updated: 2026-11-28
waypoint: discuss
status: approved
branch: feature/self-reliant-discuss
tasks: T1:done T2:done T3:done T4:done
---
# Confidence-tiered discuss, red-first test pruning, claim labels — brief

**Goal:** Cut human round-trips in discuss by settling source-backed questions as listed
assumptions; stop tests that can't fail from shipping; make reports say what was actually
checked. Prose-only — no `trail.mjs` change.

**Decisions:**
- No gate engine: `trail.mjs` stays a pure data tool (architecture §4 unchanged on that point).
- **High confidence** = a cited source (`file:line`, doc, or an existing convention research
  found) **and** reversible **and** not escalate-class. Model self-assessment never qualifies.
- **Always asked** regardless of confidence: escalate-class (point to build's **Decision rights**
  escalate list, don't copy it), irreversible steps, anything that changes goal or scope.
- High items go to a new brief **Assumed:** list, `A1 · choice · source`. Medium/low are asked in
  rounds as today.
- The digest lists **every** `A` item, one line each, in its own "Assumed (override any)" block
  outside the ~5-bullet count; overridable at sign-off (`A2: no, …`). A plain override updates the
  brief and re-shows the digest; one that opens new unknowns gets a clarify round first.
- All items high → no clarify round; brief → challenge → digest. The preference question goes on
  the sign-off line (existing rule).
- Brief-mode reviewer flags any `A` item lacking a real source or that is escalate-class; those
  become a clarify round.
- Pre-authorization: `A` items count as settled; digest still shown (existing rule).
- **Red first:** test first for new behavior (build §2 replaces "TDD where practical"). Each
  new/changed test covering *new* behavior fails before the code change, run filtered to that
  task's new tests (never the full suite), recorded in **Evidence** as
  `red: <test> → failed (<cmd>)`. The failure must be the test's assertion: a compile, import, or
  missing-symbol failure doesn't count — add a compiling stub and re-run.
  Refactor/characterization tests exempt.
- **Never revert code to get red.** A test written after the code →
  `red: skipped — written after code · unverified`, registered as an M finding at handoff (strict
  test-first, human-confirmed). Slow red (compiled-stack rebuild, e2e/integration) →
  `red: skipped — <reason> · unverified`, listed under **Unverified** only.
- **Passes pre-change:** a vacuous test → rewrite or delete. If it passes because the behavior
  already exists, the brief's premise was wrong, not the test: keep it if it pins an AC, record a
  deviation; stop and ask only when that changes scope (existing stop rule).
- **Reviewer checklist (Testing):** tests in the diff that can't fail, duplicate an existing test,
  assert a mock/framework instead of behavior, or exist only for coverage → finding, usually
  `MEDIUM · clear`, fix = delete/rewrite. Pre-existing useless tests: mention, never delete.
- **Claim labels:** gate, `red:`, and `ACn` **Evidence** lines end
  `· measured | inferred | unverified`; finding, deviation, and docs lines carry none.
  measured = run, output seen, recorded with counts **after the last code change** (survives
  compaction/resume; a later code change, e.g. a follow-up fix, means re-run before claiming it);
  inferred = reasoned from code; unverified = not checked. Report AC-proof lines carry the label;
  only `measured` is stated as fact; others go in a new report **Unverified** section.
- AC states: `gap` (proven not met) stays `blocked` (`handoff/SKILL.md:88`). An `unverified` /
  `inferred` AC is registered as an M finding (`M4 · AC2 unverified — <why>`) so it counts in N,
  `trail.mjs status`, and Herdr's pending count → verdict `ready, N need your call`.
- Add the missing **Evidence:** scaffold to `## Build notes` in both brief templates.
- Bump 0.16.0 → 0.17.0 (MINOR: discuss behavior changes) in `package.json` and
  `src/meta/plugin.meta.json`; `npm run build`.
- Implementation preferences: none — follow existing prose style; every added line earns its tokens.

**Design:** Confidence tiers reuse the existing default-per-question mechanism: a question whose
default is source-backed and safe is pre-answered instead of asked, and sign-off becomes the one
place to override it. The overconfidence guard is structural (a source is required, escalate-class
is excluded, the brief challenge audits `A` items) rather than trusting self-rated confidence.
Red-first and the checklist item catch vacuous tests from both sides: build proves each new test
can fail, the reviewer catches what slipped. Labels piggyback on the existing Evidence line format.

**In scope:**
- `src/skills/trailmix-discuss/SKILL.md` (§2 clarify, §4 challenge, checkpoint digest)
- `src/skills/trailmix-discuss/refs/brief-template.md`, `bug-template.md` (Assumed, Evidence scaffold)
- `src/agents/trailmix-reviewer.agent.md` (brief mode audits `A` items)
- `src/skills/trailmix-build/SKILL.md` (§1 Evidence line format, §2 red first)
- `src/skills/trailmix-build/refs/verification.md`, `refs/review-checklist.md`
- `src/skills/trailmix-handoff/SKILL.md` (verdict rule), `refs/report-template.md` (labels, Unverified)
- `docs/architecture.md` §4 discuss/build rationale
- Stale prose: discuss `description` (`discuss/SKILL.md:3`, no `: `), `trailhead/SKILL.md:45`
  waypoint table, `README.md:17`
- version files + regenerated `dist/`

**Out of scope:**
- Any `trail.mjs` change, new ops, new artifacts, Herdr mod.
- Cross-model review, evals (later trails).
- Sizing tiers (small/medium) in trailhead.

**Constraints:**
- Edit `src/`, `build/`, `docs/` only; `dist/` via `npm run build`.
- Skill descriptions: no `: ` or ` #` in unquoted values; agent descriptions single-line.
- Hook contexts < 10,000 chars; `src/instructions/AGENTS.md` untouched (no always-on change needed).
- `npm run verify` green.

**Acceptance criteria:**
- [ ] AC1: discuss SKILL.md defines high confidence (source + reversible + not escalate-class), the always-asked list, the `Assumed:` list, all-high → no round, and the digest listing every `A` item.
- [ ] AC2: brief-template.md and bug-template.md have an `**Assumed:**` section and an `**Evidence:**` scaffold under `## Build notes`.
- [ ] AC3: reviewer brief mode flags unsourced or escalate-class `A` items.
- [ ] AC4: build SKILL.md + verification.md require test-first for new behavior, filtered red runs failing on the assertion (stub on compile/missing-symbol failure), the `red:` Evidence line, never-revert, the written-after/slow `skipped · unverified` escapes, the vacuous vs already-exists pass rule, and the refactor exemption.
- [ ] AC5: review-checklist.md Testing item names the four vacuous-test kinds, diff-only, pre-existing mention-only.
- [ ] AC6: gate/`red:`/`ACn` Evidence lines carry `measured | inferred | unverified` (measured = after last code change); report-template has labelled AC proof and an **Unverified** section; handoff keeps `gap` → `blocked` and registers non-measured ACs as M findings → `ready, N need your call`.
- [ ] AC7: architecture.md §4, the discuss description, `trailhead/SKILL.md` waypoint table, and `README.md:17` reflect the changes; no line claims trail.mjs gates; descriptions still pass the frontmatter lint.
- [ ] AC8: versions both 0.17.0; `npm run verify` passes; dist regenerated.

**Edge cases:**
- A question that's high-confidence but whose answer changes scope → still asked.
- Every question escalate-class → normal rounds, `Assumed:` empty and omitted.
- Human overrides an `A` item at sign-off that opens new unknowns → another clarify round, then a new digest.
- Bug brief: T1 red test already required; red-first rule must not duplicate or contradict bug-template's red → green constraint.
- No test runner in repo: red-first doesn't apply; Evidence says `unverified` with reason.
- Pre-authorized trail with `A` items: no pause, but the digest still lists them.
- Platform parity: no CC/GHCP-only wording needed; avoid `only:` blocks unless a host differs.

**Context:**
- `src/skills/trailmix-discuss/SKILL.md` — §2 rounds w/ defaults; §4 challenge; checkpoint digest "key assumptions"; pre-auth rule.
- `src/skills/trailmix-build/SKILL.md:32-48` — Evidence format, bug T1 red, task-done after green.
- `src/skills/trailmix-build/refs/verification.md` — 4-point protocol, red-green for bugs.
- `src/skills/trailmix-build/refs/review-checklist.md` — Testing bullet to extend.
- `src/agents/trailmix-reviewer.agent.md:46-51` — brief mode, `G1 ·` gap format.
- `src/skills/trailmix-handoff/SKILL.md` — verdict floor rules; `refs/report-template.md` AC proof lines.
- `src/skills/trailmix-discuss/refs/brief-template.md:41-47`, `bug-template.md:30-43` — Build notes lack Evidence scaffold.
- `docs/architecture.md:115-140` — §4 waypoint table + rationale; :176 helper stays "pure data tool".
- "Evidence" also names GORP's counts+command field (`src/instructions/AGENTS.md:49`) — don't conflate; labels apply to the brief's Evidence block only.

<!-- Everything above is agreed at the discuss checkpoint. Build appends below; no re-approval. -->

## Build notes
**Files:**
- `src/skills/trailmix-discuss/SKILL.md` — modify — description, §2 confidence tiers, §4 A-audit, digest Assumed block
- `src/skills/trailmix-discuss/refs/brief-template.md`, `bug-template.md` — modify — Assumed, Evidence scaffold
- `src/agents/trailmix-reviewer.agent.md` — modify — brief mode audits A items
- `src/skills/trailmix-trailhead/SKILL.md`, `README.md` — modify — waypoint tables
- `src/skills/trailmix-build/SKILL.md`, `refs/verification.md`, `refs/review-checklist.md` — modify — red first, labels, vacuous tests
- `src/skills/trailmix-handoff/SKILL.md`, `refs/report-template.md` — modify — labels, Unverified, M-finding registration
- `docs/architecture.md` — modify — §4 rationale
- `package.json`, `src/meta/plugin.meta.json` — modify — 0.17.0; `dist/` regenerated

**Tasks:**
- T1: confidence-tiered discuss (discuss SKILL, templates Assumed, reviewer brief mode, trailhead + README tables) · AC1 AC2 AC3 AC7 · gate `npm run verify`
- T2: red first + vacuous-test review (build §2, verification.md, review-checklist.md, bug-template consistency) · AC4 AC5 · gate `npm run verify`
- T3: claim labels (build §1, verification.md, report-template, handoff verdict + registration, Evidence scaffold) · AC2 AC6 · gate `npm run verify`
- T4: architecture.md §4 + version bump + build · AC7 AC8 · gate `npm run verify`

Prose-only: no runtime tests to write, so red-first doesn't apply; the gate is the verify suite
(build, freshness, frontmatter lint, structure, hook caps).

**Evidence:**
- `npm run verify` minus the git freshness check (`verify-nofresh.sh` in scratchpad; freshness needs `dist/` committed) → OK, after each of T1–T4 · measured
- `npm run verify` full → FAIL only at freshness (`dist/` uncommitted), by design · measured
- Deviation: T1 stamped `task-done` before its gate result was read (a `tail` masked the exit); gate re-run green before T2.
- Deviation: prose-only trail, so no red runs; red-first n/a.
- Review round 1: 0 HIGH, 2 MEDIUM, 9 LOW.
- M1 · clear · build/refs/verification.md · `measured` freshness contradicted pre-code `red:` lines → fixed (freshness scoped to gate/AC; red measured before its code)
- M2 · judgment · discuss/SKILL.md §4 · challenge skippable while Assumed non-empty, removing a brief-named guard → fixed (never skip while Assumed has items; aligns with brief Decisions)
- L1–L9 · clear · architecture table row, "key assumptions" overlap, four-condition wording, comma splice, reviewer escalate list to checklist wording, reflow, no-runner red escape, red example backticks, nested parens → fixed
- Deviation: reviewer brief-mode keeps an inline escalate list (reviewer doesn't load build); worded per review-checklist (`deploy/runtime`) rather than pointing to Decision rights.
- `npm run verify` minus freshness → OK after round-1 fixes · measured
- L6 (re-review) · clear · rewrapped discuss/SKILL.md and architecture.md paragraphs touched this round to ≤100 cols → fixed; remaining long lines are pre-existing · verify minus freshness OK · measured
- Docs: `README.md` (discuss row: assumptions + override), `docs/architecture.md` §4 (table row, discuss + build rationale) — the design source of truth for both changes; no new doc files. Agent retro: none added (freshness-first verify gotcha raised in the report instead).
- AC1–AC8 → met (reviewer re-review checked each against the diff) · inferred; verify suite minus freshness · measured; full `npm run verify` needs `dist/` committed · unverified
- `node --test build/*.test.mjs` → 128/128 passed; rebuild leaves `dist/` byte-identical (freshness-equivalent) · measured

**Amendments:**
- 2026-11-28 · M2: human chose "allow skip" — the brief challenge stays skippable for small briefs even with Assumed items; the audit guards only when the challenge runs.
- Follow-up: discuss §4 skip line restored to its 0.16 wording; verify minus freshness OK, `node --test build/*.test.mjs` 128/128 · measured
