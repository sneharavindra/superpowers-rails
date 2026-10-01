# Superpowers Rails for OpenCode

Complete guide for using Superpowers Rails with [OpenCode.ai](https://opencode.ai).

## Requirements

**OpenCode v2.x or later.** The plugin uses the v2 plugin API (default export
with `id` + `setup`, `ctx.skill.transform`, and the `session.context` hook).
On OpenCode v1 it fails to load with a
`Plugin must export a default definition` warning in the server logs.

## Installation

Add superpowers-rails to the `plugins` array in your `opencode.json` (global or
project-level):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["superpowers-rails@git+https://github.com/sneharavindra/superpowers-rails.git"]
}
```

Restart OpenCode. The plugin installs through OpenCode's plugin manager and
registers all skills.

### Plugin-free fallback

If you prefer not to use the plugin (or the plugin API changes again), you can
register the skills directly via `skills.paths` after cloning the repo:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "skills": {
    "paths": ["./.opencode/superpowers-rails/skills"]
  }
}
```

This gives you all skills but skips the bootstrap injection, so agents will
need to load the `using-superpowers` skill explicitly.

Verify by asking: "Tell me about your superpowers"

OpenCode uses its own plugin install. If you also use Claude Code, Codex, or
another harness, install Superpowers separately for each one.

### Migrating from the old symlink-based install

If you previously installed superpowers using `git clone` and symlinks, remove the old setup:

```bash
# Remove old symlinks
rm -f ~/.config/opencode/plugins/superpowers.js
rm -rf ~/.config/opencode/skills/superpowers

# Optionally remove the cloned repo
rm -rf ~/.config/opencode/superpowers

# Remove skills.paths from opencode.json if you added one for superpowers
```

Then follow the installation steps above.

## Usage

### Finding Skills

Use OpenCode's native `skill` tool to list all available skills:

```
use skill tool to list skills
```

### Loading a Skill

```
use skill tool to load brainstorming
```

### Personal Skills

Create your own skills in `~/.config/opencode/skills/`:

```bash
mkdir -p ~/.config/opencode/skills/my-skill
```

Create `~/.config/opencode/skills/my-skill/SKILL.md`:

```markdown
---
name: my-skill
description: Use when [condition] - [what it does]
---

# My Skill

[Your skill content here]
```

### Project Skills

Create project-specific skills in `.opencode/skills/` within your project.

**Skill Priority:** Project skills > Personal skills > Superpowers skills

## Updating

OpenCode installs Superpowers through a git-backed package spec. Some OpenCode
and Bun versions pin that resolved git dependency in a lockfile or cache, so a
restart may not pick up the newest Superpowers commit. If updates do not appear,
clear OpenCode's package cache or reinstall the plugin.

To pin a specific version, use a branch or tag:

```json
{
  "plugins": ["superpowers-rails@git+https://github.com/sneharavindra/superpowers-rails.git#v6.1.1-rails"]
}
```

## How It Works

The plugin does two things:

1. **Injects bootstrap context** via the v2 `session.context` hook (`ctx.session.hook("context", ...)`), adding superpowers awareness to every model call.
2. **Registers the skills** via the v2 skill transform (`ctx.skill.transform(...)`), so OpenCode discovers all superpowers skills without symlinks or manual config.

### Tool Mapping

Skills speak in actions rather than naming any one runtime's tools. On OpenCode these resolve to:

- "Create a todo" / "mark complete in todo list" → `todowrite`
- `Subagent (general-purpose):` template → OpenCode's `task` tool with `subagent_type: "general"` (or `"explore"` for codebase exploration)
- "Invoke a skill" → OpenCode's native `skill` tool
- "Read a file" → `read`
- "Create a file" / "edit a file" / "delete a file" → `apply_patch`
- "Run a shell command" → `bash`
- "Search file contents" / "find files by name" → `grep`, `glob`
- "Fetch a URL" → `webfetch`

(Verified against the installed OpenCode CLI's tool inventory.)

## Troubleshooting

### Plugin not loading

1. Check OpenCode logs: `opencode run --print-logs "hello" 2>&1 | grep -i superpowers`
2. Verify the plugin line in your `opencode.json` uses the v2 `plugins` key (not `plugin`)
3. Make sure you're running OpenCode v2 or later (`opencode --version`). On v1
   the plugin fails with `Plugin must export a default definition with an id
   and an effect or setup function` in the server logs.

### Windows install issues

Some Windows OpenCode builds have upstream installer issues with git-backed
plugin specs, including cache paths for `git+https` URLs and Bun not finding
`git.exe` even when it works in a normal terminal. If OpenCode cannot install
the plugin, try installing with system npm and pointing OpenCode at the local
package:

```powershell
npm install superpowers-rails@git+https://github.com/sneharavindra/superpowers-rails.git --prefix "$HOME\.config\opencode"
```

Then use the installed package path in `opencode.json`:

```json
{
  "plugins": ["~/.config/opencode/node_modules/superpowers-rails"]
}
```

### Skills not found

1. Use OpenCode's `skill` tool to list available skills
2. Check that the plugin is loading (see above)
3. Each skill needs a `SKILL.md` file with valid YAML frontmatter

### Bootstrap not appearing

1. Check OpenCode logs for `failed to load plugin` — a missing default export
   or an OpenCode v1 host is the usual cause
2. Restart OpenCode after config changes

## Getting Help

- Report issues: https://github.com/sneharavindra/superpowers-rails/issues
- Main documentation: https://github.com/sneharavindra/superpowers-rails
- OpenCode docs: https://opencode.ai/docs/
