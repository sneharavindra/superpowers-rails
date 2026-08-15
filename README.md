# Superpowers Rails

Superpowers Rails brings [Superpowers Rails](https://github.com/sneharavindra/superpowers-rails) — Jesse Vincent's software development methodology for coding agents, adapted for Rails 8+. The methodology is his; Superpowers Rails layers Rails 8+ best practices on top:

- **Rails 8+ convention skills** enhanced for modern Rails development
- **Rails 8+ testing patterns** with Turbo 8, system specs, and improved performance  
- **Rails 8+ architecture guidance** with Propshaft, Solid Queue, and service objects
- **Enhanced debugging** with Rails 8 error pages and logging improvements

[Superpowers Rails](https://github.com/sneharavindra/superpowers-rails) is a complete software development methodology for your coding agents, built on top of a set of composable skills and some initial instructions that make sure your agent uses them.


## We're Hiring!

We're hiring someone to help out full time with Superpowers community and code work. 
You can read about the job at https://primeradiant.com/jobs/superpowers-community-engineer/
If this sounds like someone you know, definitely send them our way.

## Quickstart

Give your agent Superpowers Rails: [Claude Code](#claude-code), [Codex CLI](#codex-cli), [Codex App](#codex-app), [Factory Droid](#factory-droid), [Gemini CLI](#gemini-cli), [OpenCode](#opencode), [Cursor](#cursor), [GitHub Copilot CLI](#github-copilot-cli).

## How it works

It starts from the moment you fire up your coding agent. As soon as it sees that you're building something, it *doesn't* just jump into trying to write code. Instead, it steps back and asks you what you're really trying to do. 

Once it's teased a spec out of the conversation, it shows it to you in chunks short enough to actually read and digest. 

After you've signed off on the design, your agent puts together an implementation plan that's clear enough for an enthusiastic junior engineer with poor taste, no judgement, no project context, and an aversion to testing to follow. It emphasizes true red/green TDD, YAGNI (You Aren't Gonna Need It), and DRY. 

Next up, once you say "go", it launches a *subagent-driven-development* process, having agents work through each engineering task, inspecting and reviewing their work, and continuing forward. It's not uncommon for Claude to be able to work autonomously for a couple hours at a time without deviating from the plan you put together.

There's a bunch more to it, but that's the core of the system. And because the skills trigger automatically, you don't need to do anything special. Your coding agent just has Superpowers.


## Sponsorship

If Superpowers Rails has helped you do stuff that makes money and you are so inclined, I'd greatly appreciate it if you'd consider [sponsoring my opensource work](https://github.com/sponsors/obra).

**Note:** This is a Rails-focused fork of Jesse Vincent's Superpowers. The original methodology and core concepts belong to him.


## Installation

Installation differs by harness. If you use more than one, install Superpowers separately for each one.

### Claude Code

Superpowers Rails is available via the [Sneha Ravindra marketplace](https://github.com/sneharavindra/claude-marketplace).

- Register the marketplace:

  ```bash
  /plugin marketplace add sneharavindra/claude-marketplace
  ```

- Install the plugin from this marketplace:

  ```bash
  /plugin install superpowers-rails@sneharavindra
  ```

### Codex CLI

Superpowers is available via the [official Codex plugin marketplace](https://github.com/openai/plugins).

- Open the plugin search interface:

  ```bash
  /plugins
  ```

- Search for Superpowers:

  ```bash
  superpowers
  ```

- Select `Install Plugin`.

### Codex App

Superpowers is available via the [official Codex plugin marketplace](https://github.com/openai/plugins).

- In the Codex app, click on Plugins in the sidebar.
- You should see `Superpowers` in the Coding section.
- Click the `+` next to Superpowers and follow the prompts.

### Factory Droid

- Register the marketplace:

  ```bash
  droid plugin marketplace add https://github.com/sneharavindra/superpowers-rails
  ```

- Install the plugin:

  ```bash
  droid plugin install superpowers-rails@sneharavindra
  ```

### Gemini CLI

- Install the extension:

  ```bash
  gemini extensions install https://github.com/sneharavindra/superpowers-rails
  ```

- Update later:

  ```bash
  gemini extensions update superpowers-rails
  ```

### OpenCode

OpenCode uses its own plugin install; install Superpowers Rails separately even if you
already use it in another harness.

- Tell OpenCode:

  ```
  Fetch and follow instructions from https://raw.githubusercontent.com/sneharavindra/superpowers-rails/refs/heads/main/.opencode/INSTALL.md
  ```

- Detailed docs: [docs/README.opencode.md](docs/README.opencode.md)

### Cursor

- In Cursor Agent chat, install from marketplace:

  ```text
  /add-plugin superpowers-rails
  ```

- Or search for "superpowers-rails" in the plugin marketplace.

### GitHub Copilot CLI

- Register the marketplace:

  ```bash
  copilot plugin marketplace add sneharavindra/claude-marketplace
  ```

- Install the plugin:

  ```bash
  copilot plugin install superpowers-rails@sneharavindra
  ```

## The Basic Workflow

1. **brainstorming** - Activates before writing code. Refines rough ideas through questions, explores alternatives, presents design in sections for validation. Saves design document.

2. **using-git-worktrees** - Activates after design approval. Creates isolated workspace on new branch, runs project setup, verifies clean test baseline.

3. **writing-plans** - Activates with approved design. Breaks work into bite-sized tasks (2-5 minutes each). Every task has exact file paths, complete code, verification steps.

4. **subagent-driven-development** or **executing-plans** - Activates with plan. Dispatches fresh subagent per task with two-stage review (spec compliance, then code quality), or executes in batches with human checkpoints.

5. **test-driven-development** - Activates during implementation. Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit. Deletes code written before tests.

6. **requesting-code-review** - Activates between tasks. Reviews against plan, reports issues by severity. Critical issues block progress.

7. **finishing-a-development-branch** - Activates when tasks complete. Verifies tests, presents options (merge/PR/keep/discard), cleans up worktree.

**The agent checks for relevant skills before any task.** Mandatory workflows, not suggestions.

## What's Inside

### Skills Library

**Testing**
- **test-driven-development** - RED-GREEN-REFACTOR cycle (includes testing anti-patterns reference)

**Debugging**
- **systematic-debugging** - 4-phase root cause process (includes root-cause-tracing, defense-in-depth, condition-based-waiting techniques)
- **verification-before-completion** - Ensure it's actually fixed

**Collaboration** 
- **brainstorming** - Socratic design refinement
- **writing-plans** - Detailed implementation plans
- **executing-plans** - Batch execution with checkpoints
- **dispatching-parallel-agents** - Concurrent subagent workflows
- **requesting-code-review** - Pre-review checklist
- **receiving-code-review** - Responding to feedback
- **using-git-worktrees** - Parallel development branches
- **finishing-a-development-branch** - Merge/PR decision workflow
- **subagent-driven-development** - Fast iteration with two-stage review (spec compliance, then code quality)

**Meta**
- **writing-skills** - Create new skills following best practices (includes testing methodology)
- **using-superpowers** - Introduction to the skills system

## Philosophy

- **Test-Driven Development** - Write tests first, always
- **Systematic over ad-hoc** - Process over guessing
- **Complexity reduction** - Simplicity as primary goal
- **Evidence over claims** - Verify before declaring success

Read [the original release announcement](https://blog.fsck.com/2025/10/09/superpowers/).

## About This Fork

Superpowers Rails is a Rails-focused fork of [Jesse Vincent's Superpowers](https://github.com/obra/superpowers) that adds:

- **Eight Rails convention skills** (models, controllers, views, policies, jobs, migrations, Stimulus, testing)
- **Rails-specific review pipeline** with convention enforcement
- **Rails 8+ enhancements** including modern testing patterns and architecture guidance
- **Rails workflow optimizations** for vertical slice planning and Hotwire development

**Upstream Superpowers** is a general-purpose software development methodology. This fork layers Rails best practices on top while maintaining compatibility with the core Superpowers philosophy.

**For general Superpowers contributions:** PRs should go to [obra/superpowers](https://github.com/obra/superpowers)
**For Rails-specific enhancements:** PRs go to this repository (sneharavindra/superpowers-rails)

The general contribution process for Superpowers Rails is below. Keep in mind that we don't generally accept contributions of new skills and that any updates to skills must work across all of the coding agents we support.

1. Fork the repository
2. Switch to the 'main' branch (this repo has no 'dev' branch)
3. Create a branch for your work
4. Follow the `writing-skills` skill for creating and testing new and modified skills
5. Submit a PR, being sure to fill in the pull request template.

Skill-behavior tests use the drill eval harness from [superpowers-evals](https://github.com/prime-radiant-inc/superpowers-evals/), cloned into `evals/` — see `evals/README.md` for setup. Plugin-infrastructure tests live at `tests/` and run via the relevant `run-*.sh` or `npm test`.

See `skills/writing-skills/SKILL.md` for the complete guide.

## Updating

Superpowers updates are somewhat coding-agent dependent, but are often automatic.

## License

MIT License - see LICENSE file for details

## Community

Superpowers Rails is a Rails-focused fork of [Jesse Vincent's Superpowers](https://github.com/obra/superpowers), maintained by [Sneha Ravindra](https://github.com/sneharavindra). 

- **Discord**: [Join us](https://discord.gg/35wsABTejz) for community support, questions, and sharing what you're building with Superpowers
- **Issues**: https://github.com/sneharavindra/superpowers-rails/issues
- **Release announcements**: [Sign up](https://primeradiant.com/superpowers/) to get notified about new versions
