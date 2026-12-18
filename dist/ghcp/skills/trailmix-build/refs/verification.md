# Verification protocol (build)

If you didn't run it after the last code change, you can't say it passes.

1. **Tests** — fast suites in full, fresh; slow suites below. Give counts (`34/34 passed`).
2. **Build / lint** — each that exists; exit 0.
3. **Each acceptance criterion** — exercise the consumer's interface. A test that observes
   the required result there suffices. A passing mock or build alone doesn't prove a real
   interaction. If direct proof is unavailable, record what's missing, why and how to check it.
4. **Bug fixes** — require the same regression test failing on the reported symptom before
   the fix and passing afterward. Record both measured results.

A gate fails: fix it, or report the real status. In the brief's **Evidence**, record one
`ACn → met | gap | unknown` per criterion: `met` when demonstrated, `gap` when known unmet,
`unknown` when the evidence doesn't settle it. Label evidence strength separately. Handoff
applies its proof requirements regardless of outcome.

## Before and after
Use safe, authorized checks only. Save observations and conditions in **Evidence** before
changing the behavior under test, not before writing the test. Preserve the baseline on
resume; refresh current results after fixes. If the behavior already changed, disclose a
missing baseline rather than stashing or reverting work.

- Performance: compare the same workload and conditions, with units.
- Visual changes: prefer screenshots of the same state and viewport when safe and available.

Give the exact test or command and concise results, or link safe evidence. Don't capture or
share sensitive data. If a comparison is missing or conditions differ, say why; don't infer a change.
Missing optional comparisons are limitations, not blockers. Required proof still applies.

## Slow suites
Always run checks required locally by the repo, brief or human. Otherwise run a slow suite in
full unless **all** hold:
- Impact is isolated and you know which tests cover it. Shared infrastructure, startup, data
  paths, test harness or build changes warrant a full run.
- You confirmed a named CI check runs the full suite for this change (including branch and
  path filters). No CI, uncertain coverage or a skipped check → full local run.
- You run every affected, new and modified test locally. Never defer required AC proof.

Record the scoped command and counts, what's deferred and the CI check in **Evidence** and
handoff. Until confirmed green on this revision, the remainder is `unverified`, not a full pass.
A failed check blocks. If a full run is required but unavailable, report the blocker.

## Red first
Every new or changed test covering *new* behavior fails before its code exists. Refactor and
characterization tests, which pin existing behavior, are exempt.
- Isolate the current behavior for the red run. Record
  red: `<test>` → failed (`<cmd>`) · measured.
- The failure must be the assertion. A compile, import, or missing-symbol error proves nothing:
  add a stub that compiles and re-run.
- Never revert code to get red. Record missed runs as `red: skipped — <reason> · unverified`.
  For a late feature test, show the reviewer what behavior its assertion would catch. If the
  test passes and review confirms it would fail without the change, disclose the missed red as
  a limitation, not a decision. Otherwise close the proof gap or report it as blocking.
  A bug still requires a measured failing repro and passing regression test. Never waive
  explicitly required proof.
- Passes before the change: a vacuous test → rewrite or delete it. If the behavior already
  exists, the brief was wrong, not the test: keep it when it pins an AC and record a deviation;
  stop and ask when that changes scope.

## Claim labels
Gate, `red:`, and `ACn` lines end with one:
- `measured` — run, output seen, recorded with counts. Gate and AC proof must be fresh after
  the last code change, including follow-up fixes. A baseline (including `red:`) stays
  `measured` as historical evidence, never proof of the current result.
- `inferred` — reasoned from code, not run.
- `unverified` — not checked.

Only `measured` is stated as fact in the report.
