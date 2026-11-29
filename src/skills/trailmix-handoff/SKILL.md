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
fill the body from `refs/report-template.md` and fresh `git diff` facts. Summarize the brief's
`## Build notes` → **Evidence**; don't copy it — per-finding and per-gate detail stays there.
Leave empty sections out. Register only the findings that need the human's call:
`trail.mjs findings <report.md> H1 M2 …`. Auto-fixed findings are counted in the body, not
registered. Also register, as the next free M ids, each AC labelled `inferred` or `unverified`
(`M4 · AC2 unverified — <why>`) and each `red: skipped — written after code`, so `status`
counts them. State only `measured` claims as fact (labels: `trailmix-build/refs/verification.md`);
the rest go under **Unverified**.

## Surface it in chat
Don't make the human open the report to learn what to look at. Show:
1. One line: the result and verdict (`ready` / `ready, 2 need your call` / `blocked: …`).
   Pending findings (`open` or `disputed`) set the floor: any `stop`, or a HIGH that isn't
   `judgment`, → `blocked`; any other → `ready, N need your call`.
   Anything that stopped the build (failing gate, an AC at `gap`, missing access) is
   `blocked` too.
2. **Needs your call**: each as `id · file:line — what it is, and the options`.
3. **Try it**: the commands or steps.
4. Anything in **Deviations**.
5. The report's path. Changes, AC proof, and docs stay in the report.

## Follow-up loop
The human reviews the diff and replies with findings to fix (`H1, M2`), new change requests, or
acceptance.
- **Fixes and changes:** apply exactly those yourself per build §2–§3 (craft, scope,
  verification, re-review). Stamp each finding: `trail.mjs finding <report.md> <id> fixed` once
  it counts per build §3 (its delta re-review held; for a LOW or a MEDIUM fixed within its
  flagged lines, the brief's gate commands pass), `wont-fix`
  when declined, `disputed` only alongside sending it back as **needs your call** with a
  technical reason. Register any new finding (from re-review or the human) with
  `trail.mjs findings <report.md> <id>`; existing ids keep their state. Update the brief's
  **Evidence**, append a dated `## Follow-up (YYYY-MM-DD)` block to the report, and show the
  delta in chat the same way.
- **A change beyond the brief that serves the same outcome:** add a dated line under the brief's
  `**Amendments:**` and run it through this loop. An independent goal gets a new trail.
- **Acceptance:** `trail.mjs approve <report.md>`. The trail is done. In a git repo, ask one
  line: "Commit, push, and open a draft PR? (default: no)" — warn first if on the default branch
  (`origin/HEAD`, else `main`/`master`), and name any `mixed` files: committing them includes the
  human's earlier edits. On yes, commit only the trail's files: the report's
  **Changes** and **Docs**, never a recorded pre-existing file the report doesn't flag as mixed,
  and `.trailmix/trail/<slug>/` only if the repo doesn't gitignore it. Message from the report's
  **Result**, PR body from the report; the human's own commit/PR rules (signing, templates,
  attribution) win. No remote, no `gh`, or `gh` unauthenticated → offer the commit only.
