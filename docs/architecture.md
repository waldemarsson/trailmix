# trailmix — architecture & structure

A portable, token-efficient agentic coding framework. One workflow — **Discuss → Build →
Handoff** — that runs on both **GitHub Copilot CLI (GHCP)** and
**Claude Code (CC)** from a single source.

Status: **implemented.** This document is the design source of truth; history lives in git.

Locked decisions: single neutral source + generator · soft rigidity (auto-trigger skills,
two human checkpoints — before build and after it — no gate engine) · single adaptive flow · always-on SessionStart
hook (injects the full AGENTS.md instruction file — the only always-on delivery mechanism) +
terse prose + lean code + GORP handoffs · marketplace-only install, no standalone installer ·
light theming (functional agent names, themed suite concepts).

---

## 1. Why skills-first is portable

Both CLIs share enough primitives that the methodology can be authored once:

| Primitive | CC | GHCP | Strategy |
|---|---|---|---|
| **Skills** (`SKILL.md`, open standard) | `skills/` (plugin root, auto-namespaced) | `skills/` (plugin root, flat) | author once, ship to both |
| Custom agents | `agents/*.md` | `agents/*.agent.md` | generate per platform |
| Per-agent model + effort | alias (`sonnet/haiku…`) + `effort` | ordered fallback list or host default + `reasoning-effort` | map per agent name |
| Tool names | `Read/Edit/Grep/Bash…` | `read/edit/search/execute…` (aliases) | map from neutral alias |
| Skill preload in agents | `skills:` (plugin-scoped `trailmix:gorp`) | `skills:` (`trailmix-gorp`) | from neutral agent `skills` |
| JIT skill loading | yes | yes | core of the token strategy |
| **SessionStart hook** | `hooks/hooks.json`, matcher `startup\|resume\|clear\|compact\|fork` | `hooks/hooks.json`, `sessionStart` (startup/resume/new; nothing fires after compaction) | the **only** always-on mechanism (see §8) |
| **SubagentStart hook** | `SubagentStart`, matcher `^trailmix:`, `hookSpecificOutput.additionalContext` | `subagentStart`, matcher `trailmix-`, `additionalContext` | Security section into trailmix's own subagents (see §8) |
| Skill-text path substitution | `${CLAUDE_PLUGIN_ROOT}` filled in when a skill loads | none (skills resolve from their base dir) | `<!-- only:claude -->` block names the helper path |
| **AGENTS.md** | bundled reference only — **not auto-loaded from inside a plugin** | same — GHCP's native root-`AGENTS.md` read doesn't apply to plugin-bundled files | authored once, informs the hook message; not itself delivered |
| Plugins + marketplace | `.claude-plugin/plugin.json` + root `.claude-plugin/marketplace.json` (source → `./dist/claude`) | root `plugin.json` + root `.github/plugin/marketplace.json` (source → `./dist/ghcp`) | the only supported install path — no standalone installer |

Portable by construction: **skills** (methodology) and the **SessionStart hook** (the one
always-on instruction, kept deliberately short). Only mechanical differences (agent file shape,
model/tool vocab, hook JSON schema, manifest location) get hidden behind the generator.

---

## 2. Naming / theme glossary (light)

Agents keep **functional** names (clear descriptions drive dispatch). Suite concepts carry the
trail-mix flavor:

| Term | Meaning |
|---|---|
| **trailmix** | the framework |
| **trailhead** | bootstrap/router skill — activates the system, points to the right waypoint |
| **waypoint** | one phase (discuss/build/handoff) |
| **trail crew** | the subagents collectively |
| **GORP** | the compact agent→agent handoff convention (internal name; keep it while it amuses) |
| artifact | a phase output file on disk (`brief.md`, `report.md`) — plain term, no theme |
| skills / skill library | the collection of trailmix skills — plain term, no theme |

---

## 3. Source repo layout (single source of truth)

