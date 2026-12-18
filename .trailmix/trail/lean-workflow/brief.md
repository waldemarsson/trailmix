---
slug: lean-workflow
title: Make trailmix work proportional to risk
kind: feature
created: 2026-12-17
updated: 2026-12-17
waypoint: discuss
status: approved
branch: feature/NO-JIRA_lean-workflow
tasks: T1:done T2:done
---
# Make trailmix work proportional to risk

**Goal:** Spend less time on routine work without losing independent checks on consequential
changes. Ship all seven recommendations for real-world use; no benchmarks.

**Decisions:** Follow existing conventions. Keep both checkpoints, both agents, all seven skills,
the no-trail default, resume state, and both CLI targets. Bump to 0.19.0. No schema, Herdr,
dependency, or generator behavior changes.

**Reviewer model:** claude-opus-5.5

**Design / acceptance criteria:** Put decisions in the existing waypoints, not a new mode or flag.
Verify the instructions and templates in both generated plugins; live model behavior is for field use.

- [ ] AC1: Search for changed names/commands and check lasting impact before loading refs. Read relevant
  docs; no automatic README crawl. Keep optional guidance and allow no edits.
- [ ] AC2: Keep independent build review. Focus on behavior, evidence and applicable risks;
  no required praise or cosmetic churn. LOWs alone don't block, trigger fixes or force a decision.
  List LOWs only; scope violations and unmet requirements aren't LOW. Keep stop and delta rules.
- [ ] AC3: Research inline by default. Delegate independent, context-heavy or time-saving work;
  explorer effort medium on both hosts.
- [ ] AC4: Challenge briefs for public contracts, migrations, security, cross-module design or
  significant risk. Drop standing preference questions. Copilot uses a fresh context, not
  necessarily another vendor; users can name a model in the request or brief. Claude keeps Opus.
- [ ] AC5: Keep red-first, fresh fast suites, build/lint and repo-required checks. Scope slow
  tests only with confirmed full CI coverage and known impact; run full for cross-cutting or
  uncertain changes. Disclose deferrals without claiming a full pass.
- [ ] AC6: Distinguish limitations from decisions and blockers. Keep unmeasured claims visible,
  block essential missing proof, preserve pending findings on resume; no new ids for routine
  limitations (including allowed CI deferrals). Required checks, explicitly required proof and
  unproven high-risk behavior block and get ids. Late tests follow the amendment below.
- [ ] AC7: Trim the shipped core to about 300–400 words; retain routing, safety carve-outs,
  checkpoints, style and verbatim Security; remove detailed CLI preferences. Check both outputs.

**Context:** `src/skills/trailmix-build/SKILL.md:58–87` and refs drive fixes and docs;
`src/agents/trailmix-reviewer.agent.md:20–39` defines verdicts. Discuss `SKILL.md:24–29,59–65,90–99`
and its templates drive research and review. Handoff `SKILL.md:23–40` registers proof gaps.
`build/maps/models.json:3–4` sets effort; `src/instructions/AGENTS.md` supplies both hooks.
`scripts/verify.sh:17–21` requires clean generated paths; if `npm run verify` stops there, compare
fresh generation independently and run remaining checks without committing. Keep README and
architecture aligned.

## Build notes
**Files:** `src/skills/` and `src/agents/` for waypoint and review rules; `build/maps/models.json`
for effort; `src/instructions/AGENTS.md` for the core. Align model comments, README and architecture;
update both version sources and regenerate plugins and catalogs.

**Tasks:**
- T1: AC3/4/7 — routing, model and core defaults → `npm run build`, inspect both plugins and hooks.
- T2: AC1/2/5/6 — review, docs, verification and handoff rules → `npm run build`, inspect contracts,
  `npm run verify` with the freshness fallback above.

**Evidence:**
- T1 `npm run build` → exit 0; final core sizes in follow-up below · measured
- AC3/4 → met in generated routing and templates; both explorers medium, only Copilot accepts
  reviewer overrides · measured
