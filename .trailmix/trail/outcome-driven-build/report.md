---
slug: outcome-driven-build
waypoint: handoff
status: approved
updated: 2026-12-18
---

# Give agents execution freedom while requiring direct proof

**Result:** Both 0.21.0 plugins specify the evidence and permissions agents need without
prescribing general tools or the order of independent work. **Verdict:** ready.

## Try it
1. Read the execution rules in [the core](../../../src/instructions/AGENTS.md),
   [Build](../../../src/skills/trailmix-build/SKILL.md) and the
   [verification protocol](../../../src/skills/trailmix-build/refs/verification.md).
2. In a fresh session using the local plugin, ask for a CLI bug fix in a disposable project.
   Look for a failing repro of the exact symptom, then a check of the CLI's observable result.
   If only a mock is available, the agent should disclose the gap.

## Acceptance criteria → proof
- AC1 → met · Both cores specify reproduction, a premise check after two failures and a stop after
  three. Build explicitly preserves earlier review escalation · measured
- AC2 → met · Both build skills retain dependency-ordered registration and green task gates while
  allowing independent ordering and requiring vertical slices for new behavior · measured
- AC3 → met · Verification, review and handoff distinguish direct proof from proxies and preserve
  blocker thresholds in both generated plugins · measured
- AC4 → met · Both outputs retain read-only coverage, per-action permissions and helper safeguards.
  No environment lookup or shell recipe for fallback. Security hooks cover all clients · measured
- AC5 → met · `npm run build` and `npm run verify` passed; verification used an isolated clone with
  the generated tree as its comparison baseline. All 8 version fields agree · measured

## Verification limitations
These checks cover the delivered instructions and packaging, not model compliance. Live
evaluation on either host was deferred.

## Changes
- `src/instructions/AGENTS.md`, `src/agents/`, `src/skills/trailmix-{trailhead,discuss,build,handoff}/`
- `package.json`, `src/meta/plugin.meta.json`, generated `dist/{claude,ghcp}/` and `.github/plugin/marketplace.json`

## Self-review
Three medium findings fixed and confirmed on re-review. Clarified the fallback and earlier
escalation; no outstanding decisions.

## Docs
`README.md` and `docs/architecture.md` describe debugging, ordering, verification and permissions.

## Follow-up (2026-12-18)
PR #19: `unknown` distinguishes inconclusive evidence from a known failure. Required and
high-risk proof still blocks when missing. New issues get unused ids; recurring issues reopen
their own. Failed fixes retain their count and shared premise across resume. Try it now links
directly to tracked files. No helper or frontmatter changes.

Both generated workflows checked at 0.21.0. `npm run build`, `npm run verify` (isolated
snapshot) and `git diff --check` passed. The helper counted one pending issue after adding
M2 beside a closed M1, then two after reopening M1. All three Try it links resolve.
