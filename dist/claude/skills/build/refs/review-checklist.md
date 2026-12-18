# Review checklist (build · self-review)

## Always check
- **Brief:** compare actual behavior with decisions, edge cases and amendments. Flag a wrong
  brief or unjustified deviation. An unauthorized decision on contracts, dependencies, data,
  security or deploy/runtime is `judgment` unless the brief's **Autonomy** allows it.
- **Behavior:** follow changed flows into callers and state transitions. Establish baseline
  behavior before calling something a regression. Cite evidence; file a
  Question when unsure. Separate pre-existing issues.
- **Scope:** check for unrelated changes and orphans introduced by this work. Don't mistake
  necessary refactoring for scope creep. Check affected public docs against actual behavior.
- **Proof:** trace each AC to a check that would fail without the change. Flag proxy evidence
  presented as direct proof of what the consumer observes.
  For each late feature test, confirm why its assertion would fail without the change or flag
  missing proof. Require a measured failing repro for bugs. Flag vacuous tests and unsupported
  claims. Check scoped slow runs against `verification.md`; permitted deferrals aren't gaps.

## Where the change warrants it
Judge risk by the consequences of a plausible mistake. For critical calculations, deadlines
or retries, check the exact boundary or repeated action that could produce the wrong result.
Follow risky paths through boundary inputs, error recovery, retries, partial writes, concurrency,
untrusted input, secrets, access boundaries, compatibility, migration and rollback. For high
risk or doubtful evidence, spot-check a relevant gate that writes no files; if none is safe,
say so under `Limitations:`. Skip cosmetic feedback; explicit requirements count.

## Severity
- HIGH: broken behavior, security, data loss, missing requirements, false evidence.
- MEDIUM: consequential test gaps, scope violations, resilience or structural problems.
- LOW: optional improvements with a concrete benefit. List only; never block.

Use the agent's return format. Omit empty groups; keep stable ids across rounds.
