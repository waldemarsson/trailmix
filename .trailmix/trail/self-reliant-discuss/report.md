---
slug: self-reliant-discuss
waypoint: handoff
status: approved
updated: 2026-11-28
findings: M2:fixed
---
# Confidence-tiered discuss, red-first test pruning, claim labels — report

**Result:** Discuss now settles source-backed, reversible, non-escalate questions as listed
`A` assumptions instead of asking them; build writes tests first and proves each fails on its
assertion; reports label every claim `measured | inferred | unverified`. Prose-only, 0.17.0.
**Verdict:** ready, 1 needs your call.

## Needs your call
- M2 · `src/skills/trailmix-discuss/SKILL.md:86` — build tightened the brief challenge on its own: it can no longer be skipped while **Assumed** has items (the brief named that audit as a guard). Options: keep (default), or allow skipping small briefs and accept unaudited assumptions.

## Try it
1. `git --no-pager diff -- src docs README.md` — read the prose.
2. Start a trail on a small, well-sourced change; check the digest shows an **Assumed (override any)** block and that override `A1: no, …` re-shows it.
3. In that build, watch for `red:` lines in **Evidence** and labels on gate/AC lines.

## Acceptance criteria → proof
- AC1–AC7 → reviewer read the diff against each, round 1 + delta re-review · inferred
- AC8 → both version files 0.17.0; `npm run verify` minus the git freshness step → OK; `node --test build/*.test.mjs` → 128/128; rebuild leaves `dist/` byte-identical · measured

## Unverified
- AC1–AC7 · inferred — prose criteria; proof is review, not a run. Behavioral proof is the next real trail (Try it 2–3).
- Full `npm run verify` · unverified — its freshness step needs `dist/` committed; the equivalent checks above passed.

## Changes
- `src/skills/trailmix-discuss/SKILL.md` — description; §2 assume-when rule; §4 challenge audits Assumed, never skipped while non-empty; digest Assumed block; pre-auth wording
- `src/skills/trailmix-discuss/refs/brief-template.md`, `bug-template.md` — **Assumed:** section; **Evidence:** scaffold with labels; bug red must fail on its assertion
- `src/agents/trailmix-reviewer.agent.md` — brief mode audits Assumed items
- `src/skills/trailmix-build/SKILL.md` — test first for new behavior; `red:` + label in Evidence
- `src/skills/trailmix-build/refs/verification.md` — Red first and Claim labels sections
- `src/skills/trailmix-build/refs/review-checklist.md` — vacuous-test findings
- `src/skills/trailmix-handoff/SKILL.md`, `refs/report-template.md` — register non-measured ACs and test-after reds as M findings; **Unverified** section; `gap` → blocked
- `src/skills/trailmix-trailhead/SKILL.md` — waypoint table
- `package.json`, `src/meta/plugin.meta.json` — 0.17.0; `dist/` + root marketplace stubs regenerated

## Deviations from the brief
- Reviewer brief mode keeps an inline escalate list (it doesn't load build), worded like review-checklist (`deploy/runtime`) rather than pointing at Decision rights.
- M2 settled by build toward the brief's Design (above).
- T1 was stamped done before its gate output was read (a pipe masked the exit); re-run green before T2.
- This trail ran on installed 0.16.0, so it dogfoods only parts of the new rules.

## Self-review
11 findings (0 HIGH, 2 MEDIUM, 9 LOW): 11 fixed in 2 rounds; 1 (M2) needs your call.

## Docs
- `README.md` — discuss row: assumptions and override.
- `docs/architecture.md` — §4 table row and discuss/build rationale; records why gates stay out of `trail.mjs`.
- Not added: `scripts/verify.sh` runs freshness first and exits, so mid-work verify skips every other check; running it last would fix that (out of scope).

## Follow-up (2026-11-28)
- M2 → your call "allow skip": `discuss/SKILL.md` §4 skip line restored to the original wording; the brief challenge may be skipped for small briefs even with Assumed items. Verify minus freshness OK, 128/128 tests · measured.
