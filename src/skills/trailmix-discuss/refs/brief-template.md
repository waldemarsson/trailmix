# &lt;Feature title&gt; — brief

**Goal:** 1–2 sentences: what changes, and why.

**Decisions:** everything settled in clarify, one line each, including accepted defaults and
the human's implementation preferences (`class named RateLimiter`, `fix stays in auth/session.ts`).
- ...

**Assumed:** source-backed, reversible, not escalate-class; listed in the digest for override.
- A1 · choice · source (`file:line`, doc, or convention)

**Design:** the approach, and the trade-offs behind it when there was a real choice. No file or
task plan; that's build's.

**In scope:**
- ...

**Out of scope:**
- ...

**Constraints:** project-wide requirements build inherits verbatim (version floors,
naming/copy rules, platform/runtime limits).
- ...

**Autonomy:** only when the human's wishes differ from build's default decision rights, e.g.
`may add dev dependencies` or `ask before any schema change`.

<!-- only:ghcp -->
**Reviewer model:** the model id every reviewer dispatch passes (discuss §2), e.g. `gemini-4-argon`.
<!-- /only -->

**Acceptance criteria:**
- [ ] AC1: testable criterion
- [ ] AC2: testable criterion

**Edge cases:**
- ...

**Context:** what research found, so build doesn't re-explore.
- `path` — how it's involved / the pattern to follow

**Pre-existing changes:** only when the tree was dirty at sign-off and the human proceeded —
files changed before this trail; build leaves them out of scope.
- `path`

<!-- Everything above is agreed at the discuss checkpoint. Build appends below; no re-approval. -->

## Build notes
**Files:** `exact/path` — create | modify — responsibility

**Tasks:**
- T1: deliverable · contract it exposes (if any) · behaviors to test · gate command

**Evidence:** one line each; gate, `red:`, and `ACn` lines end `· measured | inferred | unverified`.
- `npm test` → 46/46 passed · measured
- red: `"rejects empty input"` → failed (`npm test -- -t empty`) · measured
- AC1 → met · measured

**Amendments:** dated one-liners when a mid-build stop-and-ask changed a decision.
