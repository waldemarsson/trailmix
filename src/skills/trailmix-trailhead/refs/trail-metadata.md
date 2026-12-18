# Trail metadata — frontmatter, status, resume/status extraction

Frontmatter schema, status lifecycle, and the helper that reads and writes it.

## Frontmatter schema

A trail has at most two artifacts. **Anchor**: `brief.md`, holding trail identity. It's written
at discuss, then build appends its notes and progress to it:

```yaml
---
slug: feature-slug          # trail identity (matches the dir name)
title: Human-readable title
kind: feature               # feature | bug
created: YYYY-MM-DD
updated: YYYY-MM-DD
waypoint: discuss
status: draft               # draft | approved | dropped
tasks: T1:done T2 T3        # optional — build progress, one token per task
branch: feature/x           # optional — git branch, recorded at sign-off
---
```

**Report**: `report.md`, written at handoff:

```yaml
---
slug: feature-slug
waypoint: handoff
status: draft               # draft | approved
updated: YYYY-MM-DD
findings: H1:fixed M1 L1:wont-fix  # optional — findings left for the human; bare id = open
---
```

Only `status`, `tasks`, `findings`, and `branch` are non-derivable. They record whether a
checkpoint passed, which task gates went green, where each finding left for the human stands,
and which branch holds the work. Counts and verdicts live in the body; never duplicate them into
frontmatter.

## Status lifecycle

`draft` until its checkpoint passes; `approved` at the digest sign-off (brief) or acceptance
(report); `dropped` (brief only) when the human abandons the trail — nothing is deleted, it wins
over any report, and `approve` (keeps `tasks`) or `reopen` undoes it. After `reopen`, discuss
revises the same `brief.md` in place, dropping the stale build notes.

## Deriving current position

Order: `discuss (brief.md)` → `build (no artifact; brief tasks)` → `handoff (report.md)`. Bug
briefs follow the same order; build starts with the red test.

- Brief `dropped`: `dropped`, next `—`, whatever else exists.
- No brief: `empty`, next discuss. Brief `draft` (new or reopened): `discuss (awaiting
  sign-off)`.
- Brief `approved`, no report: build. With `tasks`, resume lands on the first open task, e.g.
  `build (1/3 done, next T2)`. Don't redo or re-read the diff of a `:done` task. All gates green:
  `build (tasks done, next self-review)`: finish affected docs and final checks, then review
  and hand off. Reuse recorded work that still matches the diff.
- Report `draft`: `handoff (awaiting review)`, plus the pending count (`open` or `disputed`),
  e.g. `handoff (awaiting review, 2 pending)`. Resume lands in the follow-up loop.
- Report `approved`: `done`.

`trail.mjs status` does exactly this derivation for you (see below) — prefer it over deriving by
hand; the rules here are the spec it implements.

## The helper — `refs/trail.mjs`

Use this zero-dependency Node helper for every frontmatter operation when available:
you name an *intent* (`approve`, `new … brief`) and it owns the vocabulary. It enforces no
workflow rules — even `status` only reports. You decide when to act.

Command surface: `new` · `approve`/`reopen`/`drop` · `delete` · `branch` · `tasks`/`task-done` ·
`findings`/`finding` · `read` · `check` · `status`.

**Resolve the helper once.** Substitute its actual path for `"$TRAIL"` in the examples.
<!-- only:claude -->
Use the `Helper:` path supplied by Claude Code when available.
<!-- /only -->
To resolve from the loaded skill's base directory, use `refs/trail.mjs` from trailmix-trailhead
or `../trailmix-trailhead/refs/trail.mjs` from a sibling waypoint.

**Scaffold** a new artifact — writes a correct frontmatter block (slug, today's dates, `kind`,
initial `status: draft`, the right `waypoint`) so none of that is hand-typed, then you fill the
body from the phase's template ref. `<template>` is `brief | bug | report` (`brief` and `bug` both
write `brief.md`); an unknown one or a non-kebab slug fails loudly, and it refuses to clobber an
existing artifact:
```sh
node "$TRAIL" new <slug> brief "Human-readable title"
```

**Read** frontmatter only (never bodies) — for resume (one trail) or status (all trails):
```sh
node "$TRAIL" read .trailmix/trail/<slug>/*.md    # one trail; use trail/*/*.md for all
```
It prints `path: key: value` per line, skips paths that don't exist (an unexpanded `*` glob is
harmless), and prints `no trails yet` when nothing readable was passed.

**Transition** a status with a named op; each bumps `updated` to today:

| Op | Effect | Use when |
|---|---|---|
| `approve <file>` | `status: approved` | the human signs off on the digest (brief) · accepts the result (report) |
| `reopen <brief>` | `status: draft`, `tasks` removed | build proved the brief wrong; back to discuss |
| `drop <brief>` | `status: dropped` | the human abandons the trail |

`delete <slug>` removes `.trailmix/trail/<slug>/` outright. It's the human's action (the Herdr
panel); agents never run it — `drop` abandons a trail.

```sh
node "$TRAIL" approve .trailmix/trail/<slug>/brief.md
```
**Record the branch** at sign-off (re-run if it changes; `reopen` keeps it):
```sh
node "$TRAIL" branch .trailmix/trail/<slug>/brief.md <branch-name>
```
**Track build progress** in the brief's `tasks`: register the ids once build has planned them
(re-registering is refused, so progress survives), then flip each as its gate goes green:
```sh
node "$TRAIL" tasks .trailmix/trail/<slug>/brief.md T1 T2 T3
node "$TRAIL" task-done .trailmix/trail/<slug>/brief.md T1
```

**Track the follow-up loop** in the report's `findings`: register the ids left for the human,
and new ones as they come up (existing ids keep their state), then set an id's state —
`open | fixed | wont-fix | disputed` (`open` reopens a fix that didn't hold). A `disputed`
finding stays pending until the human decides; use `wont-fix` once they accept the dispute:
```sh
node "$TRAIL" findings .trailmix/trail/<slug>/report.md H1 M2
node "$TRAIL" finding  .trailmix/trail/<slug>/report.md H1 fixed
```

**Survey** trails — `status` derives one line per trail (`slug · state · next waypoint`) from
frontmatter, the derivation in "Deriving current position" done for you. No args = all trails
except done and dropped, which collapse into one count line; `--all` lists them; a named dir
always shows:
```sh
node "$TRAIL" status .trailmix/trail/<slug>       # omit the path for all open trails
```
`--json` prints every trail as `{"trails":[{slug,title,state,next}]}` for tools; agents use text.

**Lint** — `check` validates every artifact against the schema and exits non-zero on a problem;
run it after a hand-edit fallback. No args = all trails:
```sh
node "$TRAIL" check
```

**Fallback only if the path can't be resolved or Node is unavailable.** Report helper errors
or rejections; never bypass them. For status, read frontmatter only and derive as above;
no artifacts means no trails. For writes, edit by hand per the schema and operation rules,
including `updated`.
Never overwrite an artifact or reset progress outside `reopen`. Run `check` when available.

Load an artifact *body* only for the waypoint you're actually resuming into. If frontmatter
looks stale or contradicts a body you did read (e.g. counts), trust the body and re-derive.
