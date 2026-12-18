# trailmix

A lightweight, portable, token-efficient agentic coding workflow that runs the same on
**GitHub Copilot CLI** and **Claude Code**.

One source of truth → generated assets for both CLIs. Author once, ship to both. Plus an
optional [Herdr app](#herdr-app) panel that shows every space's trails.

## Goals in priority order

1. Build the right thing.
2. Build it correctly.
3. Require as little human intervention as possible.
4. Minimize execution time and token consumption.

When goals conflict, the higher priority wins. Ask another question, review a risky change
or run a check when quality depends on it. Cut redundant work, not the evidence of correctness.

## The trail

trailmix guides a coding agent through three waypoints. Your attention goes to two places:
clearing up uncertainty before build, and reviewing the result after it. Everything in between
runs on its own. No rigid gates.

| Waypoint | What happens | You |
|---|---|---|
| **Discuss** | Researches inline, delegating independent work when useful. Lists sourced assumptions, asks remaining questions in batches and gets a second opinion on risky briefs. → `brief.md` | answer rounds (`defaults, except 2: yes`); sign off on decisions, assumptions (override any: `A2: no`), branch and any existing changes |
| **Build** | Tests first, updates affected docs, gets an independent review focused on risk and fixes clear in-scope HIGHs and MEDIUMs (≤4 rounds). LOWs are informational. | nothing, unless blocked |
| **Handoff** | Shows what changed, evidence, rollback risks and how to try it. Separates blockers from verification limitations. Fixes follow-ups until you accept. → `report.md` | request changes or accept; optionally request a commit, push and draft PR in the same reply |

No trail is the default. Low-risk, localized work with unambiguous intent (a clear fix, a rename,
config, docs, tests) and read-only questions skip it entirely; when it's unclear, the agent asks.
A trail is for open questions, security-sensitive work, changes across modules, contracts or data,
or serious consequences if wrong. A one-line rounding change that affects invoices qualifies.
A defect on a trail gets a bug brief. With or without a trail, fixes start with a failing test
of the exact symptom. After two failed fixes the agent tests any shared assumption before
trying again. After three it stops and asks.

The brief starts with the outcome and observable acceptance criteria, just like the sign-off
proposal. Decisions, boundaries and context follow only where needed. Build appends its notes
after approval. It chooses tools and the order of independent work, developing one observable
behavior at a time. It checks the interface the consumer uses and discloses missing direct proof.

If a small fix reveals greater risk, the agent pauses and reroutes before expanding scope.
For routine trails with a clean tree, `defaults, go` can answer the last
questions and approve the proposal shown alongside them. `defaults` alone doesn't approve it.

Copilot uses the host's default reviewer model unless you name one in your request or brief. Claude Code
uses Opus. Build runs fast suites and required checks in full. For isolated changes with confirmed
full CI coverage, it can run just the affected and changed slow tests locally and report what's
left to CI. Missing required proof still blocks. A late feature test with confirmed coverage
is disclosed, not sent back for a decision. Bug fixes still need a failing repro.

The reviewer tries to disprove suspected defects and checks whether tests catch wrong results
without depending on implementation details. Build and handoff group findings by root cause
and reconsider the design when fixes create problems or pile on exceptions.
Re-review depends on behavior and regression risk, not line count. In chat,
`accept` alone won't close a blocked report. Resolve each blocker or explicitly acknowledge
its risk by id. The agent records accepted risks separately from fixes. Direct helper and
Herdr approvals don't enforce this conversation.

The report pairs each acceptance criterion with **Evidence**, including comparable before/after
results where available. **Risk & reversibility** explains who could be affected, what rollback
can undo and what might persist, such as data changes or messages already sent. When drafting
a PR, the agent reassesses that evidence against the full diff rather than copying the report.

Artifacts are written to `.trailmix/trail/<feature-slug>/`. Chat gets the digest and the handoff
summary; the full brief and report stay on disk.

## Resume & status

Each artifact carries small YAML frontmatter: the anchor `brief.md` holds the trail's identity,
build progress (`tasks:`), and the git `branch:` recorded at sign-off, `report.md` holds the
findings left for you (`findings:`), and both have a `status:` (`draft` → `approved` — the brief
when you sign off on the digest, the report when you accept; a brief can also be `dropped`).
Because that state lives on disk, a fresh session can pick up where you left off — just
ask:

```
resume the <feature-slug> trail
```

trailhead reads the **frontmatter only** (not the full artifacts), reports where the trail stands,
and continues from the right waypoint, warning when the current git branch isn't the one the
brief recorded. Ask for trail *status* the same way to survey trails: done and dropped ones collapse into a count line
(`status --all` lists them). To abandon a trail, ask to drop it — it's marked `dropped`, nothing
is deleted, and `approve` or `reopen` undoes it. No `trail.json`, no CLI — just the frontmatter
on disk.

This isn't just crash recovery — it's the recommended flow. The signed-off brief is the
distilled version of everything discussed, so clearing (or starting a fresh session) after the
discuss checkpoint sheds the dead-weight context and costs nothing. Mid-build the brief's
`tasks:` marks do the same at task granularity.

Trails from before 0.7.0 (spec/plan/review layout) are not supported.

`.trailmix/` is working state: **gitignore it by default** (resume still works on your machine —
the files are just untracked). Commit it instead if you want trails resumable across machines or
by teammates.

## Install

Install as a plugin through each CLI's marketplace:

**Claude Code**:

```
/plugin marketplace add waldemarsson/trailmix
/plugin install trailmix@trailmix-marketplace
```

Skills and agents auto-namespace under the plugin name (`trailmix:discuss`,
`trailmix:explorer`).

**Copilot CLI**:

```
copilot plugin marketplace add waldemarsson/trailmix
copilot plugin install trailmix@trailmix-marketplace
# or, skipping the marketplace, install the dist/ghcp subdirectory directly:
copilot plugin install waldemarsson/trailmix:dist/ghcp
```

GHCP never auto-namespaces, so skills/agents keep the manual `trailmix-` prefix as their only
collision guard against built-ins.

Both also work from a local clone, pointing straight at the platform subdirectory:

```
/plugin marketplace add ./dist/claude
copilot plugin marketplace add ./dist/ghcp
```

A `SessionStart` hook injects trailmix's always-on core (bootstrap, style, security) into each
session; trailmix's own subagents get its Security section.

### Herdr app

`dist/herdr-app/` is a mod for the [Herdr](https://herdr.dev) desktop app: a collapsible
**Trails** section in the sidebar, under Spaces and Agents, listing each space's trails (local and
remote) with their next step, done and dropped ones behind an Open/Closed switch, a reader for a
trail's brief/report with approve, drop, reopen and delete, and a toast when a trail waits on
you. Copy `dist/herdr-app/mods/trailmix/` to `~/.config/herdr-app/mods/trailmix/`, run
`herdr-app check ~/.config/herdr-app/mods/trailmix`, then open the palette's **Trails** and click
**Pin to sidebar**. Pinning needs a personal layout; on Herdr's own, clone it first:
`herdr-app do layout.clone '{"name":"main","as":"trailmix"}'` (palette: Duplicate layout).
It runs `node` on each space's machine and finds one under nvm, volta, fnm, mise, or asdf
itself; otherwise see the `node` setting in [`dist/herdr-app/RECIPE.md`](dist/herdr-app/RECIPE.md).

## Develop

`src/` is the single source; a zero-dep generator emits both plugins and the Herdr app mod into
`dist/`. Contributor rules and commands: [`AGENTS.md`](AGENTS.md). Design, portability, and
token strategy: [`docs/architecture.md`](docs/architecture.md).

## License

MIT