```
trailmix/                              # framework SOURCE repo (produces installable assets)
├── README.md
├── docs/
│   └── architecture.md                # this file
├── src/                               # neutral, platform-agnostic
│   ├── skills/                        # skill library — open-standard SKILL.md (small bodies + JIT refs)
│   │   ├── trailmix-trailhead/SKILL.md
│   │   │   └── refs/{trail-metadata.md,trail.mjs}
│   │   ├── trailmix-discuss/SKILL.md
│   │   │   └── refs/{brief-template.md,bug-template.md}
│   │   ├── trailmix-build/SKILL.md
│   │   │   └── refs/{verification.md,review-checklist.md,weight-heuristics.md,doc-conventions.md}
│   │   ├── trailmix-handoff/SKILL.md
│   │   │   └── refs/report-template.md
│   │   ├── trailmix-terse/SKILL.md      # always-on prose compression
│   │   ├── trailmix-lean-code/SKILL.md  # always-on minimal code
│   │   └── trailmix-gorp/SKILL.md       # agent→agent dense handoff
│   ├── agents/                        # neutral agent specs (one file each)
│   │   ├── trailmix-explorer.agent.md
│   │   └── trailmix-reviewer.agent.md
│   ├── herdr-app/                     # Herdr desktop app mod (not a plugin), copied verbatim
│   │   ├── RECIPE.md
│   │   └── mods/trailmix/{main.js,logic.js,mod.json}
│   ├── instructions/
│   │   └── AGENTS.md                  # source of the SessionStart hook's injected content;
│   │                                   # bundled as-is too, but NOT auto-loaded from a plugin
│   └── meta/
│       └── plugin.meta.json           # name/version/author/component map (for later plugin pkg)
├── build/
│   ├── generate.mjs                   # neutral src → dist/{claude,ghcp,herdr-app}
│   ├── trail.test.mjs                 # trail.mjs unit tests (node --test)
│   ├── herdr-app.test.mjs             # Herdr mod logic + embedded-loader tests
│   └── maps/                          # JSON (Node-native, zero-dep generator)
│       ├── models.json                # agent name → platform model name
│       └── tools.json                 # neutral alias → platform tool name(s)
├── dist/                              # GENERATED, committed (published plugin; marketplace source)
│   ├── claude/{skills/,agents/*.md,hooks/hooks.json,.claude-plugin/plugin.json}
│   ├── ghcp/{skills/,agents/*.agent.md,hooks/hooks.json,plugin.json}
│   └── herdr-app/{RECIPE.md,mods/trailmix/{…,trail-source.js}}
├── .claude-plugin/marketplace.json    # GENERATED, root catalog: source → ./dist/claude
└── .github/plugin/marketplace.json    # GENERATED, root catalog: source → ./dist/ghcp
```

Install is marketplace-only, no standalone installer: `/plugin marketplace add owner/repo` (CC)
/ `copilot plugin marketplace add owner/repo` (GHCP) read the root marketplace stubs above, which
point at `dist/claude/` and `dist/ghcp/` respectively. GHCP also supports installing
`dist/ghcp/` directly via `copilot plugin install owner/repo:dist/ghcp`, no marketplace step.
`dist/herdr-app/mods/trailmix/` is copied to `~/.config/herdr-app/mods/trailmix/` by hand (or a Herdr gallery add); the palette overlay pins it into a personal layout's sidebar (clone `main` first).

---

## 4. The trail — three waypoints (soft, adaptive)

Each waypoint is a skill that **auto-triggers on intent**, pulled only on reaching it. No state
machine. Human attention goes to two places: clearing uncertainty **before** build, and
reviewing the result **after** it (plus the PR review downstream). Build runs on its own in
between.

Sizing is binary and defaults to **no trail**: read-only work, and low-risk localized changes with
unambiguous intent (a clear fix, a rename, config, docs, tests), just get done. **Trail** is for
open questions or edge cases, design choices, multi-module or public-contract changes,
migrations, security-sensitive code, or serious consequences if wrong, even in a single line.
The brief scales to the work. Unsure → ask the human in
one line with a recommendation.
A defect on a trail gets a **bug** brief (`kind: bug`, repro steps, expected vs actual —
`trailmix-discuss/refs/bug-template.md`); T1 starts with the failing repro and stays open
through the fix. On or off a trail, isolate the exact symptom, test a shared premise after
two failed fixes and stop for a diagnostic question after three.

Artifacts live in the target project at: `.trailmix/trail/<feature-slug>/`.

