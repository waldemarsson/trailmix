---
name: trailmix-discuss
description: Waypoint 1 — research first, settle source-backed questions as listed assumptions,
  clear the rest with the human in batched clarify rounds, and write brief.md. Ends at the trail's
  only pre-build checkpoint.
  Use once trailmix-trailhead has routed work into a trail — not as the entry point for a raw
  request (that's the router).
---

# discuss — settle the decisions that affect the result

Settle intent, scope, consequential trade-offs and proof before build. Leave reversible internal
choices, file and task planning to build. Don't write code here.

<!-- only:claude -->
Helper: `${CLAUDE_PLUGIN_ROOT}/skills/trailmix-trailhead/refs/trail.mjs` — the host fills in the
path; use it for every `trail.mjs` call below.
<!-- /only -->

## 1. Research first
Research inline first. Reuse what you can cite; check affected code, patterns and constraints
before asking the human. Delegate independent questions to `trailmix-explorer` only when the
reads would crowd the main context or parallel work would save time. Keep a single trace inline.
Record sources under **Context**. Never ask what research can answer.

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

The human can answer `defaults, except 2: yes`. Ask about implementation preferences only for
a consequential choice the repo doesn't settle. Record preferences under **Decisions**. Repeat
only if answers open new questions affecting behavior, scope, or a public contract.

For routine work (no §4 trigger) with a clean tree, lead the last round with the proposed
digest below, including git lines. Offer `defaults, go` to approve that exact proposal.
`defaults` alone only answers the questions. Changes to the outcome, success criteria,
answers, risk, assumptions or git state require a fresh sign-off. Never skip required permissions.

<!-- only:ghcp -->
Use the host's reviewer default without asking. Record `**Reviewer model:**` only if the human
specifies one; honor an existing override on resume.
<!-- /only -->

Cover goal, scope in/out, constraints, the design approach (and its trade-offs when there's a
real choice), and how success is proven. Then sweep the edge cases deliberately, not just the
ones that come to mind:
- inputs: empty, invalid, huge, duplicate, unicode
- failure: errors, timeouts, partial failure, retries, recovery
- state: existing data, migration, rollout/rollback, concurrency, ordering
- impact: downstream users, deployment prerequisites, data or external effects a rollback won't undo
- compatibility: public contracts, callers, config, versions
- access: permissions, secrets, trust boundaries
- operations: performance/scale, observability

Skip the categories that don't apply. Bug work: confirm the repro (steps, expected vs actual) in
the same round.

## 3. Write the brief — `.trailmix/trail/<slug>/brief.md`
Scaffold with the helper so frontmatter is correct by construction: `trail.mjs new <slug> brief
"<title>"` (or `new <slug> bug "<title>"` for a defect) — see
`trailmix-trailhead/refs/trail-metadata.md`. Fill the body from `refs/brief-template.md`
(`refs/bug-template.md` for bugs). Write for someone resuming without this chat:
- Lead with **Outcome** and **Acceptance criteria**. Together they define what's in scope.
  State one observable result per AC, including relevant edge cases. Use as many as needed,
  not a fixed count. For bugs, include the exact repro and expected vs actual.
- Record each fact once. **Decisions** holds agreed choices and sourced assumptions;
  **Boundaries** holds exclusions, constraints and risks; **Context** points to relevant evidence.
- Omit empty sections and unused overrides. No open questions, placeholders or task plans.
  Build appends `## Build notes` only after approval.

## 4. Challenge the brief
For public contracts, migrations, security, cross-module design, significant implementation
risk or serious consequences if wrong, dispatch `trailmix-reviewer` in **brief mode**
before the digest. Send the brief path and the failure to guard against, even for a
one-line fix. Otherwise skip the dispatch. Always check assumptions against §2.
Resolve gaps from sources or another clarify round and update the brief before sign-off.

<!-- only:ghcp -->
Pass the brief's **Reviewer model** as `model` if present; otherwise omit `model`.
<!-- /only -->

## Checkpoint — the digest
Lead every digest with **Outcome** (what changes for whom) and **Success** (what they'll
observe when each acceptance criterion is met). For bugs, show expected vs actual. Group
related criteria without losing a condition. Don't substitute task lists or test counts.

Keep the rest short. Include every irreversible, security, data, architecture and public-contract
decision, consequential defaults, exclusions and the biggest risk. Under **Assumed (override
any)** list each `A` item on one line so the human can reply `A2: no, …`. Add the git lines
below and brief path. Don't repeat a proposal explicitly approved under §2 if the completed
brief matches it.

On approval, list any **Pre-existing changes** in the brief, run `trail.mjs approve <brief.md>`, create
and record the branch, start build. On correction, update the brief and show the digest again; a
correction that opens new unknowns gets a clarify round first.

**Git lines** (not a git repo: skip every git step and say so). Default branch = `origin/HEAD`,
else `main`/`master` if present, else the current branch.
- **Branch:** on the default branch or a detached HEAD, propose one, named per the repo's
  instructions, else its recent branches' convention, else `trail/<slug>`; if taken, propose
  `<name>-2`. On any other branch, stay. Sign-off creates the proposed branch; "no branch" keeps
  the current one, even the default. Record the work's branch: `trail.mjs branch <brief.md> <name>`;
  on a detached HEAD with no new branch, record nothing (never `HEAD` or a SHA).
- **Dirty tree** (ignoring `.trailmix/`): flag it and recommend commit or stash first; never do
  either yourself. If the human proceeds, record prior edits under **Pre-existing changes**.
  Edits already made for this request before rerouting stay in scope; mark overlaps mixed.

If the human pre-authorized ("go ahead once it's clear") and nothing is left open (**Assumed** items
count as settled), show the digest, approve the brief, create the proposed branch, and go straight
to `trailmix-build` without pausing — but a dirty tree still stops for an answer. Pre-authorization
skips the pause, never the questions.
