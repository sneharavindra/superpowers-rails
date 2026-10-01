/**
 * Superpowers plugin for OpenCode v2
 *
 * Requires OpenCode v2.x. OpenCode v2's plugin loader only accepts a default
 * export shaped `{ id, setup }` (or `{ id, effect }`); named-export-only
 * plugins fail to load with:
 *
 *   PluginModule.LoadError: Plugin must export a default definition with an
 *   id and an effect or setup function.
 *
 * V2 API mapping (replaces the removed V1 hooks):
 *   V1 `config` hook                              -> ctx.skill.transform()
 *   V1 `experimental.chat.messages.transform`     -> ctx.session.hook("context", ...)
 *
 * See: https://opencode.ai/v2/docs/build/plugins/migrate-v1
 */

import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Simple frontmatter extraction (avoid dependency on skills-core for bootstrap)
const extractAndStripFrontmatter = (content) => {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { frontmatter: {}, content };

  const frontmatterStr = match[1];
  const body = match[2];
  const frontmatter = {};

  for (const line of frontmatterStr.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim();
      const value = line.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, '');
      frontmatter[key] = value;
    }
  }

  return { frontmatter, content: body };
};

// Normalize a path: trim whitespace, expand ~, resolve to absolute
const normalizePath = (p, homeDir) => {
  if (!p || typeof p !== 'string') return null;
  let normalized = p.trim();
  if (!normalized) return null;
  if (normalized.startsWith('~/')) {
    normalized = path.join(homeDir, normalized.slice(2));
  } else if (normalized === '~') {
    normalized = homeDir;
  }
  return path.resolve(normalized);
};

// Module-level cache for bootstrap content.
// The SKILL.md file does not change during a session, so reading + parsing it
// once eliminates redundant fs.existsSync + fs.readFileSync + regex work on
// every agent step.  See #1202 for the full analysis.
let _bootstrapCache = undefined; // undefined = not yet loaded, null = file missing

const getBootstrapContent = (superpowersSkillsDir) => {
  // Return cached result on subsequent calls
  if (_bootstrapCache !== undefined) return _bootstrapCache;

  // Try to load using-superpowers skill
  const skillPath = path.join(superpowersSkillsDir, 'using-superpowers', 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    _bootstrapCache = null;
    return null;
  }

  const fullContent = fs.readFileSync(skillPath, 'utf8');
  const { content } = extractAndStripFrontmatter(fullContent);

  const toolMapping = `**Tool Mapping for OpenCode:**
When skills request actions, substitute OpenCode equivalents:
- Create or update todos → \`todowrite\`
- \`Subagent (general-purpose):\` → \`task\` with \`subagent_type: "general"\`
- Invoke a skill → OpenCode's native \`skill\` tool
- Read files → \`read\`
- Create, edit, or delete files → \`apply_patch\`
- Run shell commands → \`bash\`
- Search files → \`grep\`, \`glob\`
- Fetch a URL → \`webfetch\`

Use OpenCode's native \`skill\` tool to list and load skills.`;

  _bootstrapCache = `<EXTREMELY_IMPORTANT>
You have superpowers.

**IMPORTANT: The using-superpowers skill content is included below. It is ALREADY LOADED - you are currently following it. Do NOT use the skill tool to load "using-superpowers" again - that would be redundant.**

${content}

${toolMapping}
</EXTREMELY_IMPORTANT>`;

  return _bootstrapCache;
};

// Scan the bundled skills directory and return Skill.Info entries for v2's
// ctx.skill.transform(). Mirrors what OpenCode's `skills.paths` config
// discovery does, but through the v2 plugin API.
const collectSkills = (superpowersSkillsDir) => {
  const skills = [];
  let entries;
  try {
    entries = fs.readdirSync(superpowersSkillsDir, { withFileTypes: true });
  } catch {
    return skills;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const skillPath = path.join(superpowersSkillsDir, entry.name, 'SKILL.md');
    if (!fs.existsSync(skillPath)) continue;

    try {
      const fullContent = fs.readFileSync(skillPath, 'utf8');
      const { frontmatter, content } = extractAndStripFrontmatter(fullContent);
      const name = frontmatter.name || entry.name;
      if (!frontmatter.description) continue; // description is required by Skill.Info
      skills.push({
        id: entry.name,
        name,
        description: frontmatter.description,
        location: skillPath,
        content,
      });
    } catch {
      // A malformed skill should not prevent the others from loading.
    }
  }

  return skills;
};

const createPlugin = async (ctx) => {
  const homeDir = os.homedir();
  const superpowersSkillsDir = path.resolve(__dirname, '../../skills');
  const envConfigDir = normalizePath(process.env.OPENCODE_CONFIG_DIR, homeDir);
  const configDir = envConfigDir || path.join(homeDir, '.config/opencode');

  // Guard: this plugin targets the v2 plugin API. On hosts that lack the v2
  // context domains, fail loudly instead of silently doing nothing.
  if (!ctx || typeof ctx.skill?.transform !== 'function' || typeof ctx.session?.hook !== 'function') {
    throw new Error(
      'superpowers-rails requires OpenCode v2 (plugin context with skill.transform and session.hook). ' +
        'Please upgrade: https://opencode.ai/v2'
    );
  }

  // Register the bundled skills directory via the v2 skill transform.
  // This replaces the v1 `config` hook that injected `skills.paths`.
  await ctx.skill.transform((editor) => {
    for (const skill of collectSkills(superpowersSkillsDir)) {
      if (!editor.get(skill.id)) {
        editor.add(skill);
      }
    }
  });

  // Inject bootstrap into the first user message of each model call.
  // This replaces the v1 `experimental.chat.messages.transform` hook.
  // Editing the context event affects only the outgoing model call, not
  // persisted history — so re-injecting on every call is correct and the
  // dedupe guard below only matters when the host reuses an array (#1202).
  await ctx.session.hook('context', (event) => {
    const bootstrap = getBootstrapContent(superpowersSkillsDir);
    if (!bootstrap) return;

    // Preferred: prepend a text part to the first user message (avoids the
    // token bloat and Qwen issues of repeated system messages — #750, #894).
    const messages = event.messages;
    if (Array.isArray(messages) && messages.length) {
      const firstUser = messages.find((m) => (m?.role ?? m?.info?.role) === 'user');
      const parts = firstUser?.parts;
      if (Array.isArray(parts) && parts.length) {
        if (parts.some((p) => p?.type === 'text' && p.text?.includes('EXTREMELY_IMPORTANT'))) return;
        const ref = parts[0];
        parts.unshift({ ...ref, type: 'text', text: bootstrap });
        return;
      }
    }

    // Fallback: if the message shape is unrecognized, inject as a system
    // instruction so the bootstrap is never silently dropped.
    if (Array.isArray(event.system) && !event.system.some((s) => s?.text?.includes('EXTREMELY_IMPORTANT'))) {
      event.system.push({ type: 'text', text: bootstrap });
    }
  });
};

// OpenCode v2 plugin definition. The loader requires a default export
// shaped `{ id, setup }` (or `{ id, effect }`).
export default {
  id: 'superpowers-rails',
  setup: createPlugin,
};
