---
slug: handoff-evidence
waypoint: handoff
status: approved
updated: 2026-12-18
---

# Show observed changes and rollback risk at handoff

**Result:** Both 0.22.0 plugins ask reviewers to challenge findings, assess fixes together
and show comparable evidence and rollback risks at handoff. **Verdict:** ready.

## Risk & reversibility
- **Door:** two-way for future reports. Restoring the previous skills leaves reports already
  written intact. No data migration or helper change.
- **Blast radius:** readers of Claude Code and Copilot CLI reports. External scripts looking
  for the old proof heading may need to recognize both headings.
  Both reviewers also change how they assess findings; reverting won't undo fixes already made.

## Try it
1. Compare the [report template](../../../src/skills/trailmix-handoff/refs/report-template.md)
   with the [previous report](../outcome-driven-build/report.md).
2. In a fresh session with the local plugin, try a bug fix on a disposable fixture. Look for
   the same test failing and passing, plus the impact and limits of a rollback.

## Evidence
- AC1 → met · [Build notes](brief.md#build-notes) · measured
  - **Before:** the template linked checks to criteria without requesting comparable baselines.
  - **After:** both plugins specify pre-change observations, safe comparisons and fresh results
    after fixes. Four matching impact and baseline rules per host.
- AC2 → met · compared both delivered report templates with `git show d53355f:<template>` · measured
  - **Before:** `Acceptance criteria → proof` listed a passing test and two unknown outcomes.
  - **After:** `Evidence` pairs the failing and passing observations and retains all three
    outcomes and labels.
- AC3 → met · [Build notes](brief.md#build-notes) · measured
  - **Before:** neither template assessed rollback separately from accepted risks.
  - **After:** both cover the door, blast radius, prerequisites and residual effects.
    The handoff skill calls for reassessment after fixes.
- AC4 → met · `npm run build`, `npm run verify` (isolated snapshot) and `git diff --check`
  exited 0. All eight version fields agree. Helper and hooks unchanged · measured
- AC5 → met · [Build notes](brief.md#build-notes) · measured
  - **Before:** the reviewer checked the baseline; handoff sourced the PR body from the report.
  - **After:** both plugins challenge suspected defects and test quality, check combined fixes
    per id and reassess evidence against the full PR diff.

## Verification limitations
Live agent behavior on either host was not evaluated. Step 2 exercises it manually.

## Changes
- `src/agents/trailmix-reviewer.agent.md` — root causes, proposed remedies and combined fixes.
- `src/skills/trailmix-{discuss,build,handoff}/` — instructions, verification, review and template.
- `package.json`, `src/meta/plugin.meta.json`, generated `dist/{claude,ghcp}/` and `.github/plugin/marketplace.json`.

## Self-review
Two medium findings fixed and confirmed on re-review. No open decisions.

## Docs
`README.md` and `docs/architecture.md` explain the review, evidence and rollback assessment.

## Follow-up (2026-12-18)
Included AC5 in 0.22.0. Independent review found no new issues. No changes to finding ids,
approval rules or checkpoints. To try it, give the reviewer two symptoms of one fault and
a suspected failure ruled out by a caller. Expect one shared correction and no false defect.

## Follow-up (2026-12-18) — Review convergence
- AC6 → met · [Build notes](brief.md#build-notes) · measured. Both plugins now tell build
  when to stop patching and reconsider the whole solution. Lean-code supplies structural
  alternatives, handoff limits them to requested work and the reviewer checks combined
  complexity. Previously both grouped causes without that stop condition.
- **Review:** scope clarifications held on re-review. L3 suggested naming finding ids;
  kept “requested changes” to cover requests without ids too.
- **Risk & reversibility:** the same rollback applies. Reconsideration grants no extra
  authority. Safety, review gates and escalation rules are unchanged. Live behavior remains
  unverified.
- **Try it:** suggest two conflicting guards for the same invalid state. Look for one
  in-scope fix that prevents the state, preserves required checks and addresses both findings.
