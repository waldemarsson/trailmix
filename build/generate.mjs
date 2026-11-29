#!/usr/bin/env node
// trailmix generator — neutral src/ -> dist/{claude,ghcp,herdr-app}/
// Zero-dependency. Node >= 16.7 (uses fs.cpSync).
// dist/{claude,ghcp}/ are real, self-contained plugins — the only supported install path is
// each CLI's marketplace/plugin system (see the root .claude-plugin/ and .github/plugin/
// marketplace.json stubs writeRootMarketplaces() emits). No standalone/flat installer.
//
// Emits, per platform:
//   dist/<p>/skills/**            copied verbatim (frontmatter is the portable common subset)
//   dist/<p>/agents/<name>.<ext>  frontmatter transformed (agent name->model, neutral tools->platform)
//   dist/<p>/hooks/hooks.json     SessionStart hook — the one thing actually loaded automatically
//   dist/<p>/AGENTS.md            bundled reference only; not auto-loaded from inside a plugin
//
// Plus dist/herdr-app/ — a Herdr desktop app mod package (not a plugin): src/herdr-app/ copied
// verbatim, plus mods/trailmix/trail-source.js embedding trail.mjs so the mod can run it on any
// machine without installing anything there.

import {
  readFileSync,
  writeFileSync,
  readdirSync,
  rmSync,
  mkdirSync,
  cpSync,
  renameSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");
const models = JSON.parse(readFileSync(join(ROOT, "build/maps/models.json"), "utf8"));
const tools = JSON.parse(readFileSync(join(ROOT, "build/maps/tools.json"), "utf8"));
const meta = JSON.parse(readFileSync(join(SRC, "meta/plugin.meta.json"), "utf8"));

const PLATFORMS = {
  claude: { dir: "claude", agentExt: ".md" },
  ghcp: { dir: "ghcp", agentExt: ".agent.md" },
};

// --- minimal frontmatter parser (controlled inputs: single-line values, inline arrays) ---
function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error("missing frontmatter");
  const [, fm, body] = m;
  const data = {};
  for (const line of fm.split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const [, key, raw] = kv;
    data[key] = parseValue(raw.trim());
  }
  return { data, body: body.replace(/^\r?\n/, "") };
}

