# &lt;Feature title&gt; — report

**Result:** 1–2 sentences on what now works. **Verdict:** ready | ready, N need your call | blocked — why | accepted with risk — ids (after explicit acceptance).

## Needs your call
Registered decisions and blockers, one line each: `id · file:line — impact, options`.
- M1 · AC3 required migration check missing — blocked until run against existing rows.
- M2 · `src/foo.ts:42` — ...

## Accepted risks
Only after explicit acknowledgment: date · id · remaining risk and consequence. Keep the
original proof status; accepting a risk is not a fix or a passing check.

## Risk & reversibility
- **Door:** two-way (safe, cheap rollback), one-way (destructive or hard to undo), or
  uncertain — explain why. For material risks, describe recovery or mitigation and what
  remains after reverting code, including data changes and external actions.
- **Blast radius:** affected users, systems and downstream consumers; what could go wrong.
- **Prerequisites:** migration, deployment order or other dependencies, if relevant.

## Try it
The exact commands or steps that exercise the change by hand.
1. ...
2. ...

## Evidence
- AC1 → met · `rejects empty input` (`src/foo.test.ts`) · measured
  - **Before:** empty input saved; regression test failed.
  - **After:** empty input rejected; same test passed. `npm test` → 46/46 passed.
- AC2 → unknown · manual: step 2 above · unverified
- AC3 → unknown · required migration check missing (M1) · unverified

## Verification limitations
Non-blocking limitations only; include scoped commands, counts and named CI checks for deferred suites.
- AC2 · unverified — needs a browser; check with step 2 above

## Changes
Group related paths. Mark each `mixed` file individually (includes pre-existing changes).

## Deviations from the brief
Material deviations and amendments only, with the reason.
- ...

## Self-review
One line of counts. Name any fixed `stop` finding.

<!-- only:ghcp -->
If the brief names a **Reviewer model**, report the requested id, not an unconfirmed served model.
<!-- /only -->

## Informational
Listed LOWs and out-of-scope suggestions (`id · file:line — what`); pre-existing issues (no id).

## Docs
Only if changed: paths and reason, including any change to agent instructions.
