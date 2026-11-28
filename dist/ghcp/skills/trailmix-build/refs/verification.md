# Verification protocol (build)

If you didn't run it after the last code change, you can't say it passes.

1. **Tests** — the full suite, fresh. Claim a pass only with counts (`34/34 passed`).
2. **Build / lint** — each that exists; exit 0.
3. **Each acceptance criterion** — against real behavior; passing tests don't prove every
   requirement.
4. **Bug fixes** — red-green: the test fails without the fix and passes with it.

A gate fails: fix it, or report the real status. Record results in the brief's **Evidence**,
one `ACn → met | gap` line per criterion.

## Red first
Every new or changed test covering *new* behavior fails before its code exists. Refactor and
characterization tests, which pin existing behavior, are exempt.
- Run only that task's new tests (a file or name filter), never the full suite. Record
  red: `<test>` → failed (`<cmd>`) · measured.
- The failure must be the assertion. A compile, import, or missing-symbol error proves nothing:
  add a stub that compiles and re-run.
- Never revert code to get red; it can destroy the human's work. A test written after its code
  → `red: skipped — written after code · unverified`; handoff registers it as a finding. Red
  that can't run (no test runner, compiled-stack rebuild, e2e) → `red: skipped — <reason> ·
  unverified`.
- Passes before the change: a vacuous test → rewrite or delete it. If the behavior already
  exists, the brief was wrong, not the test: keep it when it pins an AC and record a deviation;
  stop and ask when that changes scope.

## Claim labels
Gate, `red:`, and `ACn` lines end with one:
- `measured` — run, output seen, recorded with counts. Gate and AC lines: after the last code
  change; a later change (a follow-up fix too) means re-run before claiming it again. A `red:`
  line: before its code, by design; it stays measured.
- `inferred` — reasoned from code, not run.
- `unverified` — not checked.

Only `measured` is stated as fact in the report.
