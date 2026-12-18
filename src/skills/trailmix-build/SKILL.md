---
name: trailmix-build
description: Waypoint 2 — autonomously turn an approved brief into verified, independently
  reviewed code — plan tasks, implement TDD-style, fix defects, update affected docs. No human
  checkpoint inside; stops only for real blockers. Use once the discuss checkpoint is signed off,
  not as an entry point for a raw request.
---

# build — brief in, verified change out

Implement, update affected docs and fix findings yourself. Use a fresh context for review.
Pause only for blockers; the next human checkpoint is `trailmix-handoff`.

<!-- only:claude -->
Helper: `${CLAUDE_PLUGIN_ROOT}/skills/trailmix-trailhead/refs/trail.mjs` — the host fills in the
path; use it for every `trail.mjs` call below.
<!-- /only -->
<!-- only:ghcp -->
**After a compaction:** re-read `<this skill's base dir>/../../AGENTS.md` before continuing —
Copilot CLI doesn't re-inject the always-on core (Security included) after compaction.
<!-- /only -->

**On entry:** the brief is approved (discuss did it at sign-off; see
`trailmix-trailhead/refs/trail-metadata.md`). Resuming? `trail.mjs status` names the step; tasks
marked `:done` are done — don't redo them or re-read their diffs.

## 1. Plan (internal, no checkpoint)
Keep `## Build notes` in the approved brief just detailed enough to resume. Map each AC to
testable tasks (T1, T2…) with behavior, relevant paths and gate command. One task may suffice.
Register ids once in dependency order for resume: `trail.mjs tasks <brief.md> T1 T2 …`.
For bugs, T1 starts with the failing repro and stays open until the regression test passes.
Reuse **Context**; fill gaps inline. Delegate independent research
to `trailmix-explorer` only to save time or context.

Keep **Evidence** current for resume: commands and counts, red runs, AC outcomes and proof
(`refs/verification.md`), material deviations, mixed files and limitations. Reserve all used
finding ids here, even when only counting routine fixes by round. Keep details for pending
work, `stop`s, consequential fixes and anything awaiting re-review; cite proof for dropped
findings. Don't log routine choices.

**Pre-existing changes:** preserve earlier edits during implementation and docs. A listed
pre-existing file you also change is mixed: record it in **Evidence**; it's wholly in scope.
Other listed pre-existing files stay outside review and the trail's commit scope.

## 2. Implement
Capture useful baselines before changing behavior (`refs/verification.md`). Reuse existing **Evidence**.
Respect dependencies; choose the order of independent work. Cover every listed behavior
with tests. Build new behavior in vertical slices: one observable result, a failing assertion, then the
smallest change that passes. Use the result to guide the next slice (`refs/verification.md`).
Run each task's focused gate; only after it is green, stamp
`trail.mjs task-done <brief.md> <Tid>`.
- Keep changes surgical; don't touch unrelated code. Comments explain *why*, not what code or
  config already says.
- Improve the how freely; never silently change a contract or brief decision — stop and ask.
- After each failed fix, update **Evidence** for that problem: failure count, any shared
  assumption and its test status or result. On resume, restore these before retrying. Apply
  the core's limits: test any shared premise before a third fix; stop after three failures. Review
  fixes escalate after two (§3). Clear only that problem's retry state when resolved.
- For recurring mistakes, prefer an in-scope test, type constraint or lint check over another
  instruction when it can enforce the same rule.

### Affected docs
Before review, search relevant docs for changed names, commands and old behavior. Correct stale
guidance. Document public behavior, configuration, migrations, lasting decisions and workarounds
only where needed. Nothing affected? Skip. Consult `refs/weight-heuristics.md` only if unsure
what matters, `refs/doc-conventions.md` only if unsure how to document it.

Change only docs in this step. Verify examples. Omit unknown rationale rather than inventing it
or leaving placeholders; flag missing required information. Add a line to existing agent instructions
only for a gotcha the next agent would otherwise rediscover by failing.

## 3. Self-review and fix
Run final checks per `refs/verification.md`. Reuse fresh results; don't repeat an unchanged
gate on the same revision.

Check the actual change against the brief's risks. Record affected callers, downstream effects,
prerequisites and what rollback would leave behind in **Evidence**. Reassess after fixes.
Apply **Stop and ask** before any irreversible step.

