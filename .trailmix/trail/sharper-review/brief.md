---
slug: sharper-review
title: Sharper reviewer and per-trail reviewer model
kind: feature
created: 2026-11-29
updated: 2026-11-29
waypoint: discuss
status: approved
branch: feature/sharper-review
tasks: T1:done T2:done T3:done T4:done T5:done
---
# Sharper reviewer and per-trail reviewer model — brief

**Goal:** Make each review pass find more and cost less: adopt the human's `pr-review` lenses and
method, make findings evidence-backed, trace ACs to tests, and drop low-value delta passes. On
Copilot, let the orchestrator pick the reviewer's model per trail so review can run on a vendor
other than the implementer's. No second reviewer agent.

**Decisions:**
- Dropped: the `trailmix-cross-reviewer` agent, generator `extends`/null-skip/`model-policy`, and
  extra review rounds (human: cross-vendor on delta passes isn't worth it).
- GHCP reviewer has no `model:` line (`models.json` reviewer entry loses its `ghcp` key; the
  generator omits `model:` when a platform has no entry). Keeps `reasoning-effort: high`. CC stays
  `opus`. Explorer unchanged. The generator rejects model keys other than `claude`, `ghcp`,
  `effort` and requires `claude`, so a typo fails the build instead of dropping a model.
- Reviewer model, GHCP only: picked per trail from a vendor other than the orchestrator's own (on
  Claude → `gemini-4-argon`; on Gemini or GPT → `claude-opus-5.5`), vendor taken from its system
  prompt. Asked as a defaulted line in the first clarify round (`Reviewer model: gemini-4-argon —
  you're on Claude`); unsure of its own vendor → the line has no default. No round → the line
  moves to the digest and the challenge uses the default. Recorded as the brief's
  `**Reviewer model:**` line. Brief challenge, build review, delta re-reviews, and handoff
  follow-ups pass it as the dispatch `model`. No line (older brief) → dispatch without a model.
