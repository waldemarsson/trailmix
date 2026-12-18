---
slug: lean-workflow
waypoint: handoff
status: approved
updated: 2026-12-18
---
# Make trailmix work proportional to risk — report

**Result:** Both 0.19.0 plugins prioritize intent and correctness while scaling review and
documentation to risk. **Verdict:** ready for local field use.

## Try it
1. Load the local [Copilot or Claude plugin](../../../README.md#install) and start a new session.
2. Try a contained fix, then a change needing design decisions. Expect inline research, no
   routine model prompt, and a focused review on the trail.
3. On a migration, expect a brief challenge and a blocked verdict if required proof is missing.

## Acceptance criteria → proof
- AC1/2 → conditional docs, optional LOWs, scope and delta rules present in both outputs · measured
- AC3/4 → inline research, medium explorers, risk triggers, Copilot override and Claude Opus · measured
- AC5/6 → fast and required gates, conditional slow runs, limitations vs blockers and stable ids
  in both outputs · measured
- AC7 → 699 → 377 words per core; Security unchanged. Independent regeneration matches dist
  and both catalogs · measured

## Verification limitations
No live host runs or benchmark. Before commit, the clean-tree check stopped `npm run verify`;
independent regeneration and all remaining checks passed separately.

## Changes
- `src/skills/trailmix-{trailhead,discuss,build,handoff}/` — routing, prompts, refs and templates.
- `src/agents/trailmix-reviewer.agent.md`, `src/instructions/AGENTS.md` — review rules and core.
- `build/maps/models.json` — medium explorer effort. `build/generate.mjs` and `scripts/verify.sh`
  — align model comments and diagnostic; no change to generation or checks.
- `package.json`, `src/meta/plugin.meta.json` — 0.19.0. Regenerated `dist/{claude,ghcp}/`,
  `.claude-plugin/marketplace.json` and `.github/plugin/marketplace.json`.

## Self-review
4 findings: 3 fixed, 1 optional suggestion listed. Reviewer: `claude-opus-5.5`, requested.

## Informational
- L3 · `src/skills/trailmix-build/refs/verification.md:24` — optional repeat of the named CI
  check at PR creation. Already required at handoff.
- `scripts/verify.sh:19` — pre-existing ShellCheck SC2086 on the generated-path list.

## Docs
`README.md` and `docs/architecture.md` — explain the priority order and workflow defaults.

## Follow-up (2026-12-17)
The four goals now guide both plugins. Routine proposals can be approved with `defaults, go`;
`defaults` alone only answers questions. Acceptance alone grants no git or PR permission.
Reassess risk as scope changes, review affected docs with code, and summarize routine fixes.
Late feature tests with confirmed coverage are disclosed without a decision. Missing bug
reproduction or required proof still blocks.

Try changing one proposed default instead of approving it: expect a revised digest before build.
Both plugin outputs passed the amended static checks. The verification limitations above remain.

## Follow-up (2026-12-17) — priority order
Both plugins prioritize the right outcome and correctness over reducing human input or saving
time and tokens. Keep necessary clarification, review and verification.

## Follow-up (2026-12-18)
Sign-off starts with outcome and observable success. A one-line invoice calculation can trigger
a trail and brief challenge. Earlier edits for the request stay in scope. Review fixes by
behavior, uncertainty and regression risk.
In chat, try `accept` with a blocker: the report should remain draft until the blocker is
resolved or its specific risk explicitly accepted. Accepted risks retain their original evidence.
Direct helper and Herdr approvals are unchanged. The verification limitations above still apply.

## Follow-up (2026-12-18) — lean briefs
Feature and bug briefs start with the outcome and observable acceptance criteria. Decisions,
boundaries and context appear only when needed. Build notes follow approval. Reproduction
details stay in the bug brief. Existing trails need no migration.
