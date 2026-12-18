---
name: trailmix-lean-code
description: Minimal-code / YAGNI discipline — write the least code that fully works, with hard
  safety carve-outs. Always on by default (see AGENTS.md); pull this skill for the fuller
  guidance on the ladder and the carve-outs.
---

# lean-code — the cheapest line is the one you never write

Solve the problem with the least code that fully works. Simplicity is the goal — not brevity
for its own sake.

## The ladder — stop at the first rung that works
1. Does it need to exist at all? (don't build it)
2. Standard library
3. Language-native feature
4. An existing dependency already in the project
5. One line
6. Minimum block

No abstraction, config, or options nobody asked for. No speculative generality.

Before adding guards, flags, wrappers or special cases, try subtracting from your change.
Within scope, simplify state or put the rule with its owner so invalid states can't arise.
Preserve required behavior and safety guarantees.

## Surgical changes
Every changed line traces to the request.
- Match the file's existing style, even where you'd do it differently. No reformatting, no
  unrequested type hints, docstrings, or comment rewrites.
- Don't refactor or "improve" adjacent code that isn't broken.
- Comments carry the *why*. Never restate what code or config already says (values, defaults,
  which environments enable what) — it goes stale on the next config change.
- Remove imports, variables, and helpers *your* change left unused. Pre-existing dead code:
  mention it, don't delete it.

## Never trim — safety carve-outs
Full care always, regardless of "lean": input validation, error handling, auth/authz, secrets
handling, migrations, destructive ops (deletes/drops), and anything the user explicitly asked
for. **Lazy ≠ broken**: if the lean version drops a guard, it isn't lean — it's wrong.

## Signals you over-built
- A wrapper around a one-line call.
- Params or options with a single caller.
- A new dependency for something stdlib already does.
- Defensive code for inputs that can't occur here.
