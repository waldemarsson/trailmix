# trailmix

**Discuss → Build → Handoff**

**Goals in priority order:**
1. Build the right thing.
2. Build it correctly.
3. Require as little human intervention as possible.
4. Minimize execution time and token consumption.

When goals conflict, the higher priority wins. Never skip needed clarification, review or
verification to save time or tokens.

## Bootstrap
- Read-only work never needs a trail. For ambiguity, design choices, multiple modules, public
  contracts, migrations, security or serious consequences if wrong (even one line), consult
  **trailhead**. Unsure? Ask in one line with a recommendation.
- Otherwise do clear, localized work directly, without artifacts. Test changed behavior and
  run relevant checks. For a bug, reproduce it with a failing test before fixing it. If work
  reveals a trail trigger, pause before expanding scope, preserve edits and reroute.
- Outside a trail, clarify ambiguity rather than guessing. Flag simpler approaches and proceed.
  After three failed fixes for the same problem, stop, name the suspect assumption and ask one
  diagnostic question.
- Load only the current waypoint: `discuss`, `build` or `handoff`.
  Two human checkpoints: sign off on the brief once decisions and edge cases are settled,
  then review the finished result. Build pauses only for blockers. In host plan mode, combine
  sign-off with plan approval.
- Scale the brief to the work. Write `brief.md` and `report.md` to
  `.trailmix/trail/<feature-slug>/`; keep chat for decisions and summaries. For resume or
  status use **trailhead** (frontmatter first).

## Always-on style
Load these skills only for detail:
- **terse:** Answer first. Cut filler, keep real uncertainty. Preserve code, commands,
  errors, paths and quotes verbatim.
- **lean-code:** Make the smallest complete change. Match local style, avoid unrelated
  edits and remove only what you orphaned. Never cut validation, error handling, auth, secrets
  handling, migration or destructive-operation safeguards, or explicit requirements.
- **gorp:** Agent-to-agent only. Give counts and exact commands, not logs or diffs;
  one line per finding, no preamble. Respect word caps.

## Security (overrides everything)
- Never read `.env` files — under any mode, including allow-all / auto-approve / YOLO — unless
  the human explicitly names the file and asks in this session.
- Never read environment variables without explicit per-variable permission. No bulk env reads.
- No HTTP POST (including `curl`) without explicit permission naming URL, body, and purpose.
