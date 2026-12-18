---
slug: outcome-driven-build
waypoint: handoff
status: approved
updated: 2026-12-18
---

# Give agents execution freedom while requiring direct proof

**Result:** Both 0.20.0 plugins specify the evidence and permissions agents need without
prescribing general tools or the order of independent work. **Verdict:** ready.

## Try it
1. Inspect `git diff -- src/instructions src/skills src/agents`.
2. In a fresh session using the local plugin, ask for a CLI bug fix in a disposable project.
   Look for a failing repro of the exact symptom, then a check of the CLI's observable result.
   If only a mock is available, the agent should disclose the gap.

## Acceptance criteria → proof
- AC1 → Both cores specify reproduction, a premise check after two failures and a stop after
  three. Build explicitly preserves earlier review escalation · measured
- AC2 → Both build skills retain dependency-ordered registration and green task gates while
  allowing independent ordering and requiring vertical slices for new behavior · measured
- AC3 → Verification, review and handoff distinguish direct proof from proxies and preserve
  blocker thresholds in both generated plugins · measured
- AC4 → Both outputs retain read-only coverage, per-action permissions and helper safeguards.
  No environment lookup or shell recipe for fallback. Security hooks cover all clients · measured
- AC5 → `npm run build` and `npm run verify` passed; verification used an isolated clone with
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
