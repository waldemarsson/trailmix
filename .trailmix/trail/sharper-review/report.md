---
slug: sharper-review
waypoint: handoff
status: approved
updated: 2026-11-29
findings: M3 M4 M5 M6 M7 M8
---
# Sharper reviewer and per-trail reviewer model — report

**Result:** Review findings now carry a kind (Defect, Question, Suggestion), the checklist adds the
`pr-review` lenses and method plus an AC→test trace and one spot-checked gate, and delta
re-reviews run only where a fix could have broken something. On Copilot the reviewer has no pinned
model: discuss picks one from the other vendor per trail and every dispatch passes it. **Verdict:**
ready, 6 need your call (all are AC proof labels; no open review finding).

## Needs your call
- M3 · AC2 inferred — reviewer-model pick, dispatch lines, and digest fallback are prose; the leak grep (0 hits in `dist/claude`) is measured, the behavior isn't. Accept, or try one GHCP discuss.
- M4 · AC3 inferred — checklist/agent content read by both review passes, not exercised by a real review.
- M5 · AC4 inferred — build §3 kind handling and delta rule, same.
- M6 · AC5 inferred — report template section, same.
- M7 · AC6 unverified — `npm run verify` fails its freshness gate until `dist/` is committed; every check after it passed (`verify-nofresh`). Run it after commit.
- M8 · AC7 unverified — needs Copilot: does a dispatch with `model: gemini-4-argon` get served by Argon? Try it step 3.

## Try it
1. `npm run build && npm run verify` (after committing `dist/`).
2. `rg -n '^model:|reasoning-effort' dist/ghcp/agents/trailmix-reviewer.agent.md dist/claude/agents/reviewer.md` → GHCP: effort only; CC: `model: opus`.
3. On Copilot (Claude session): start a trail; the first clarify round should offer `Reviewer model: gemini-4-argon`. At the brief challenge, confirm in Copilot's logs or usage view which model served the reviewer. If it's your session model, the id or plan is wrong.

## Acceptance criteria → proof
- AC1 → verify.sh asserts no `model:` in the GHCP reviewer, `reasoning-effort: high`, `model: opus` on CC, and that 3 bad `models.json` entries fail the build (red on a copy with the checks deleted); `verify-nofresh` → OK · measured
- AC2 → leak grep: 5 `dist/ghcp` files, 0 `dist/claude`; CC discuss + templates byte-identical to HEAD · measured (behavior: inferred, M3)
- AC3, AC4, AC5 → prose, checked by two review passes · inferred (M4–M6)
- AC6 → versions 0.18.0 in both files and generated manifests · measured; full `npm run verify` · unverified (M7)
- AC7 → manual · unverified (M8)

## Unverified
- AC2–AC5 · inferred — prose behavior; check by running one trail on each CLI.
- AC6 · unverified — freshness gate needs committed `dist/`; run `npm run verify` after commit.
- AC7 · unverified — needs Copilot; Try it step 3. The ids `gemini-4-argon` and `claude-opus-5.5` are best-known strings, and a miss falls back silently to the session model.

## Changes
- `build/generate.mjs` — omit `model:` when a platform has no entry; reject unknown keys, a missing `claude`, an empty `ghcp` list
- `build/maps/models.json` — reviewer loses its `ghcp` list (and the retired `claude-opus-5`); comment
- `scripts/verify.sh` — reviewer-model asserts, `dist/claude` leak grep, bad-`models.json` scratch check
- `src/agents/trailmix-reviewer.agent.md` — return line with kind; `Pre-existing:`; `Limitations:` and untrusted evidence in every mode
- `src/skills/trailmix-build/refs/review-checklist.md` — Method, AC trace + spot-check, edge-case/resilience/concurrency/maintainability lenses, report shape
- `src/skills/trailmix-build/SKILL.md` — Evidence vocabulary (`dropped`, `listed`), by-kind handling, narrower delta rule, GHCP reviewer-model dispatch
- `src/skills/trailmix-handoff/SKILL.md` — follow-up stamping follows build §3's rule
- `src/skills/trailmix-handoff/refs/report-template.md` — Self-review counts `dropped`, GHCP reviewer-model line, Suggestions & pre-existing section
- `src/skills/trailmix-discuss/SKILL.md`, `refs/brief-template.md`, `refs/bug-template.md` — GHCP reviewer-model pick, §4 dispatch, `**Reviewer model:**` line
- `package.json`, `src/meta/plugin.meta.json` — 0.18.0; `dist/` regenerated

## Deviations from the brief
- Handoff points at build §3 for the reviewer model instead of its own `only:ghcp` line; §3 already covers every review and re-review.
- L6: an out-of-scope Suggestion is `listed` even when tagged `judgment`, so the human doesn't get every out-of-scope idea (follows the brief's "fixed when clear and in scope, else listed").

## Self-review
10 findings over 2 rounds: 10 fixed (2 MEDIUM, 8 LOW), 0 dropped, none open; 1 delta re-review (M2's new verify code). Reviewer: `opus` on Claude Code.

## Suggestions & pre-existing
- `docs/architecture.md:88` — stale "component map (for later plugin pkg)" comment on `plugin.meta.json`. Not changed.
- `scripts/verify.sh:19` — SC2086 info on the unquoted `$GENERATED_PATHS` (intentional word split). Not changed.

## Docs
- `docs/architecture.md` — why findings have kinds and deltas are narrower; per-trail reviewer model and its silent-fallback limit; `models.json` "no entry" rule. Agent retro: none.
