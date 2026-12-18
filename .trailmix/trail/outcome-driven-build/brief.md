---
slug: outcome-driven-build
title: Give agents execution freedom while requiring direct proof
kind: feature
created: 2026-12-18
updated: 2026-12-18
waypoint: discuss
status: approved
branch: feature/NO-JIRA_lean-workflow
tasks: T1:done T2:done
---

## Outcome
Let agents choose execution methods while preserving human authority and requiring evidence
of the behavior the consumer observes.

## Acceptance criteria
- AC1: Inside and outside trails, reproduce the exact bug symptom with a focused, repeatable
  failing test. Test a shared premise after two failed fixes before another attempt. Stop and
  ask after three; keep earlier escalation rules. No speculative fix without a repro; bug T1
  stays open until regression green.
- AC2: Build plans only what resume needs, respects dependencies and works one observable
  behavior at a time, red to minimal green. Register dependency-ordered task ids once; preserve
  AC/gate mappings, evidence, pending reviews and red-first exceptions.
- AC3: Verify at the consumer interface, not by proxy. Identify missing direct proof and
  distinguish blocking gaps from limitations in review and handoff. Keep required and high-risk
  proof, freshness, late-test rules, CI deferrals and risk acceptance unchanged.
- AC4: Prefer enforceable checks for recurring mistakes. Remove generic tool prescriptions,
  environment probes and shell-specific fallback recipes. Preserve helper semantics, read-only
  review coverage and separate authorization and availability for each git/PR action. Only
  unavailable helpers permit frontmatter-only fallback, never rejected operations.
- AC5: Both generated plugins and docs agree. Bump both version sources to 0.20.0.

## Decisions
- Follow repository conventions.
- **Reviewer model:** claude-opus-5.5

Keep implementation choices local to the agent. No new workflows, evaluation suite, dependencies,
artifact schema, helper operations, or changes to security policy, review thresholds or approvals.
Check generated instructions and run repository verification against a clean snapshot without
committing or staging the working tree; don't claim live model behavior.

## Context
- `src/instructions/AGENTS.md:13-46`, `src/skills/trailmix-build/SKILL.md:23-93` — routing, gates and escalation.
- `src/skills/trailmix-build/refs/verification.md:1-51`, `src/skills/trailmix-handoff/SKILL.md:22-81` — evidence and permissions.
- `src/skills/trailmix-trailhead/refs/trail-metadata.md:67-168` — helper and fallback.
- `AGENTS.md:58-82` — version policy for changes to the always-on core.

## Build notes
**Tasks:**
- T1 · AC1–4 · `src/{instructions,skills,agents}` · inspect instructions and `git diff --check`.
- T2 · AC5 · versions, generated plugins and docs · `npm run build`, inspect both outputs, `npm run verify`.

**Evidence:**
- T1 · `git diff --check -- src` → exit 0 · measured
- AC1–4 → met in source: core execution, build plan and proof, reviewer coverage, helper
  fallback and independent git permissions inspected. No runtime code or new tests · measured
- T2 · `npm run build` → exit 0; `npm run verify` → exit 0 in an isolated local clone with
  its baseline tree set to the generated snapshot before regeneration · measured
- AC5 → met · inspected 2/2 generated instruction sets, confirmed 8/8 version fields at
  0.20.0 (Claude catalogs carry no version), `git diff --check` → exit 0 · measured
- README explains the new behavior; architecture records ordering, proof and fallback rules.
- Live agent compliance on either host · unverified (evaluation suite deferred).
- Review: M1 explicit stop after three or missing repro, M2 off-trail clarification, M3 POST
  permissions for every client → fixed, 3/3 held on delta review. Clarified earlier review
  escalation and fallback errors/hand edits. Proof here covers shipped text, not model behavior.
- PR #19 follow-up · AC1–4 → met · inspected both generated workflows for retry state,
  unknown outcomes and id handling. Helper fixture: `M1:wont-fix M2` → 1 pending, reopening
  M1 → 2 pending. All 3 Try it links resolve to tracked files · measured
- AC5 → met · 0.21.0 · `npm run build`, `git diff --check` and `npm run verify` (isolated
  snapshot) → exit 0. M4 updated follow-up proof; M5 explicit reopening for recurrence · measured

**Amendments:** 2026-12-18 · PR #19 follow-up: distinguish unknown outcomes from gaps,
reserve finding ids across reviews, retain unresolved retry state and make Try it work
on a clean checkout. Bump to 0.21.0 for the changed waypoint contract.
