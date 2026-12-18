# &lt;Bug title&gt; — bug brief

## Outcome
Who is affected and what should work again.
- **Repro:** minimal steps with exact commands or requests.
- **Expected:** correct behavior.
- **Actual:** observed symptoms, output and errors verbatim.

## Acceptance criteria
- [ ] AC1: The repro gives the expected result. Keep the regression test.
- [ ] AC2: For [neighboring input or state], [preserved behavior].

## Decisions
- Agreed fix constraints or preferences.
- **Assumed:** A1 · reversible choice · source (`file:line` or convention)
<!-- only:ghcp -->
- **Reviewer model:** only if the human specified one.
<!-- /only -->

## Boundaries
What's excluded, constraints to preserve verbatim and regression risks.
- **Autonomy:** only explicit changes to build's decision rights.

## Context
- `path:line` — relevant evidence. Label suspected causes as hypotheses.
- **Pre-existing changes:** unrelated edits only. Keep work from before rerouting in scope;
  mark overlaps `mixed`.

<!-- Build appends below after approval. -->
## Build notes
**Tasks:** T1 · AC1 · path · failing regression assertion before fix → green · gate command

**Evidence:** repro, red run, gate counts and AC proof · measured | inferred | unverified

**Amendments:** date · decision changed · why