- AC7 → met; compared Security to HEAD, both cores match · measured
- T2 `npm run build` → exit 0; `npm run verify` → exit 1 at the uncommitted-output check.
  Isolated `node build/generate.mjs` with `diff -qr` → identical dist and both catalogs;
  `sed -e '10cSCRIPT_DIR=.' -e '16,21d' scripts/verify.sh | bash -s` → exit 0, including both
  test suites, trail lint, hooks and plugin checks. `git diff --check` → exit 0 · measured
- AC1/2/5/6 → met in initial generated instructions and templates; `node --input-type=module`
  assertions before amendment → 29/29 static checks per host. Live behavior not exercised · measured
- `shellcheck scripts/verify.sh` → SC2086:19, also present at HEAD · measured
- Docs: README and architecture describe routing, risk, optional overrides, review and proof.
- M1 · Defect · clear · build/SKILL.md:85–92 · keep docs-only and no-invented-rationale rules
  on the default path → fixed within flagged block; repeated generation comparison and gates.
- L1 · Suggestion · judgment · doc-conventions.md:9 · keep gotcha rule visible → fixed with M1.
- L2 · Suggestion · clear · handoff/SKILL.md:30–35 · clarify pending ids and red exceptions → fixed.
- L3 · Suggestion · judgment · verification.md:24–26 · repeat deferred CI check at PR creation
  → listed; already required at handoff, PR step outside this change.

**Amendments:**
- 2026-12-17: Give the right outcome, correctness, minimal human input and minimal time/token
  cost equal weight. Apply and document them: combine explicit routine approvals, reassess risk,
  focus independent review, include affected docs and trim bookkeeping. AC6: late feature tests
  with confirmed proof are limitations, not decisions. Missing bug repro or required proof blocks.
- 2026-12-17: Supersede equal weighting. Prioritize intent, correctness, minimal human input,
  then time and tokens. Retain the simplifications without compromising quality.
- 2026-12-18: Lead every sign-off with outcome and observable success. Route by consequences
  even for small changes. Re-review fixes by behavioral risk, not line count. In chat require
  explicit acknowledgment of each remaining blocker and distinguish accepted risk from proof.
  Leave direct helper and Herdr approvals unchanged.
- 2026-12-18: Consolidate new feature and bug briefs around outcome, observable acceptance
  criteria, decisions, boundaries and context. Append build notes only after approval.
  Preserve bug reproduction, optional overrides and existing trail metadata.

**Follow-up evidence (2026-12-17):**
- `npm run build` → exit 0. `npm run verify` → uncommitted generated files at freshness check.
  Repeated T2 isolated generation comparison and remaining checks → identical outputs, exit 0.
  `git diff --check` → exit 0 · measured
- AC1–7 amendment → static assertions on both outputs: 352 words each, four equal goals,
  verbatim Security, explicit approval, rerouting, docs before review and proof rules · measured
- Review: no workflow contradictions; corrected stale handoff evidence in this update.
- Priority follow-up: `npm run build` and `wc -w dist/{claude,ghcp}/AGENTS.md` → 376 words
  each. Both cores match README order, hooks include the conflict rule, Security unchanged.
  `npm run verify` stopped at the dirty-output check; isolated diff and T2 fallback passed · measured
- 2026-12-18: `npm run build` → exit 0. `npm run verify` stopped at the clean-tree gate;
  isolated generation matched, remaining T2 checks passed. `node --input-type=module` →
  four source instruction contracts present. `git diff --exit-code` for the helper and
  Herdr → unchanged. Live model behavior not exercised · measured
- Follow-up review: corrected both brief templates to keep request edits in scope when a
  newly discovered risk triggers a trail. Delta review confirmed; repeated isolated generation
  and remaining checks passed. Clean-tree gate still requires committed output.
- Lean briefs: `wc -w src/skills/trailmix-discuss/refs/*template.md` → feature 295 → 172,
  bug 301 → 196. `npm run build` passed. `npm run verify` stopped at the same freshness gate;
  T2 fallback passed. Isolated generation matched; 4/4 template contracts passed · measured
