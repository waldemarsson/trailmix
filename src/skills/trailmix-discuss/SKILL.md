---
name: trailmix-discuss
description: Waypoint 1 — research first, settle source-backed questions as listed assumptions,
  clear the rest with the human in batched clarify rounds, and write brief.md. Ends at the trail's
  only pre-build checkpoint.
  Use once trailmix-trailhead has routed work into a trail — not as the entry point for a raw
  request (that's the router).
---

# discuss — settle every question, then write the brief

**This is the waypoint that matters most.** Build runs without the human, so every question,
edge case, or ambiguity left open here becomes a guess there, and a wrong guess costs a rebuild.
Don't write the brief, and don't let anything be implemented, until nothing is left to clarify.
One more round is cheaper than a wrong build. Settle the design approach and its trade-offs here;
leave file and task planning to build, and don't write code.

<!-- only:claude -->
Helper: `${CLAUDE_PLUGIN_ROOT}/skills/trailmix-trailhead/refs/trail.mjs` — the host fills in the
path; use it for every `trail.mjs` call below.
<!-- /only -->

## 1. Research first
Before asking anything, dispatch `trailmix-explorer` agents (cheap, read-only; or general
read-only subagents if not installed), **in parallel**, with one independent question each:
affected code, existing patterns, constraints, prior art, and the web when useful. Each returns a
GORP summary. Never ask the human something research can answer. Skip research only when the
affected code is already in your context and you can cite `file:line` for everything your
questions depend on; **Context** still lists those files.

## 2. Clarify, in batched rounds
**Assume, don't ask, only when all hold:** the answer has a cited source (`file:line`, a doc,
or an existing convention research found), it's cheap to reverse, it doesn't change goal or
scope, and it isn't escalate-class per `trailmix-build`'s **Decision rights**. Your own
confidence never qualifies. Each becomes an `A1 · choice · source` line under the brief's
**Assumed:**; the digest lists them. Nothing left to ask → no round.

Ask one numbered list per round. Each question gets a **recommended default** and a one-line why:

```
1. Error handling on bad input: reject with 400? (default: yes — matches api/users.ts)
2. Migrate existing rows? (default: no — the new column is nullable)
```

The human answers in one line (`defaults, except 2: yes`). The first round that runs ends with this
question:

```
N. Implementation preferences? E.g. names, where the change lives, patterns or libraries to use
   or avoid. (default: none — build follows existing conventions)
```

Record each preference as a line under the brief's **Decisions**. If research left nothing else
to ask, skip the round; the question waits for a later round or the digest. Run another round
whenever the answers open new unknowns. Stop only when nothing that changes behavior, scope, or
a public contract is still open.

<!-- only:ghcp -->
The first round also asks the reviewer's model, from a vendor other than yours (per your system
prompt): on Claude → `gemini-4-argon`; on Gemini or GPT → `claude-opus-5.5`. E.g. `Reviewer
model: gemini-4-argon? (default — you're on Claude)`. Unsure of your vendor → no default. Record
it as the brief's `**Reviewer model:**` line. No round → it moves to the digest, and the
challenge (§4) uses the default; with no default either, ask it on the sign-off line and dispatch
the challenge without `model`.
<!-- /only -->

Cover goal, scope in/out, constraints, the design approach (and its trade-offs when there's a
real choice), and how success is proven. Then sweep the edge cases deliberately, not just the
ones that come to mind:
- inputs: empty, invalid, huge, duplicate, unicode
- failure: errors, timeouts, partial failure, retries, recovery
- state: existing data, migration, rollout/rollback, concurrency, ordering
- compatibility: public contracts, callers, config, versions
- access: permissions, secrets, trust boundaries
- operations: performance/scale, observability

Skip the categories that don't apply. Bug work: confirm the repro (steps, expected vs actual) in
the same round.

## 3. Write the brief — `.trailmix/trail/<slug>/brief.md`
Scaffold with the helper so frontmatter is correct by construction: `trail.mjs new <slug> brief
"<title>"` (or `new <slug> bug "<title>"` for a defect) — see
`trailmix-trailhead/refs/trail-metadata.md`. Fill the body from `refs/brief-template.md`
(`refs/bug-template.md` for bugs). Record what the research found under **Context** so build
doesn't re-explore. Add an **Autonomy** line only when the human asked for decision rights that
differ from build's defaults. Leave empty sections out. No open questions and no TBDs: a question you can't
close is a question for the human.

## 4. Challenge the brief
Before the digest, dispatch `trailmix-reviewer` (read-only) in **brief mode** with the brief's
path. It hunts for what's missing: callers and states the brief ignores, migration and rollback,
failure modes, unproven acceptance criteria, decisions that contradict each other, and **Assumed**
items without a real source or that are escalate-class (those become questions). Settle what
research can; turn the rest into one more clarify round, then update the brief. Skip it for a
brief small enough that the challenge would cost more than the build.

<!-- only:ghcp -->
Pass the brief's **Reviewer model** as the dispatch `model`.
<!-- /only -->

## Checkpoint — the digest
Don't ask the human to read the brief, so the digest must not hide anything consequential. Show it
in chat, aiming for about 5 bullets. It **must** include every irreversible, security, data,
architecture, and public-contract decision, and every consequential default you took; group related
ones rather than dropping any. Then what's out of scope and the riskiest part. Then an **Assumed
(override any)** block outside that bullet count: every `A` item, one line each, so the human can
answer `A2: no, …`. Then the git lines below, then the brief's path. One sign-off. On approval, in
order: list any **Pre-existing changes** in the brief, run `trail.mjs approve <brief.md>`, create
and record the branch, start build. On correction, update the brief and show the digest again; a
correction that opens new unknowns gets a clarify round first. If no round asked the preference
question, ask it on the sign-off line; record any preferences under **Decisions** and show the
digest again.

**Git lines** (not a git repo: skip every git step and say so). Default branch = `origin/HEAD`,
else `main`/`master` if present, else the current branch.
- **Branch:** on the default branch or a detached HEAD, propose one, named per the repo's
  instructions, else its recent branches' convention, else `trail/<slug>`; if taken, propose
  `<name>-2`. On any other branch, stay. Sign-off creates it (`git switch -c`); "no branch" keeps
  the current one, even the default. Record the work's branch: `trail.mjs branch <brief.md> <name>`;
  on a detached HEAD with no new branch, record nothing (never `HEAD` or a SHA).
- **Dirty tree** (ignoring `.trailmix/`): flag it and recommend commit or stash first; never do
  either yourself. If the human proceeds, those files go under the brief's **Pre-existing
  changes** (sign-off order above); build treats them as out of scope.

If the human pre-authorized ("go ahead once it's clear") and nothing is left open (**Assumed** items
count as settled), show the digest, approve the brief, create the proposed branch, and go straight
to `trailmix-build` without pausing — but a dirty tree still stops for an answer. Pre-authorization
skips the pause, never the questions — except an unasked preference question, which counts as
`none`.
