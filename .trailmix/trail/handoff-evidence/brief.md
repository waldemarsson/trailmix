---
slug: handoff-evidence
title: Show observed changes and rollback risk at handoff
kind: feature
created: 2026-12-18
updated: 2026-12-18
waypoint: discuss
status: approved
branch: feature/NO-JIRA_handoff-evidence
tasks: T1:done T2:done
---

## Outcome
Help a reviewer see what changed, what proves it and what a rollback would leave behind,
whether or not the change goes through a PR.

## Acceptance criteria
- AC1: Discuss flags material side effects and prerequisites. Build records useful, available
  baselines before edits and compares like conditions using safe, authorized checks. Preserve
  the original observation across resume; refresh affected results after edits. Never revert
  or stash to manufacture a baseline.
- AC2: `## Evidence` replaces the report's proof heading. Each AC keeps its outcome and
  evidence label. Require measured red/green bug results. Prefer comparable performance
  measurements and safe visual comparisons where available. Missing optional comparisons are
  limitations, not evidence or blockers.
- AC3: `## Risk & reversibility` explains one-way vs two-way effects or uncertainty, who or
  what could be affected, and relevant prerequisites. Scale to risk; account for data and
  downstream effects, not just reverting code. Explain recovery and residual effects for
  consequential changes. Refresh after fixes; risk analysis never grants approval.
- AC4: Both plugin builds and documentation agree. Existing proof thresholds, explicit risk
  acceptance, helper, frontmatter and checkpoints remain unchanged.

## Decisions
- Follow repository conventions.
- **Reviewer model:** claude-opus-5.5

**Amendments:**
- 2026-12-18 · Include the review improvements in 0.22.0 (AC5): challenge defects and test
  evidence, distinguish impact from certainty and newly exposed faults from unchanged ones,
  fix shared causes without losing ids, and check the combined result. Reassess report
  evidence against the full PR diff. Keep the existing agents, formats and checkpoints.
- 2026-12-18 · AC6: Make review convergence explicit in 0.22.0. Consider valid findings
  together, reconsider harmful patches and assess the whole result. Preserve required
  behavior, safety, scope, escalation rules and review rounds.

## Boundaries
No PR automation, extra artifact types, mandatory screenshots or new tools. Report only safe
evidence. Do not regenerate historical reports. Bump both version sources to 0.22.0.

## Context
- `src/skills/trailmix-discuss/SKILL.md:54-77` — edge cases and boundaries.
- `src/skills/trailmix-build/refs/verification.md:5-15` — direct proof and AC outcomes.
- `src/skills/trailmix-handoff/SKILL.md:21-55`, `refs/report-template.md:19-26` — verdicts and evidence.
- `AGENTS.md:58-82` — version policy for changes to waypoint behavior.

## Build notes
**Tasks:**
- T1 · AC1–3 · `src/skills/` · inspect the evidence and rollback flow; `git diff --check`.
- T2 · AC4 · manifests, generated plugins and docs · `npm run build` and `npm run verify`.

**Evidence:**
- Before: `git grep -n 'Acceptance criteria → proof' HEAD -- src/skills dist/claude/skills dist/ghcp/skills`
  → source and both report templates used the old heading. Neither shipped template had
  a rollback assessment · measured
- AC1 → met · `rg -c 'impact: downstream users|before changing behavior|not before writing the test|Record both measured results' dist/{claude,ghcp}/skills -g '*.md'`
  → 4 matches per host: impact sweep, pre-change baseline and mandatory bug results · measured
- AC2 → met · compared both templates to `git show HEAD:<template>` at d53355f. Both now
  pair observed results under Evidence and retain AC outcomes and labels · measured
- AC3 → met · `rg -c 'Refresh affected evidence|^## Risk & reversibility$|\*\*(Door|Blast radius|Prerequisites):' dist/{claude,ghcp}/skills -g '*.md'`
  → 5 matches per host: risk section, three fields and follow-up reassessment · measured
- AC4 → met · `npm run build`, `git diff --check`, `npm run verify` (isolated snapshot of
  generated output) → exit 0. All 8 version fields agree. No helper or hook changes · measured
- Two-way: restoring the previous skills changes future reports only. Existing Markdown
  remains on disk. External readers keyed to the old heading may need updating.
- Live model compliance · unverified; scope is delivered instructions and templates.
- Review: M1 clarified pre-change versus pre-test and required bug comparisons; M2 added
  reproducible counts. Retained measured red evidence and listed optional comparison gaps.
- AC5 → met · `git --no-pager grep -c -E 'Try to disprove|behavior-preserving refactor|independently of confidence|or worsens|Group symptoms|combined fixes|verify each id|full PR diff' -- dist/claude dist/ghcp`
  → 8 matches per host, 0 at d53355f. Inspected both delivered review loops and handoffs;
  independent follow-up review found no issues · measured
- Follow-up: `npm run build`, `git diff --check` and `npm run verify` (isolated Git tree
  of current outputs) → exit 0. AC1–3 checks still match 4 baseline and 5 risk lines per
  host. All 8 version fields remain 0.22.0 · measured
- AC6 baseline at 438ebe6: both builds grouped causes and checked combined fixes, but
  neither told the fixer when to stop patching or how to simplify ownership and state · measured
- AC6 → met · inline Node assertions against the delivered instructions: 6/6 failed before,
  6/6 passed after `npm run build` (reconsideration, structural options, handoff/reviewer
  per host). Compared build from **Re-review**, handoff from finding registration and
  lean-code from **Never trim** with 438ebe6: 6/6 unchanged. `git diff --check` passed · measured
- M3 limited subtraction to the current change. M4 clarified that reconsideration stays
  within the requested work, not a license to redesign unrelated code. L1 updated the
  architecture table; L2 distinguished proposed patches from required outcomes.
  All four held on delta review. Both sets of six checks passed on the final wording.