function parseValue(raw) {
  if (raw.startsWith("[") && raw.endsWith("]")) {
    return raw
      .slice(1, -1)
      .split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
  }
  if (raw === "true") return true;
  if (raw === "false") return false;
  return raw.replace(/^["']|["']$/g, "");
}

function yamlQuote(s) {
  return `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function mapTools(neutral, platform) {
  const out = [];
  for (const t of neutral || []) {
    const entry = tools[t];
    if (!entry) throw new Error(`unknown tool alias: ${t}`);
    out.push(...entry[platform]);
  }
  return out;
}

// No read-only flag is emitted: neither platform has a read-only-shell primitive. The explorer is
// read-only by its tools; the reviewer needs shell for `git diff`, so its read-only is prompt
// discipline in the agent body.
// Model + effort come from models.json. GHCP's `model` may be an ordered fallback list; CC's is
// one alias. A platform with no entry gets no `model:` line: the GHCP reviewer's model is picked
// per trail and passed at dispatch. `skills` preloads full skill content into the agent at
// startup — CC resolves plugin skills by their namespaced name (`trailmix:gorp`), GHCP by the
// plain folder name.
function renderAgent(data, body, platform, neutralName) {
  const m = models[neutralName];
  if (!m) throw new Error(`no model mapping for agent: ${neutralName}`);
  // A typo'd key would silently drop a model, so only known keys pass.
  const bad = Object.keys(m).filter((k) => !(k in PLATFORMS) && k !== "effort");
  if (bad.length) throw new Error(`models.json ${neutralName}: unknown key ${bad.join(", ")}`);
  if (!m.claude) throw new Error(`models.json ${neutralName}: missing claude model`);
  if (Array.isArray(m.ghcp) && !m.ghcp.length) throw new Error(`models.json ${neutralName}: empty ghcp list (omit the key instead)`);
  const model = Array.isArray(m[platform]) ? `[${m[platform].join(", ")}]` : m[platform];
  const mapped = mapTools(data.tools, platform);
  const lines = ["---", `name: ${data.name}`, `description: ${yamlQuote(data.description)}`];
  if (platform === "claude") {
    lines.push(`tools: ${mapped.join(", ")}`);
  } else {
    lines.push(`tools: [${mapped.map((t) => `"${t}"`).join(", ")}]`);
  }
  if (model) lines.push(`model: ${model}`);
  if (m.effort) lines.push(`${platform === "claude" ? "effort" : "reasoning-effort"}: ${m.effort}`);
  if (data.skills?.length) {
    const names = platform === "claude" ? data.skills.map((n) => n.replace(/^trailmix-/, `${meta.name}:`)) : data.skills;
    lines.push(`skills: [${names.join(", ")}]`);
  }
  lines.push("---", "", body);
  return lines.join("\n");
}

// Platform-only prose: `<!-- only:claude -->` … `<!-- /only -->` (or `only:ghcp`). The block's
// lines are kept for that platform (markers dropped) and removed for the other. Lets one source
// use a platform feature — e.g. CC's ${CLAUDE_PLUGIN_ROOT} substitution in skill text — without
// leaking it into the other build.
// A dropped block also takes one blank line after it, so removal doesn't leave a double gap.
const ONLY = /^<!-- only:(claude|ghcp) -->\r?\n([\s\S]*?)^<!-- \/only -->(?:\r?\n)?(\r?\n)?/gm;
function platformBlocks(text, platform) {
  const out = text.replace(ONLY, (_, p, inner, gap = "") => (p === platform ? inner + gap : ""));
  if (/<!-- \/?only/.test(out)) throw new Error("unbalanced <!-- only:… --> block");
  return out;
}

function json(obj) {
  return JSON.stringify(obj, null, 2) + "\n";
}

// Every trailmix-prefixed skill/agent name, derived from src/ so a new one can't be missed;
// longest first so a name that's a prefix of another replaces correctly.
const NAMESPACED_NAMES = [
  ...readdirSync(join(SRC, "skills")),
  ...readdirSync(join(SRC, "agents")).map((f) => f.replace(/\.agent\.md$/, "")),
]
  .filter((n) => n.startsWith("trailmix-"))
  .sort((a, b) => b.length - a.length);

// Claude Code auto-prefixes every skill/agent in a plugin with the plugin's own name
// (`trailmix:discuss`), so the manual `trailmix-` prefix baked into src/ for GHCP's benefit
// (GHCP never auto-namespaces) would double up there. Strip it for CC's dist output only.
function stripNamespace(text) {
  let out = text;
  for (const name of NAMESPACED_NAMES) {
    out = out.split(name).join(name.slice("trailmix-".length));
  }
  return out;
}

function transformTree(dir, transform) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      transformTree(p, transform);
    } else if (entry.name.endsWith(".md")) {
      const content = readFileSync(p, "utf8");
      const out = transform(content);
      if (out !== content) writeFileSync(p, out);
    }
  }
}

// Root-level marketplace catalogs, so `/plugin marketplace add owner/repo` (which clones the
// whole repo, no subdirectory support) resolves: each entry's relative "source" points into the
// per-platform dist/ dir, which still carries the real plugin.json for that platform.
function writeRootMarketplaces() {
  const owner = { name: meta.author?.name || meta.name };

  mkdirSync(join(ROOT, ".claude-plugin"), { recursive: true });
  writeFileSync(
    join(ROOT, ".claude-plugin/marketplace.json"),
    json({
      name: meta.marketplaceName,
      owner,
      plugins: [{ name: meta.name, source: "./dist/claude", description: meta.description }],
    })
  );

  mkdirSync(join(ROOT, ".github/plugin"), { recursive: true });
  writeFileSync(
    join(ROOT, ".github/plugin/marketplace.json"),
    json({
      name: meta.marketplaceName,
      owner,
      metadata: { description: meta.description, version: meta.version },
      plugins: [
        {
          name: meta.name,
          description: meta.description,
          version: meta.version,
          source: "./dist/ghcp",
        },
      ],
    })
  );
}

// Hooks — the only always-on delivery mechanism (no installer writes a root CLAUDE.md/AGENTS.md).
// SessionStart injects the full AGENTS.md core at every session boundary — matches how
// Superpowers' SessionStart hook injects its full using-superpowers meta-skill rather than a
// short pointer. Subagents never see that context, so SubagentStart injects just the core's
// Security section into trailmix's own agents (matched by name).
// CC: SessionStart matcher covers every boundary; plain stdout becomes context. SubagentStart
// needs the hookSpecificOutput JSON; plugin agents are named `trailmix:<agent>`.
// GHCP: sessionStart fires on startup/resume/new (no matcher; nothing fires after compaction);
// both events take the {"additionalContext": ...} JSON shape, from a bash and a powershell
// command since Copilot CLI runs on Windows too.
function writeHooks(base, platform, message, security) {
  mkdirSync(join(base, "hooks"), { recursive: true });
  const bash = (s) => `printf '%s' ${shellQuote(s)}`;
  const ps = (s) => `Write-Output '${s.replace(/'/g, "''")}'`;

  if (platform === "claude") {
    const subagent = JSON.stringify({ hookSpecificOutput: { hookEventName: "SubagentStart", additionalContext: security } });
    writeFileSync(
      join(base, "hooks/hooks.json"),
      json({
        hooks: {
          SessionStart: [
            { matcher: "startup|resume|clear|compact|fork", hooks: [{ type: "command", command: bash(message) }] },
          ],
          SubagentStart: [{ matcher: `^${meta.name}:`, hooks: [{ type: "command", command: bash(subagent) }] }],
        },
      })
    );
  } else {
    const session = JSON.stringify({ additionalContext: message });
    const subagent = JSON.stringify({ additionalContext: security });
    writeFileSync(
      join(base, "hooks/hooks.json"),
      json({
        version: 1,
        hooks: {
          sessionStart: [{ type: "command", bash: bash(session), powershell: ps(session) }],
          subagentStart: [{ type: "command", matcher: `${meta.name}-`, bash: bash(subagent), powershell: ps(subagent) }],
        },
      })
    );
  }
}

