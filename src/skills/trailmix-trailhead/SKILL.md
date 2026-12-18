---
name: trailmix-trailhead
description: Entry point for a request to build, add, change, fix, or ship something. Routes
  the work through trailmix's Discuss→Build→Handoff workflow, sizes it, and names the feature.
  Use at the start of a coding task, before diving into code. SKIP for read-only work and for
  clear, localized, low-risk changes — most small work needs no trail.
---

# trailhead — route the work

You're about to build, change, fix, or ship something. First decide whether it needs a trail at
all. (Resuming work from an earlier session, or want an overview? See **Resume a trail** and
**Trail status** below.)

<!-- only:claude -->
Helper: `${CLAUDE_PLUGIN_ROOT}/skills/trailmix-trailhead/refs/trail.mjs` — the host fills in the
path; use it for every `trail.mjs` call below.
<!-- /only -->

## 1. Size it — default to no trail
Judge the impact of a plausible mistake, not just the size of the change.

- **No trail**: clear, localized work with none of the risks below. For example a small fix
  with a clear cause, a rename, a config or dependency bump, docs, tests only, or a contained
  refactor. No slug, no artifacts. Test changed behavior and run relevant checks. Start bugs
  with a failing test. If you uncover a trail trigger, preserve edits and
  reroute before proceeding. Distinguish your edits from the human's in the brief.
- **Trail**: open questions or edge cases to settle, a design choice, several modules, public
  contracts, schema/data migrations, security-sensitive code or serious consequences if wrong
  (e.g. mispriced invoices, missed deadlines or duplicate payments). The brief scales to the work. A
  defect in existing behavior is a **bug** brief: build writes a failing test that reproduces it
  **before** any fix.
- **Unsure?** Ask in one line with a recommendation (`Trail or just do it? I'd just do it — one
  file, clear fix.`). Don't guess.

## 2. Name the trail
Trail only. Pick a short kebab-case slug; its artifacts live in `.trailmix/trail/<slug>/`. First
trail in a repo: add `.trailmix/` to `.gitignore` unless the human wants trails committed
(shared across machines/teammates).

## 3. Walk the waypoints
Pull each waypoint skill when you reach it — don't preload them all.

| Waypoint | Skill | Human | Output |
|---|---|---|---|
| Discuss | `trailmix-discuss` | answers clarify rounds, signs off on the digest and its assumptions | `brief.md` |
| Build | `trailmix-build` | nothing, unless the agent hits a blocker | code, tests, docs |
| Handoff | `trailmix-handoff` | reviews the result, picks follow-ups, accepts | `report.md` |

## Resume a trail
A trail survives a fresh session. If a `.trailmix/trail/<slug>/` already exists for this work — or
the human says "resume `<slug>`" — pick it up instead of starting over:
1. Load `refs/trail-metadata.md`; run `trail.mjs status .trailmix/trail/<slug>` to get the
   **derived** resume point (state + next waypoint) from frontmatter only — no bodies, and no
   hand-derivation. (Use `trail.mjs read …/<slug>/*.md` for the raw fields; awk fallback if the
   helper can't run.)
2. The reported `next` is where to land: `discuss` or `discuss (awaiting sign-off)` means discuss
   (write or finish the brief, then the digest); `build (…)` means continue building at the
   named step; `handoff (awaiting review…)` means the follow-up loop; `—` (done or dropped) means
   nothing to do.
3. Summarize state in one short block: title, what's approved, pending findings if any, what's next.
   If the brief's `branch:` (from `read`) differs from the current git branch, warn there.
4. Load the skill of only the waypoint you're resuming into, and the artifact bodies it needs,
   then continue from that step.

## Trail status
To survey trails, run `trail.mjs status` (per `refs/trail-metadata.md`) — it reads frontmatter
only and prints one derived line per open trail (`slug · state · next waypoint`); done and dropped
ones collapse to a count line (`--all` lists them). A named trail always shows. Don't load
artifact bodies.

To abandon a trail: `trail.mjs drop .trailmix/trail/<slug>/brief.md`. It marks the brief
`dropped` and deletes nothing; undo with `approve` or `reopen`.

## Clear after sign-off
The signed-off brief is a good point to **clear or restart the session**: it *is* the distilled
context, and resume lands exactly there. Recommend it after a long discuss; never require it.
