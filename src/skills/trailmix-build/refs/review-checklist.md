# Review checklist (build · self-review)

## Always check
- **Brief:** compare actual behavior with decisions, edge cases and amendments. Flag a wrong
  brief or unjustified deviation. An unauthorized decision on contracts, dependencies, data,
  security or deploy/runtime is `judgment` unless the brief's **Autonomy** allows it.
- **Behavior:** trace a reachable trigger through callers and state to the wrong result.
  Try to disprove it: does a guard, caller or documented guarantee rule it out? Don't file
  refuted claims. Compare with the baseline: report defects the change introduces, exposes
  or worsens. List only unchanged issues as pre-existing.
- **Scope:** check for unrelated changes and orphans introduced by this work. Don't mistake
  necessary refactoring for scope creep. Check affected public docs against actual behavior.
- **Proof:** trace each AC to a check that would fail without the change. Could a plausible
  wrong result still pass? Would a behavior-preserving refactor break the test? Flag misleading
  comparisons and proxy evidence presented as direct proof of what the consumer observes.
  For each late feature test, confirm why its assertion would fail without the change or flag
  missing proof. Require a measured failing repro for bugs. Flag vacuous tests and unsupported
  claims. Check scoped slow runs against `verification.md`; permitted deferrals aren't gaps.

## Where the change warrants it
Judge risk by the consequences of a plausible mistake. For critical calculations, deadlines
or retries, check the exact boundary or repeated action that could produce the wrong result.
Follow risky paths through boundary inputs, error recovery, retries, partial writes, concurrency,
untrusted input, secrets, access boundaries, compatibility, migration and rollback. Check
whether recovery accounts for persistent data and external effects. For high
risk or doubtful evidence, spot-check a relevant gate that writes no files; if none is safe,
say so under `Limitations:`. Skip cosmetic feedback; explicit requirements count.

## Severity
Rate impact independently of confidence. Cite proof for defects; if uncertain, file a
Question naming the smallest check that would settle it.

- HIGH: broken behavior, security, data loss, missing requirements, false evidence.
- MEDIUM: consequential test gaps, scope violations, resilience or structural problems.
- LOW: optional improvements with a concrete benefit. List only; never block.

Use the agent's return format. Omit empty groups; keep stable ids across rounds.