// The core's `## Security` section, verbatim — what every trailmix subagent must also obey.
function securitySection(md) {
  const m = md.match(/^## Security[^\n]*\n[\s\S]*?(?=^## |(?![\s\S]))/m);
  if (!m) throw new Error("src/instructions/AGENTS.md has no '## Security' section");
  return m[0].trim() + "\n";
}

function shellQuote(s) {
  return `'${String(s).replace(/'/g, `'\\''`)}'`;
}

// Emit plugin manifest + marketplace catalog per platform.
// CC:   .claude-plugin/plugin.json           + .claude-plugin/marketplace.json
// GHCP: plugin.json (root)                    + .github/plugin/marketplace.json
// Both marketplaces list this dir as a single plugin with source ".".
function writePackaging(base, platform) {
  const owner = { name: meta.author?.name || meta.name };

  if (platform === "claude") {
    const manifest = {
      name: meta.name,
      description: meta.description,
      version: meta.version,
      author: meta.author,
      license: meta.license,
    };
    if (meta.homepage) manifest.homepage = meta.homepage;
    if (meta.repository) manifest.repository = meta.repository;
    if (meta.keywords) manifest.keywords = meta.keywords;
    mkdirSync(join(base, ".claude-plugin"), { recursive: true });
    writeFileSync(join(base, ".claude-plugin/plugin.json"), json(manifest));
    writeFileSync(
      join(base, ".claude-plugin/marketplace.json"),
      json({
        name: meta.marketplaceName,
        owner,
        plugins: [{ name: meta.name, source: ".", description: meta.description }],
      })
    );
  } else {
    const manifest = {
      name: meta.name,
      description: meta.description,
      version: meta.version,
      author: meta.author,
      license: meta.license,
      agents: "agents/",
      skills: "skills/",
      hooks: "hooks/hooks.json",
    };
    if (meta.homepage) manifest.homepage = meta.homepage;
    if (meta.repository) manifest.repository = meta.repository;
    if (meta.keywords) manifest.keywords = meta.keywords;
    writeFileSync(join(base, "plugin.json"), json(manifest));
    mkdirSync(join(base, ".github/plugin"), { recursive: true });
    writeFileSync(
      join(base, ".github/plugin/marketplace.json"),
      json({
        name: meta.marketplaceName,
        owner,
        metadata: { description: meta.description, version: meta.version },
        plugins: [
          { name: meta.name, description: meta.description, version: meta.version, source: "." },
        ],
      })
    );
  }
}

// Skills are copied verbatim (never frontmatter-parsed), so a malformed SKILL.md would ship
// silently. Assert each one has the portable common-subset keys before we build anything.
function validateSkills() {
  const skillsDir = join(SRC, "skills");
  for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const p = join(skillsDir, entry.name, "SKILL.md");
    const text = readFileSync(p, "utf8");
    const { data } = parseFrontmatter(text);
    if (!data.name) throw new Error(`skill missing frontmatter 'name': ${p}`);
    if (!data.description) throw new Error(`skill missing frontmatter 'description': ${p}`);
    assertPlainScalars(text, p);
  }
}

// Hosts parse skill frontmatter with real YAML parsers, and ours is lenient. In an unquoted value,
// including a wrapped continuation line, `: ` starts a mapping and ` #` starts a comment, so either
// breaks the skill on load (GHCP: "mapping values are not allowed in this context").
function assertPlainScalars(text, p) {
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)[1];
  fm.split(/\r?\n/).forEach((line, i) => {
    const value = /^\s/.test(line) ? line.trim() : (line.match(/^[A-Za-z_][\w-]*:\s*(.*)$/)?.[1] ?? "");
    if (/^["'[]/.test(value)) return;
    if (/:(\s|$)|\s#/.test(value)) {
      throw new Error(`${p}: frontmatter line ${i + 2} has ': ' or ' #' in an unquoted value — reword or quote it`);
    }
  });
}

function writeHerdrApp() {
  const base = join(DIST, "herdr-app");
  cpSync(join(SRC, "herdr-app"), base, { recursive: true });
  const trail = readFileSync(join(SRC, "skills/trailmix-trailhead/refs/trail.mjs"), "utf8");
  writeFileSync(
    join(base, "mods/trailmix/trail-source.js"),
    `// Generated from src/skills/trailmix-trailhead/refs/trail.mjs — do not edit.\nexport default ${JSON.stringify(trail)};\n`
  );
}

function generate() {
  validateSkills();
  rmSync(DIST, { recursive: true, force: true });

  for (const [, p] of Object.entries(PLATFORMS)) {
    const base = join(DIST, p.dir);
    mkdirSync(join(base, "agents"), { recursive: true });

    // skills — copy, resolve platform-only blocks, then for CC strip the manual trailmix- prefix
    // (plugin auto-namespaces)
    cpSync(join(SRC, "skills"), join(base, "skills"), { recursive: true });
    if (p.dir === "claude") {
      for (const entry of readdirSync(join(base, "skills"))) {
        if (!entry.startsWith("trailmix-")) continue;
        renameSync(join(base, "skills", entry), join(base, "skills", stripNamespace(entry)));
      }
    }
    transformTree(join(base, "skills"), (t) => {
      const out = platformBlocks(t, p.dir);
      return p.dir === "claude" ? stripNamespace(out) : out;
    });

    // AGENTS.md — bundled reference copy AND the source of the SessionStart hook's injected
    // content below. Neither CLI auto-loads a file named AGENTS.md/CLAUDE.md from inside an
    // installed plugin, so this file itself never reaches a session; the hook is what's active.
    const agentsMd = platformBlocks(readFileSync(join(SRC, "instructions/AGENTS.md"), "utf8"), p.dir);
    const platformAgentsMd = p.dir === "claude" ? stripNamespace(agentsMd) : agentsMd;
    writeFileSync(join(base, "AGENTS.md"), platformAgentsMd);

    // agents — transform frontmatter (and for CC, strip the manual namespace prefix)
    for (const file of readdirSync(join(SRC, "agents"))) {
      if (!file.endsWith(".agent.md")) continue;
      let { data, body } = parseFrontmatter(readFileSync(join(SRC, "agents", file), "utf8"));
      const neutralName = data.name;
      body = platformBlocks(body, p.dir);
      if (p.dir === "claude") {
        data = { ...data, name: stripNamespace(data.name), description: stripNamespace(data.description) };
        body = stripNamespace(body);
      }
      const outName = data.name + p.agentExt;
      writeFileSync(join(base, "agents", outName), renderAgent(data, body, p.dir, neutralName));
    }

    // SessionStart hook — injects the full always-on core (AGENTS.md), since neither CLI
    // auto-loads it from inside a plugin. Same content already computed above for the
    // bundled AGENTS.md copy.
    writeHooks(base, p.dir, platformAgentsMd, securitySection(platformAgentsMd));

    // plugin manifest + marketplace catalog
    writePackaging(base, p.dir);
  }

  writeHerdrApp();
  writeRootMarketplaces();
  console.log("generated dist/claude, dist/ghcp, dist/herdr-app, and root marketplace catalogs");
}

generate();
