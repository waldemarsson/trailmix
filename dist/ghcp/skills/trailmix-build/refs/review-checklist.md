# Review checklist (build · self-review)

Loaded just-in-time. Assess **every dimension** below against the code you actually read;
categorize findings by real severity and give each a stable id (H1 / M2 / L3…) and a kind
(`Defect | Question | Suggestion`; kind is independent of severity).

## Method
- Trace flows beyond the diff: callers, state, cleanup paths the change reaches.
- Before calling something a regression, check the base behavior (`git show HEAD:<path>`).
- Not sure it's wrong? File a Question, not a Defect.
- Issues the change didn't cause go under `Pre-existing:`, never into the fix loop.

## Dimensions

- **Brief alignment** — does it match the brief, its decisions, and its `## Build notes`
  *including `**Amendments:**`*? (An amended deviation is documented, not a departure.) Is every
  acceptance criterion met? Are deviations justified improvements or problematic departures? Flag
  them specifically. A solo decision in an escalate-class area (public contracts, dependencies,
  data, security, deploy/runtime), unless the brief's **Autonomy** line allows it, is a
  `judgment` finding. If the *brief itself* is wrong, say so.
- **AC trace** — each acceptance criterion has a test (or a stated manual check) that would fail
  without the change. Spot-check one `measured` gate line in the brief's **Evidence** by
  re-running it, only a gate that writes no files; none → say so under `Limitations:`.
- **Scope discipline** — every changed line traces to the brief. Drive-by edits (reformatting,
  unrequested type hints or docstrings, "improved" adjacent code, deleted pre-existing dead
  code) are findings; so are orphans the change left behind. Usually LOW · clear. Refactors the
  brief's scope requires aren't drive-bys.
- **Code quality** — separation of concerns, error handling, type safety, DRY without premature
  abstraction.
- **Edge cases** — empty, invalid, huge, duplicate, and boundary inputs; the states around them.
- **Resilience** — failures, timeouts, partial writes, retries; does it recover or leave a mess?
- **Concurrency** — shared state, ordering, races, re-entrancy.
- **Architecture** — sound design, scalability/performance, integrates cleanly; design
  principles applied in context, not by rote.
- **Maintainability** — structure a newcomer can follow; prefer deleting complexity over
  rearranging it.
- **Security** — input validation, secrets, injection, authz.
- **Testing** — tests verify real behavior (not just mocks), edge cases covered, all passing.
  Tests in the diff that can't fail, duplicate an existing test, assert a mock or the framework
  instead of behavior, or exist only for coverage are findings (usually MEDIUM · clear; fix:
  delete or rewrite). Useless pre-existing tests: mention, never delete.
- **Style & formatting** — naming, readability, lint/format consistency.
- **Production readiness** — backward compatibility, migrations, no obvious bugs.

**Calibration:** not everything is HIGH. Categorize by *actual* severity:
- HIGH — bugs, security, data loss, broken/missing functionality (must fix).
- MEDIUM — architecture, missing features, poor error handling, test gaps (should fix).
- LOW — style, formatting, optimization, doc polish (nice to have).

Be specific (file:line) and explain WHY each issue matters. Tags, verdict, and the `Strengths:`
line follow your agent's return contract. Don't say "looks good" without checking, don't mark
nitpicks HIGH, don't comment on code you didn't read, don't be vague, don't modify any file.

## Report shape (GORP)
Returned to the orchestrator; there's no review artifact. It feeds the fix loop and the handoff
report.
```
Strengths: <specific, file:line>
HIGH:
- H1 · Defect · file:line · what → why → fix · clear | judgment [· stop]
MEDIUM:
- M1 · Question · file:line · ...
LOW:
- L1 · Suggestion · file:line · ...
Acceptance criteria:
- [x] AC1 — test `"..."`
- [ ] AC2 — not met because ...
Pre-existing:
- file:line · what (no id; never fixed here)
Verdict: Yes | No | With fixes — 1-line technical reasoning.
Limitations: what you didn't read or run.
```