| # | Waypoint (skill) | Does | Subagent / model tier | Human | Artifact |
|---|---|---|---|---|---|
| 0 | **trailmix-trailhead** | Detect "we're building something", size it, name the slug, route; resume/status | main | — | — |
| 1 | **trailmix-discuss** | Research inline, delegate when useful, ask batched questions with defaults, challenge risky briefs | main; **trailmix-explorer** for independent work, **trailmix-reviewer** for challenges | answers rounds; signs off on the digest of decisions and assumptions | `brief.md` |
| 2 | **trailmix-build** | Plan tasks into `## Build notes`, implement TDD, update affected docs, review and fix | main; **trailmix-reviewer** (read-only) | none, unless blocked | code + tests + affected docs (git diff) |
| 3 | **trailmix-handoff** | Write the report, surface it in chat, run the follow-up loop until accepted | main; **trailmix-reviewer** for delta re-review | reviews the diff, picks follow-ups, accepts | `report.md` |

The skills are the spec; this section records why they're shaped this way. Read the skill for
the rules.

Follow the [goals in priority order](../README.md#goals-in-priority-order). Reduce interruptions
and execution cost only when intent and correctness are protected. Reassess scope as evidence
changes: a no-trail fix that exposes a contract change stops for routing before further edits.

**Discuss** settles consequential decisions and leaves reversible implementation details to build.
Research runs first; batch questions with recommended defaults. Ask about
preferences only for consequential choices. The reviewer challenges briefs involving public
contracts, migrations, security, cross-module design or significant risk from complexity or
consequences. A question with a cited
source, a cheap reversal, and no escalate-class reach isn't asked: it becomes a listed **Assumed**
item the digest shows for override. The guard is structural (source required, escalate-class
excluded, discuss always checks the list), never self-rated confidence, because a round trip saved isn't
worth a wrong guess. Every digest starts with the intended outcome and observable success criteria,
then surfaces consequential decisions. Git setup (branch, dirty tree) is settled at the same checkpoint so
build never has to pause for it. On a clean, routine trail the last questions can include the
proposal: `defaults, go` signs off only if it stays unchanged. A plain answer isn't approval.
trailmix never stashes or commits on its own.

**Build** runs without the human. Planning appends to the brief (no separate plan artifact, no
re-approval). Register tasks in dependency order so the first open task is safe to resume.
Independent work can run in any order. The model that writes the plan carries it out: build implements, fixes findings,
and writes docs in its own loop, so nothing is lost in plan→executor or
reviewer→orchestrator→implementer handoffs ([when to fold subagents into the main loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).
Implementation therefore runs on the session's model, not a pinned one. The implementer and
documenter agents were folded in; the documenter's input was just the brief and the diff. Build
keeps its notes in an **Evidence** entry in the brief's build notes, which survives compaction and
resume; the report summarizes it. Keep each unresolved problem's failed-fix count, shared
assumption and test status there so resuming doesn't reset retry limits. Clear them on resolution.
Gate, red, and AC lines carry a claim label (`measured`,
`inferred`, `unverified`) so only fresh results are stated as fact. Fast suites and required checks
run in full. Slow suites can be scoped locally only for isolated, known impact with confirmed full
CI coverage; new, changed and affected tests still run locally. Each new behavior gets a
vertical slice: failing assertion, then minimal implementation. Review flags vacuous tests
and proxy checks presented as proof of the consumer's actual experience. A test observing
the required result at that interface suffices. Code is never reverted to get a red run. This
stays prose: `trail.mjs` records no gate runs, because nothing yet shows build misreporting a pass.
The reviewer tries to refute suspected failures before reporting them. A change can expose or
worsen a fault in existing code; only unchanged issues count as pre-existing. Review
checks both whether tests catch plausible errors and whether they survive harmless refactors.
Clear in-scope HIGHs and MEDIUMs are auto-fixed while fixes converge, with a hard round ceiling;
LOWs are informational, not work orders. Count routine fixes rather than recording each one.
**Review convergence:** build and handoff address shared causes, not individual patch
suggestions. If fixes introduce problems or disproportionate complexity, reconsider the
design within existing decision rights. Check the whole result and verify each finding id.
Judgment calls and disputes go to the human via the report. HIGHs and MEDIUMs have a kind
(Defect, Question, Suggestion) beside severity: a Question is checked
before anything changes, and dropped only with a `file:line` or a run as proof, so a plausible but
wrong finding costs a lookup, not a fix. Delta review covers every HIGH and `stop` fix plus
MEDIUM fixes that change behavior or contracts, risk regressions or leave uncertainty. A one-line
change to a comparison can warrant review; a mechanical rename across files may not. A
default **decision-rights** contract (decide reversible, internal things; escalate contracts,
dependencies, data, security, deploy) replaces per-decision pauses; a brief's **Autonomy** line
overrides it. The only pause is stop-and-ask for a real blocker. The round ceiling is a first guess,
to tune. Build checks for stale guidance and lasting changes before consulting any docs references.
Review covers affected docs with the code, without a separate docs pass. Review depth scales
with actual risk, not file count; only high-risk changes or questionable proof warrant rerunning
a gate in the reviewer.

**Compaction.** A long build fills the main context and the host compacts it. Task progress
(`task-done` stamps) and **Evidence** are on disk, so the loop continues from the brief. GHCP
fires no hook after compaction, so the always-on core (Security included) drops out; build and
handoff re-read the bundled `AGENTS.md` after one. A fallback implementer subagent was rejected:
"context is heavy" isn't measurable, and its handoff is as lossy as a compaction.

**Handoff** shows the verdict, decisions, verification limitations and how to try it.
**Evidence** pairs each AC's outcome and claim label with observations from build. Preserve
comparable baselines across resume; refresh current results after fixes. Missing optional
comparisons don't block. **Risk & reversibility** describes the actual blast radius,
prerequisites and recovery, including effects a code revert can't undo. Scale it to the risk;
assessment isn't acceptance.

A known unmet criterion (`gap`) blocks; an inconclusive one (`unknown`) doesn't block by
itself. Missing required checks, explicit proof or evidence for high-risk behavior blocks
and gets a finding id.
Other unmeasured claims and permitted CI deferrals stay visible without inflating the decision
count. A missed red for a feature test is a limitation if it passes and the reviewer confirms
it would fail without the change. Missing proof or a missing bug repro still blocks.
Follow-ups repeat affected docs checks and build's delta review rules. Finding ids stay
reserved even after closure: registration preserves state, so a different issue needs a new id
and a recurring one needs explicit reopening. In chat, approval while blocked requires explicit
acknowledgment of each remaining risk. Record it in the report as `wont-fix`, not `fixed`,
without changing the evidence. This is an agent rule, not a new gate
in `trail.mjs` or Herdr. The human can explicitly
request commit/push/draft PR alongside acceptance. Availability and permission are separate
for each action; acceptance alone never authorizes them. A PR may span more than one trail:
reassess report evidence and risks against the complete diff before drafting its description.

**Trail metadata & resume.** At most two artifacts with minimal frontmatter; only the fields
that can't be derived (`status`, `tasks`, `findings`, `branch`) are stored. Reads and transitions
use `trailmix-trailhead/refs/trail.mjs`, a zero-dep Node helper: the agent names an intent
and the helper owns the vocabulary. It's a **pure data tool** — no gates, no enforced ordering, no state
machine — and it's invoked by path inside the installed plugin, not put on PATH, so it isn't a
`trailmix` CLI. On CC the skills name it via `${CLAUDE_PLUGIN_ROOT}`; elsewhere it resolves from
the skill's base directory. Only an unresolved path or missing Node permits the fallback:
read frontmatter only and preserve the schema on edits. Never bypass a rejection.
Schema, ops, and the resume
derivation: `trailmix-trailhead/refs/trail-metadata.md`. Trails from the old five-waypoint
layout are not supported.

---

## 5. The trail crew — agents (generated per platform)

Authored once as neutral `<name>.agent.md` (frontmatter + body); generator emits
`dist/claude/agents/<n>.md` and `dist/ghcp/agents/<n>.agent.md`, mapping agent name→model
(`build/maps/models.json`) and neutral tools→platform tools; the markdown body carries over
verbatim.

| Agent | Role | Tools (neutral) | Isolation |
|---|---|---|---|
| **trailmix-explorer** | Read codebase + web research, summarize | read, search, web | read-only |
| **trailmix-reviewer** | Independent review vs the brief; findings and proof gaps to the orchestrator. Brief mode: challenges risky briefs before the digest | read, search, shell | **read-only (discipline)** |

Dispatch a subagent for independent research that saves time or context (explorer, medium effort)
or fresh-context verification (reviewer). Everything else stays in the main
loop; add an agent back only when a measured run shows the single loop degrading.

Models and effort per agent: `build/maps/models.json`. On GHCP the reviewer uses the host
default. A fresh context doesn't guarantee another vendor. To opt in, name a reviewer model in
the request or brief. Discuss records the override in the brief's **Reviewer model** line; every review
passes it at dispatch, including on resume. Without that line, omit `model`. The report names
the requested model, not an unconfirmed served one. CC's reviewer stays `opus`.

Every agent preloads `trailmix-gorp` (`skills:`), so the return contract is in context from the
first turn. The reviewer's read-only stays prompt discipline: CC documents no command-level
allowlist for an agent's `tools` (a specifier in `disallowedTools` removes the whole tool), and
GHCP agent `tools` take no patterns.

Tier words in waypoint prose ("cheap") describe *intent*;
`models.json` pins what each agent gets, keyed by agent name — adjust per account. An agent with
no entry for a platform gets no `model:` line there; an unknown key fails the build.

Neutral agent spec (example shape — model comes from `models.json`, not frontmatter):

```yaml
name: trailmix-reviewer
description: Read-only reviewer — checks implementation against the brief and returns ranked findings.
tools: [read, search, shell]
```

---

## 6. GORP — the token-efficient handoff convention

Purpose: shrink **agent→agent** handoffs (never user-facing prose) losslessly. Phase 1 is a
**convention**, not a new parser — adopt a dense encoding later if measured worth it.

Rules live in the `trailmix-gorp` skill; each agent sets its own word cap.

Optional later: a real columnar/keyed encoding (à la honey/ESON) for large structured returns,
plus a lossy-but-recoverable sampler for huge uniform tool output.

---

## 7. Style skills — always-on seasoning (with hard safety carve-outs)

| Skill | From | Effect | Never compresses (carve-outs) |
|---|---|---|---|
| **terse** | caveman | Answer-first prose, drop filler/hedging/narration | code, commands, errors, file paths — **verbatim** |
| **lean-code** | ponytail | YAGNI ladder: needs to exist? → stdlib → native → existing dep → one line → min block. Prefer simpler state and clear ownership to extra guards. | input validation, error handling, auth, secrets, migrations, deletes, anything the user explicitly asked for |
| **gorp** | honey | Dense agent→agent handoffs (§6) | fires only agent-facing, never user answers |

These are the *default writing style*; they must be always-on to pay off. Carve-outs are
non-negotiable — **lazy ≠ broken.**

---

## 8. Instructions — `AGENTS.md` (bundled reference) + the SessionStart hook (the always-on core)

`src/instructions/AGENTS.md` is the single source for trailmix's always-on conventions —
bootstrap, style, security — kept tiny, detail pushed into skills (JIT). It is
copied verbatim into `dist/{claude,ghcp}/AGENTS.md` for humans browsing the installed plugin,
but **neither CLI auto-loads a file by this name (or `CLAUDE.md`) from inside an installed
plugin.** There is no standalone installer that would place it at a project/global root either
(marketplace-only install, decided after weighing it against a standalone installer). So
the bundled `AGENTS.md` file itself never reaches a live session.

The **only** always-on mechanism is the `SessionStart` hook: the *same* `AGENTS.md` content is
injected as `additionalContext` (CC: plain stdout; GHCP: `{"additionalContext": ...}` JSON) at
session start/resume (CC also covers `clear`/`compact`/`fork`; GHCP fires on startup/resume/new
and has nothing after compaction, so build and handoff re-read the bundled copy after one).
It injects the full core rather than a one-line pointer, the pattern Superpowers' `SessionStart`
hook uses; a pointer depends on the agent choosing to load more. The core is kept small, and it's
sent per session boundary, not per turn.

Subagents don't inherit that context. A `SubagentStart` hook (matched to trailmix's own agents)
injects the core's `## Security` section, verbatim, so the non-negotiable rules reach the agents
that actually read files and run commands. Every hook context stays under CC's 10,000-char cap
(beyond it Claude only gets a file path + preview); `verify.sh` checks it.

---

## 9. The generator — hiding the differences

`build/generate.mjs` reads `src/` and writes `dist/claude/` + `dist/ghcp/` (and `dist/herdr-app/`,
below).

**Skills:** copy `SKILL.md` near-verbatim to both; neutral frontmatter uses only the common
subset (`name`, `description`, `allowed-tools`); there are no per-platform frontmatter keys.
`refs/` copied as-is (JIT).

**Agents:** neutral yaml → CC `<n>.md` and GHCP `<n>.agent.md`, mapping agent name→model +
effort (`build/maps/models.json` — CC alias + `effort`; GHCP ordered fallback list or host
default + `reasoning-effort`; see §5), neutral tools→platform tools, and neutral `skills`
→ preloaded skills (CC plugin-scoped `trailmix:<skill>`).

**Platform-only prose:** `<!-- only:claude -->` / `<!-- only:ghcp -->` … `<!-- /only -->`
blocks in skills, agent bodies, and `AGENTS.md` are kept (markers dropped) for that platform and
removed for the other; unbalanced markers fail the build. Used for CC's `${CLAUDE_PLUGIN_ROOT}`
helper path and GHCP's autopilot note in `trailmix-build`.

**Tool aliases** (`build/maps/tools.json`): neutral set mirrors GHCP aliases; map to CC caps.

| neutral | CC | GHCP |
|---|---|---|
| read | `Read` | `read` |
| edit | `Edit, Write` | `edit` |
| search | `Grep, Glob` | `search` |
| shell | `Bash` | `execute` |
| web | `WebSearch, WebFetch` | `web` |

**Instructions:** `AGENTS.md` is copied into each `dist/<platform>/AGENTS.md` as a bundled copy
(see §8) — not installed anywhere else, since there's no standalone installer. The same content
also becomes the `SessionStart` hook's payload (below).

**Hooks:** `AGENTS.md`'s content (SessionStart) and its Security section (SubagentStart) render
into each platform's `hooks/hooks.json` with a
different JSON shape per §1's table (shell-quoted for CC's plain-stdout `command`; JSON-wrapped
and shell-quoted again for GHCP's `bash`/`powershell` fields — always via `printf '%s'`, never
`echo`, since POSIX `sh`/`dash` interpret backslash escapes in `echo`'s argument by default while
`bash` doesn't, which silently corrupted the embedded JSON under `dash` until caught by testing).
CC's manifest doesn't need a `hooks` field (auto-discovered from the default `hooks/` folder like
`skills/`/`agents/`), GHCP's `plugin.json` must declare `"hooks": "hooks/hooks.json"` explicitly
(no default-folder convention there).

**Herdr app mod:** outside the platform loop — no skill/agent transforms apply. `src/herdr-app/`
is copied verbatim to `dist/herdr-app/`, then `mods/trailmix/trail-source.js` is written as
`export default <trail.mjs source as a JSON string>`. Herdr mods have no Node APIs and the app may
run on another machine than the space, so the mod passes that string to `node -e` through
`exec(…, { on: space.machine })`: `trail.mjs status --json` and the reader's actions (`approve`,
`drop`, `reopen`, `delete`) run where the trail files are, and nothing is installed there.
`verify.sh` checks the embedded source matches `trail.mjs` and that mod code uses only the mod
runtime's imports.

---

## 10. Token efficiency — where each lever lives

| Lever | Mechanism |
|---|---|
| JIT loading | tiny `SKILL.md`; detail in `refs/*.md` loaded only when the skill needs it |
| Subagents by context only | routine research stays inline; delegate independent investigations when useful and use a fresh context for review |
| Disk over chat | artifacts (`brief.md`, `report.md`) written to `.trailmix/…`; chat gets only the digest and the handoff summary |
| Cheap-model routing | explorer on a cheap model; reviewer pinned on Claude Code, host default on GHCP unless overridden |
| Evidence not logs | GORP: counts + exact commands + one-line findings, hard word caps |
| Terse + lean defaults | always-on style skills with safety carve-outs |
| Tool-def deferral | rely on each CLI's native deferred tool loading when >~30 tools |

---

## Open questions
- None.