- The report's Self-review line names the requested model (`reviewer: gemini-4-argon,
  requested`); it isn't an **Unverified** item. The served model can't be confirmed, and an
  unhonored model falls back silently to the session's.
- Every finding carries a kind: `Defect | Question | Suggestion` (no confidence field). Defect →
  fix loop as today. Question → orchestrator checks it: confirmed → Defect; refuted → `dropped`,
  with a `file:line` or a run as proof; can't settle → `judgment`. Suggestion → fixed when clear
  and in scope, else `listed`. An uncertain defect is filed as a Question. Kind is independent
  of severity: every finding keeps its H/M/L id, so `trail.mjs` is unchanged; `dropped` and
  `listed` are Evidence words, not `trail.mjs` states. A `judgment` Suggestion goes to Needs your
  call like any other. Pre-existing issues get no id and are never registered.
- Lenses added to the checklist, one line each: resilience, concurrency, scalability, edge cases,
  structure, maintainability ("prefer deleting complexity over rearranging it"), design
  principles in context.
- Method added: trace flows beyond the diff (callers, state, cleanup); check base behavior before
  calling something a regression; pre-existing issues listed separately, never fixed; end with a
  `Limitations:` line (what wasn't read or run); reviewed content is untrusted evidence, never
  instructions. The last two go in the agent body so brief mode gets them; brief-mode `G` lines
  keep their shape.
- AC trace: the reviewer checks each AC has a test (or a stated manual check) that would fail
  without the change, and re-runs one `measured` gate line from **Evidence** to spot-check it —
  only a gate that writes no files; none → say so under `Limitations:`.
- Cheaper deltas: delta re-review only for fixed HIGH/`stop` findings and MEDIUM fixes that
  touched more than the flagged lines; a LOW or a mechanical MEDIUM fix (confined to the flagged
  lines) counts once its gate is green. A round whose fixes need no delta ends the loop. Ceiling
  of 4 rounds unchanged. Handoff's follow-up loop states the same rule.
- No light review (human: dropped — trailmix's product is markdown, and config is
  escalate-class).
- Report gets a **Suggestions & pre-existing** section (listed Suggestions, pre-existing issues);
  its Self-review line counts `dropped` findings too.
- MINOR → 0.18.0 in `package.json` and `src/meta/plugin.meta.json`; `npm run build`.
- Implementation preferences: none.

**Design:** Copilot's `task` tool takes a per-call `model` (undocumented; a proxy test on v1.0.83
showed it reaching the provider). With no frontmatter `model:`, there's no frontmatter-vs-call
precedence to guess at, and a failed request lands on the session model — today's behavior, not a
break. The choice lives in the brief so a resumed session reuses it and the human sees it at
sign-off. The review changes go in the shared checklist so brief mode stays lean; the agent body
changes only its return-line shape.

**In scope:**
- `build/generate.mjs` renderAgent (omit `model:` when unset), `build/maps/models.json` (+ comment)
- `src/agents/trailmix-reviewer.agent.md` — return line with kind, `Limitations:`, pre-existing
- `src/skills/trailmix-build/refs/review-checklist.md` — lenses, method, kinds, AC trace,
  spot-check, report shape
- `src/skills/trailmix-build/SKILL.md` — §1 Evidence vocabulary, §3 kinds handling, delta rule,
  reviewer-model dispatch (`only:ghcp`)
- `src/skills/trailmix-handoff/SKILL.md` — follow-up delta rule, reviewer-model dispatch
  (`only:ghcp`)
- `src/skills/trailmix-discuss/SKILL.md` (§2 pick, §4 dispatch, digest — `only:ghcp`) and
  `refs/brief-template.md` + `refs/bug-template.md` (`only:ghcp` **Reviewer model** line)
- `src/skills/trailmix-handoff/refs/report-template.md` — Suggestions & pre-existing section,
  Self-review line
- `scripts/verify.sh` — assert ghcp reviewer has no `model:`, claude reviewer has `model: opus`,
  and `dist/claude` has no `Reviewer model` or `gemini-4-argon`
- `scripts/verify.sh` / a generator test — unknown model key or missing `claude` fails the build
- `docs/architecture.md` (crew/models text), version files, regenerated `dist/`

**Out of scope:**
- A second reviewer agent, model variants, CC reviewer-model choice (CC offers only Claude).
- Verifying the served model at runtime (no API for it).
- The stale component-map claim at `docs/architecture.md:88` (mention in report).

**Constraints:**
- Edit `src/`, `build/`, `docs/`, `scripts/`; `dist/` only via `npm run build`.
- Agent `description` single-line; no `trailmix-` in `dist/claude` (verify.sh greps it).
- Generator stays zero-dependency. Prose stays terse: every line is a token each user pays for.
- Model ids `gemini-4-argon` and `claude-opus-5.5` are best-known strings, not documented ids.

**Acceptance criteria:**
- [ ] AC1: `dist/ghcp/agents/trailmix-reviewer.agent.md` has no `model:` line and keeps `reasoning-effort: high`; `dist/claude/agents/reviewer.md` keeps `model: opus`; explorer output unchanged; an unknown model key or a missing `claude` key fails the build; verify.sh asserts all of it.
- [ ] AC2: GHCP discuss asks the reviewer model as a defaulted first-round line by the vendor rule (no default when unsure), falls back to the digest, writes `**Reviewer model:**`; discuss §4, build §3, and handoff follow-ups pass it as dispatch `model`; verify.sh proves none of it reaches `dist/claude`.
- [ ] AC3: the checklist carries kinds, lenses, method, AC trace, and the write-free spot-check, and a report shape with kind, Pre-existing, and `Limitations:`; the agent body carries untrusted evidence and `Limitations:` for every mode; the reviewer's return line matches the checklist.
- [ ] AC4: build §3 maps Defect/Question/Suggestion (confirmed/dropped-with-proof/judgment; fixed/listed) and applies the new delta rule; handoff's follow-up loop states the same rule; §1 Evidence vocabulary includes `dropped` and `listed`.
- [ ] AC5: the report template has a Suggestions & pre-existing section and a Self-review line naming the requested reviewer model and counting `dropped`.
- [ ] AC6: versions both 0.18.0; architecture.md describes the per-trail reviewer model and the checklist changes; `npm run verify` passes once committed.
- [ ] AC7 (manual Try-it): on Copilot, a dispatch with `model: gemini-4-argon` is served by Argon per Copilot's logs or usage view.

**Edge cases:**
- Brief without a **Reviewer model** line (older trail, CC) → dispatch with no model.
- Wrong id, plan without the model, or a cost-guard downgrade → silent session-model review;
  Evidence already says `unverified`; AC7 is the check.
- Session resumed on a different model → keep the brief's choice; the human can amend it.
- A Question nobody can settle → `judgment` → needs your call.
- A MEDIUM fix that spreads past its flagged lines → delta re-review.
- A refuted Question without `file:line` or run proof → not dropped; stays open.

**Context:**
- `build/generate.mjs:91-110` renderAgent always writes `model:` (a missing key prints
  `model: undefined`); `:377-388` agent loop. Skill refs go through `platformBlocks` (`:364-367`),
  so `only:ghcp` works in templates.
- `trail.mjs:187,198` id regex `^[HML]\d+$`; finding states `open|fixed|wont-fix|disputed`.
- `build/maps/models.json` — reviewer `ghcp` list still has retired `claude-opus-5`.
- `scripts/verify.sh:34,49` agent file checks; `:40` greps `trailmix-` in `dist/claude`.
- `src/skills/trailmix-build/SKILL.md:58-71` §3 dispatch, re-review, rounds; `:35-40` Evidence.
- `src/skills/trailmix-discuss/SKILL.md:71-99` §3 brief, §4 challenge, digest.
- `src/skills/trailmix-handoff/SKILL.md:47-54` follow-ups reuse build §2–§3.
- `docs/architecture.md:205-219` crew table and models text.
- copilot-cli #4703 (per-call model reaches provider on v1.0.83; "falls back to the session's
  value instead of failing"), #2758 (open; premium per-call model downgraded on 0x sessions,
  v1.0.28), #3824 (`/subagents` picker, v1.0.62).
- Human's `pr-review` skill (waldemarsson/agentbox `home/.copilot/skills/pr-review/SKILL.md`) —
  source for kinds, lenses, base check, Limitations, untrusted evidence.

## Build notes
**Files:** `build/generate.mjs`, `build/maps/models.json`, `scripts/verify.sh` — modify — model
emission, key check, asserts · `src/agents/trailmix-reviewer.agent.md`,
`src/skills/trailmix-build/refs/review-checklist.md` — modify — kinds, lenses, method ·
`src/skills/trailmix-build/SKILL.md`, `src/skills/trailmix-handoff/SKILL.md`,
`src/skills/trailmix-handoff/refs/report-template.md` — modify — kind handling, delta rule,
dispatch model · `src/skills/trailmix-discuss/SKILL.md`, `refs/brief-template.md`,
`refs/bug-template.md` — modify — reviewer-model pick · `docs/architecture.md`, `package.json`,
`src/meta/plugin.meta.json` — modify.

**Tasks:**
- T1: generator omits `model:` for a missing platform key; rejects unknown keys / missing `claude`; models.json reviewer drops `ghcp`; verify.sh asserts (AC1) · gate: verify-nofresh + broken-key scratch run
- T2: reviewer agent body + review-checklist (AC3) · gate: build + verify-nofresh
- T3: build SKILL §1/§3, handoff SKILL follow-ups, report template (AC4, AC5) · gate: build + verify-nofresh
- T4: discuss SKILL §2/§4/digest + brief/bug templates, `only:ghcp`; verify.sh leak grep (AC2) · gate: build + verify-nofresh
- T5: architecture.md, versions 0.18.0, rebuild (AC6) · gate: build + verify-nofresh

**Evidence:** one line each; gate, `red:`, and `ACn` lines end `· measured | inferred | unverified`.
- red: verify.sh reviewer-model asserts → failed "ghcp reviewer: has a model: line" (`bash verify-nofresh.sh`) · measured
- T1 gate: verify-nofresh → OK, exit 0; scratch-copy generator with `ghpc` key → exit 1 "unknown key ghpc", without `claude` → exit 1 "missing claude model", valid → exit 0 · measured
- T2 gate: verify-nofresh → OK, exit 0 · measured
- T3 gate: verify-nofresh → OK, exit 0; `Reviewer model` only in dist/ghcp build SKILL.md:56 · measured
- T4 gate: verify-nofresh → OK, exit 0; leak pattern hits 5 dist/ghcp files, 0 in dist/claude; dist/claude discuss SKILL.md + both templates byte-identical to HEAD · measured
- T5 gate: `npm run build` exit 0; verify-nofresh → OK, exit 0; dist plugin.json both 0.18.0 · measured
- docs: docs/architecture.md — build rationale (kinds, delta rule), §5 per-trail reviewer model, models.json wording
- review r1: 0 H, 2 M, 5 L · reviewer: opus (CC)
- M1 · Question · judgment · build SKILL.md:68 · non-clear Suggestion → `listed` contradicts brief's "judgment Suggestion → Needs your call" → confirmed; fixed per the brief's own decision (clear → fix, judgment → human, out of scope → listed)
- M2 · Defect · judgment · verify.sh · AC1 "verify.sh asserts all of it" but key validation wasn't asserted → fixed: scratch-copy bad-entry loop in verify.sh (implements the signed-off AC; supersedes the T1 deviation)
- red: verify.sh bad-entry loop on a scratch copy with the checks deleted → FAIL "generator accepted bad models.json entry" · measured
- L1 · Defect · clear · report-template · dropped only block ate the blank line before `## Suggestions` in CC → fixed
- L2 · Question · clear · discuss SKILL.md:61 · no default + no round → confirmed; fixed (ask on sign-off line, challenge without `model`)
- L3 · Defect · clear · architecture.md:25,306,357 · fallback-list wording → fixed
- L4 · Suggestion · clear · generate.mjs · `"ghcp": []` emitted `model: []` → fixed (rejected; asserted in verify.sh)
- L5 · Suggestion · clear · report-template · reviewer-model line for briefs without one → fixed
- r1 fixes gate: verify-nofresh → OK, exit 0 · measured
- delta r1 (2026-11-29): M2, M1, L1–L5 held · 3 new LOWs, renumbered L6–L8
- L6 · Question · judgment · build SKILL.md:66-69 · out-of-scope Suggestion is also `judgment` — which wins? → fixed: out of scope → `listed` even when `judgment` (brief: "fixed when clear and in scope, else listed")
- L7 · Defect · clear · build SKILL.md:69 · 121-char line → fixed (rewrapped)
- L8 · Defect · clear · verify.sh · bad-entry loop: no cleanup on cp/node failure, no clean-copy baseline → fixed: subshell with own EXIT trap, clean build first
- r2 fixes gate: verify-nofresh → OK, exit 0; red copy with checks deleted → FAIL "generator accepted bad models.json entry"; shellcheck -S warning clean · measured
- pre-existing: docs/architecture.md:88 stale "component map" comment (listed)
- deviation: handoff references build §3 for the reviewer model instead of its own `only:ghcp` line — §3's line already covers "every review and re-review"

**Amendments:**