Dispatch `trailmix-reviewer` (read-only) with the brief and the path to `refs/review-checklist.md`;
exclude pre-existing changes except mixed files. Include affected docs. For routine changes
focus on the changed behavior and proof. For risks in `trailmix-discuss` §4, including those
found during build, name the risks and request deeper checks. Flag late tests for scrutiny.
On every review, pass all reserved finding ids from the brief and report, including closed
ids and proof gaps. Reuse an id only for the same issue.
<!-- only:ghcp -->
Pass the brief's **Reviewer model** as the dispatch `model`, on every review and re-review; no
such line → omit `model`.
<!-- /only -->
- **Informational:** LOWs and pre-existing issues don't enter the fix loop or **Needs your call**.
- **HIGH / MEDIUM:** a Defect goes to the fix loop. Check a Question against the code: confirmed → a
  Defect; refuted → `dropped`, citing the `file:line` or run that refutes it (no proof → it
  stays open); can't settle → `judgment`. A Suggestion outside the brief's scope is `listed` for
  the report, even when tagged `judgment`; inside it, `clear` → fix it, `judgment` → the human.
- **Review convergence:** before patching, consider valid findings together. Identify shared
  causes and conflicting proposals. A reviewer's proposed patch isn't binding. Auto-fix the
  causes of clear, in-scope HIGHs and MEDIUMs confirmed against the code.
  If fixes create new problems or disproportionate complexity, stop patching. Rethink the
  approach using `trailmix-lean-code`. Decision rights and escalation rules still apply.
  After fixes, assess the whole result: **Knowing all valid findings, would we still choose
  this implementation if starting from scratch?** Choose the simplest correct in-scope fix,
  verify each id, update affected docs and refresh verification. Dispute only with a
  technical reason.
- **Re-review:** HIGH and `stop` fixes always require delta review. So do MEDIUM fixes that
  change behavior or contracts, risk regressions or leave doubt about the fix or proof.
  A mechanical, low-risk MEDIUM needs only green gates. Ignore line count. Batch required
  checks into one reviewer dispatch per round with fixed ids, open ids and affected paths.
  Don't count those fixes until the gates pass and the reviewer confirms them.
- **Rounds:** another one while the last round's fixes need a re-review; hard ceiling 4.
  Escalate any outstanding re-review at the ceiling, a fix that fails twice, fixes that conflict,
  or one that needs a scope change.
- **To the human** (report → needs your call): unresolved judgment calls, scope changes, anything that
  contradicts a brief decision, disputes, and escalations. A `judgment` `stop` finding is a
  stop-and-ask.

Then go straight to `trailmix-handoff`.

## Decision rights
Default contract. The brief's **Autonomy** line, when present, overrides it.
- **Decide alone**, preferring the option that's easiest to reverse: internal structure, naming,
  helpers, and refactors inside scope; test design, fixtures, error messages; using existing
  dependencies and patterns; following an existing convention where the brief is silent.
- **Escalate:** public API, CLI, or file-format changes, or anything that breaks callers; new or
  upgraded dependencies; schema or data migrations, or deleting or rewriting data; auth,
  permissions, secrets, trust boundaries; deploy, config, or runtime changes outside the repo.

## Stop and ask: the only pause
Stop after three failed fixes for the same problem or if you can't reproduce a reported bug.
Otherwise stop only when continuing requires guessing on something that matters: an escalate-class
decision the brief doesn't settle, a `judgment` finding marked `stop`, a requirement that's
ambiguous in a way that changes behavior, a brief decision the code proves wrong, a destructive
or irreversible step, or missing access. Ask one crisp question with a recommended answer. Record
the resolution as a dated line under the brief's `**Amendments:**`. If the approach no longer
holds, `trail.mjs reopen <brief.md>` (back to draft, task progress cleared) and return to
`trailmix-discuss`: revise the brief in place, drop its stale `## Build notes`, and show a new
digest.

Outside these blockers, decide yourself. Record only material deviations.
<!-- only:ghcp -->

Autopilot fits build: it runs without prompts. Finishing build means handoff — write the report
before signalling completion, and still stop for blockers.
<!-- /only -->
