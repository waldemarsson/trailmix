---
name: trailmix-handoff
description: Waypoint 3 — hand the finished build to the human with report.md (what changed, AC
  proof, how to try it, deviations, what needs their call), then run their follow-up fixes until
  they accept. Use when trailmix-build finishes, or to resume a trail awaiting review.
---

# handoff — the human reviews the result

This is the human's main checkpoint: they judge the actual change, not documents about it.

<!-- only:claude -->
Helper: `${CLAUDE_PLUGIN_ROOT}/skills/trailmix-trailhead/refs/trail.mjs` — the host fills in the
path; use it for every `trail.mjs` call below.
<!-- /only -->
<!-- only:ghcp -->
**After a compaction:** re-read `<this skill's base dir>/../../AGENTS.md` before continuing —
Copilot CLI doesn't re-inject the always-on core (Security included) after compaction.
<!-- /only -->

## Write the report — `.trailmix/trail/<slug>/report.md`
Scaffold with `trail.mjs new <slug> report` (see `trailmix-trailhead/refs/trail-metadata.md`) and
fill the body from `refs/report-template.md` and the current changes. Summarize the brief's
`## Build notes` → **Evidence**; don't copy the work log. Leave empty sections out.

- **Evidence:** keep each AC's outcome and evidence label. Pair comparable before/after
  observations with the check or safe link. Name missing baselines; never present expected
  behavior as observed. State only `measured` claims as fact (`trailmix-build/refs/verification.md`).
- **Risk & reversibility:** use the actual change, not just the plan. Give the door, blast
  radius and relevant prerequisites per the template. One line suffices for routine changes.
  This assessment neither accepts risk nor authorizes action.
- **Needs your call:** unresolved decisions, disputes, escalations and blockers. Missing a required check,
  explicitly required proof or direct evidence for high-risk behavior (including critical
  business rules) blocks. So does missing bug reproduction, late-test proof or required
  re-review. Give every blocker an id and state its impact. Register with
  `trail.mjs findings <report.md> H1 M2 …`; assign free M ids for proof gaps.
- **Verification limitations:** missing optional comparisons, `unknown` outcomes without a
  blocker, other `inferred` or `unverified` claims, permitted CI deferrals and missed reds
  for passing feature tests the reviewer confirms would fail without the change.
  Say what's missing, why and how to check it. No id or decision required.
- **Informational:** count auto-fixes; list optional LOWs, out-of-scope suggestions and
  pre-existing issues without registering them.

Preserve pending ids on resume. Before registration, check incoming ids against each other
and all ids in the brief and report, including closed ones. Remap new issues that collide
to free ids of the same severity throughout their evidence and report entries. They start
open. Keep the same id for the same issue; if a closed issue recurs, reopen it explicitly
with `trail.mjs finding <report.md> <id> open`. Registration alone preserves its old state.

## Surface it in chat
Don't make the human open the report to learn what to look at. Show:
1. One line: the result and verdict (`ready` / `ready, 2 need your call` / `blocked: …`).
   **Blocked** overrides all counts: missing essential proof above, failed gate, AC at `gap`,
   missing required access, or a pending `stop` or non-`judgment` HIGH. An `unknown` outcome
   alone doesn't block; missing required or high-risk proof still does. Otherwise count pending ids
   (`open` or `disputed`) for **Needs your call**; none → `ready`.
2. **Needs your call**: each as `id · file:line — what it is, and the options`.
3. Flag consequential rollback risks or prerequisites. Summarize **Verification limitations**:
   gaps, scoped runs and deferred CI checks.
4. **Try it**: the commands or steps.
5. Anything in **Deviations** and the report's path. Detailed evidence stays in the report.

When ready for acceptance in git, offer an explicit alternative to accepting only:
`accept and commit, push, open draft PR`. Name the branch, warn on the default branch, and
flag `mixed` files (their earlier edits would be included). Offer only available actions;
check each separately, including remote and authentication where needed.
Plain acceptance authorizes none of them. Don't repeat the offer after acceptance.

## Follow-up loop
The human reviews the diff and replies with findings to fix (`H1, M2`), new change requests, or
acceptance.
- **Fixes and changes:** implement only the requested changes yourself per build §2–§3, including
  affected docs. Apply review convergence within that scope. Honor explicit requirements.
  Stamp each registered finding: `trail.mjs finding <report.md> <id> fixed` once its gates and
  any delta review required by build §3 pass, `wont-fix` when declined (for blockers, see
  acceptance below), `disputed` only alongside sending it back as **needs your call** with a
  technical reason. Register new findings by the same rules above; existing ids keep their
  state. Refresh affected evidence and risk assessments after fixes; reassess blockers and
  limitations. Update the brief's **Evidence**, append a dated `## Follow-up (YYYY-MM-DD)`
  block to the report, and show the delta in chat the same way.
- **A change beyond the brief that serves the same outcome:** add a dated line under the brief's
  `**Amendments:**` and run it through this loop. An independent goal gets a new trail.
- **Acceptance:** recheck the current verdict, including on resume. If blocked, plain `accept`
  is not enough. Show all outstanding blocker ids and consequences together. Keep the report
  draft and pause git/PR actions until each blocker is fixed or the human explicitly accepts
  its risk by id (e.g. `accept with risk M1: rollback untested`). Never waive mandatory rules.
  Record each acknowledgment by id and date under **Accepted risks** and mark it `wont-fix`,
  never `fixed`. Preserve failed checks, gaps and evidence labels. Reopen changed risks with
  `trail.mjs finding <report.md> <id> open`; require fresh acknowledgment.
- **Close:** on acceptance with no unacknowledged blockers, record `accepted with risk`
  and the relevant ids instead of `ready` if risks remain. Run `trail.mjs approve <report.md>`.
  Each git or PR action needs an explicit request and all required permissions; none implies
  another. Follow repo rules and report unavailable prerequisites. Commit only the report's
  **Changes** and **Docs**, never a recorded pre-existing file the report doesn't flag as mixed,
  and `.trailmix/trail/<slug>/` only if the repo doesn't gitignore it. Base the commit message
  on **Result**. For a PR, use the report as evidence, not text to paste. Reassess proof and
  risks against the full PR diff; disclose stale or missing evidence and accepted risks.
  The human's own commit/PR rules (signing, templates, attribution) win.
