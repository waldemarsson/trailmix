# &lt;Feature title&gt; — report

**Result:** 1–2 sentences on what now works. **Verdict:** ready | ready, N need your call | blocked — why.

## Needs your call
Registered in `findings:`, one line each: `id · file:line — what, why it matters, options`.
- M2 · `src/foo.ts:42` — ...

## Try it
The exact commands or steps that exercise the change by hand.
1. ...

## Acceptance criteria → proof
- AC1 → test `"rejects empty input"` (`src/foo.test.ts`); `npm test` → 46/46 passed · measured
- AC2 → manual: step 2 above · unverified

## Unverified
Claims not `measured`: what, why it wasn't run, and how to check it. Each AC here is registered.
- AC2 · unverified — needs a browser; check with step 2 above

## Changes
- `path` — what changed, one line (`mixed` if it had pre-existing changes)

## Deviations from the brief
Calls build made on its own, and amendments. One line each, with the reason.
- ...

## Self-review
One line of counts (`5 findings: 3 fixed in 1 round, 1 dropped, 1 needs your call`); per-finding
detail stays in the brief's **Evidence**. Name a fixed `stop` finding.

<!-- only:ghcp -->
When the brief names a **Reviewer model**, name it as requested (`reviewer: gemini-4-argon,
requested`); the served model can't be confirmed.
<!-- /only -->

## Suggestions & pre-existing
Listed Suggestions (`id · file:line — what`) and issues the change didn't cause (`file:line —
what`). Nothing here was changed.

## Docs
Files changed with a one-line reason each, or `none — nothing had weight`. Include any agent-retro line.
