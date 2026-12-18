# Product development workflows for Claude Code and Codex

Four skills in three workflows take a client product from the first call to ongoing sprints.

The workflows are opinionated. They keep client context, planning docs and build evidence in the repo, because the repo is the only memory a whole team shares. Each skill starts at a moment when a person starts something: a call just ended, planning begins, the docs need a hard look, a phase is ready to build.

```mermaid
flowchart LR
    source([Client call, email or document])
    subgraph discovery [Discovery]
        capture[capture-context]
    end
    subgraph planning [Planning]
        write[grill-me-write-docs] --> gate{grill-my-docs}
    end
    subgraph build [Build loop]
        phase[build-phase] --> pr([Pull request, a human merges])
    end
    source --> capture
    capture -->|debriefs| write
    gate -->|docs ready| phase
    pr -->|next phase| phase
    pr -->|next sprint| source
```

## What is in here

| Workflow | Plugin | Skills | Leaves behind |
|---|---|---|---|
| [Discovery](plugins/discovery/README.md) | `discovery` | `capture-context` | Each client source and its debrief, in `dev-context/` |
| [Planning](plugins/planning/README.md) | `planning` | `grill-me-write-docs`, then `grill-my-docs` | Planning docs in `planning-docs/`, checked before any build |
| [Build loop](plugins/build-loop/README.md) | `build-loop` | `build-phase` | One pull request per phase, with code, docs and evidence |
| [All three](plugins/product-lifecycle/README.md) | `product-lifecycle` | None of its own | Installs the three plugins above in one step in Claude Code |

Each workflow's README says when to use it, the order its skills run in, and what it expects in a project. [Product lifecycle](plugins/product-lifecycle/README.md) covers the whole path, and how a sprint on a live product differs from a new build.

Install [Claude Code plugins](#install-as-claude-code-plugins), [Codex CLI plugins](#install-as-codex-cli-plugins) or [standalone skills](#install-with-the-skills-cli). All paths deliver the same skill folders. [Which path to use](#which-path-to-use) covers the differences.

## Install as Claude Code plugins

Add the marketplace once. In a Claude Code session:

```
/plugin marketplace add maycoth/matt-aycoth-skills
```

Then install at project scope. From your shell, in the root of the repo that should get the workflows:

```bash
# everything
claude plugin install product-lifecycle@matt-aycoth-skills --scope project

# or one workflow
claude plugin install planning@matt-aycoth-skills --scope project
```

To do it inside a session instead, run `/plugin`, open the plugin from the **Discover** tab, and choose **Install for all collaborators on this repository (project scope)**. Typing `/plugin install planning@matt-aycoth-skills` in full skips that choice and installs at user scope.

Project scope records the plugin in the repo's `.claude/settings.json`, which you commit. The skills then appear under their plugin's name:

```
/discovery:capture-context
/planning:grill-me-write-docs
/planning:grill-my-docs
/build-loop:build-phase
```

### Set it up for a team

Commit the marketplace and the plugins to the project's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "matt-aycoth-skills": {
      "source": {
        "source": "github",
        "repo": "maycoth/matt-aycoth-skills"
      }
    }
  },
  "enabledPlugins": {
    "product-lifecycle@matt-aycoth-skills": true,
    "discovery@matt-aycoth-skills": true,
    "planning@matt-aycoth-skills": true,
    "build-loop@matt-aycoth-skills": true
  }
}
```

You can write that by hand, or let Claude Code write it. Run these in the repo root and commit the file they change:

```bash
claude plugin marketplace add maycoth/matt-aycoth-skills --scope project
claude plugin install product-lifecycle@matt-aycoth-skills --scope project
git add .claude/settings.json
git commit -m "Enable the product lifecycle workflows"
```

For one workflow, keep only its line under `enabledPlugins`.

What each teammate does after pulling:

1. Start Claude Code in the repo and accept the workspace trust dialog. Claude Code registers the marketplace only in a folder the person has trusted.
2. Run the install once in that clone, for the plugin the project enables. Committing `enabledPlugins` turns a plugin on, but it does not download it:

   ```bash
   # a project that enables the bundle
   claude plugin install product-lifecycle@matt-aycoth-skills --scope project

   # a project that enables one workflow
   claude plugin install planning@matt-aycoth-skills --scope project
   ```

3. Start a new session, or run `/reload-plugins` in an open one.

Until step 2 is done, the **Errors** tab in `/plugin` shows the plugin as enabled but not installed here. A teammate who wants a plugin off for themselves sets it to `false` under `enabledPlugins` in `.claude/settings.local.json`.

### Updates

Each plugin carries a version, and Claude Code fetches a new copy when that version changes. To pick up a release, in a session:

```
/plugin marketplace update matt-aycoth-skills
```

Or one plugin from your shell:

```bash
claude plugin update planning@matt-aycoth-skills
```

You can also turn on auto-update for the marketplace in `/plugin`, under **Marketplaces**. It is off by default for marketplaces that Anthropic does not run.

## Install as Codex CLI plugins

Add the marketplace once and install the workflows you need.

```bash
codex plugin marketplace add maycoth/matt-aycoth-skills
codex plugin add discovery@matt-aycoth-skills
codex plugin add planning@matt-aycoth-skills
codex plugin add build-loop@matt-aycoth-skills
```

Start a new session and use `/skills` or type `$` to select a skill such as `planning:grill-my-docs`. Codex CLI 0.147.0 reads this marketplace but installs `product-lifecycle` without its dependencies. That bundle contains no skills. Installing the three workflow plugins gives you all four skills.

## Install with the skills CLI

The [`skills` CLI](https://github.com/vercel-labs/skills) installs skill folders for Claude Code, Codex, Cursor and many other agents. It needs Node.js 22.20 or later.

```bash
# choose skills and agents interactively
npx skills add maycoth/matt-aycoth-skills

# list what the repo offers, without installing
npx skills add maycoth/matt-aycoth-skills --list

# one skill, for one agent
npx skills add maycoth/matt-aycoth-skills --skill build-phase --agent claude-code

# all four, for Claude Code, as plain copies, with no prompts
npx skills add maycoth/matt-aycoth-skills --skill '*' --agent claude-code --copy --yes

# all four, for Codex, as plain copies in .agents/skills/
npx skills add maycoth/matt-aycoth-skills --skill '*' --agent codex --copy --yes
```

It installs into the current project by default. Add `--global` to install for your user instead.

Depending on the agents and the install method you choose, the CLI either copies the skill folders into each agent's folder, such as `.claude/skills/`, or keeps one copy in `.agents/skills/` and puts symlinks in each agent's folder. Pass `--copy` to always get plain copies.

The CLI records what it installed in `skills-lock.json`. Commit that file with everything else the CLI wrote, including `.agents/skills/` when it exists, so the whole team runs the same copy. A committed symlink without its target is a broken skill in a fresh clone.

Standalone skills use their plain names. For example, run `/grill-my-docs mvp` in Claude Code or `$grill-my-docs mvp` in Codex CLI. To update committed copies, run `npx skills update` and commit the changed files and lockfile. Plugin updates leave those copies alone.

### What this path carries

The skills CLI copies skill folders and nothing else. For this repo that is everything that matters:

- **Nothing needs the full plugin.** No workflow depends on a hook, an agent, a command or an MCP server.
- **Each skill works when installed alone.** `grill-my-docs` and `build-phase` carry their own copy of `doc-standards.md`, so neither reaches into another skill's folder.
- **Each skill states what it needs** in the `compatibility` line of its `SKILL.md`. The READMEs stay behind in this repo, so that line is the note that travels with the skill.

What the skills expect from the agent that runs them:

| Skill | Needs | Without it |
|---|---|---|
| `capture-context` | A Circleback connector for meeting transcripts and Composio for email | Pass the transcript or thread as a file |
| `grill-me-write-docs` | Git. Uses AskUserQuestion, subagents and `/deep-research` where they exist | Asks in plain text and researches inline |
| `grill-my-docs` | Independent reader for the cold read and for checking a substantial rewrite | Use a separate fresh session for each independent read |
| `build-phase` | Git, a way to open pull requests and an independent reader | Review bugs directly if `/code-review` is missing. Use a second fresh session for the independent requirements review. |

Discovery and both planning skills require explicit invocation. They set [`disable-model-invocation` in Claude Code](https://code.claude.com/docs/en/skills#control-who-invokes-a-skill) and [`policy.allow_implicit_invocation: false` in Codex](https://learn.chatgpt.com/docs/build-skills) via `agents/openai.yaml`. Both agents can select `build-phase` when you ask to build a phase. Each skill reads its inputs from the request or command arguments.

## Which path to use

| Situation | Use |
|---|---|
| A team on Claude Code in the terminal, the desktop app or an IDE | The plugins, at project scope |
| Claude Code cloud sessions and project threads | The skills CLI, with the skills committed to the repo's `.claude/skills/` |
| Codex CLI | The three workflow plugins, or the skills CLI for a copy pinned to the project |
| Codex IDE extension or another agent such as Cursor | The skills CLI |
| Trying one skill | The skills CLI with `--skill` |

Two things to know before you choose:

- **Cloud sessions do not add marketplaces from a repo's settings.** A plugin enabled in `.claude/settings.json` loads on each person's machine, but an Anthropic-hosted cloud session never registers the marketplace, so the plugin does not load there. Cloud sessions do load skills committed under `.claude/skills/`, which is what the skills CLI writes. The other route is to add the plugin to your claude.ai account. See the Cloud session tab of [Install a plugin](https://code.claude.com/docs/en/plugins/install#install-a-plugin).
- **Pick one path per agent in a repo.** Installing a skill both ways can make it appear twice, for example as `/build-phase` and `/build-loop:build-phase` in Claude Code.

## What the workflows expect in a project

The skills create and maintain this layout. Paths are relative to the repo root.

```
dev-context/                         client sources and debriefs, reference only
planning-docs/Product.md
planning-docs/Architecture.md
planning-docs/Decisions.md
planning-docs/future.md
planning-docs/<work>/Requirements.md
planning-docs/<work>/Implementation-plan.md
planning-docs/archive/<work>/        shipped work
CLAUDE.md or AGENTS.md, REVIEW.md, DESIGN.md      repo root
```

- Plans settle behavior, constraints, dependencies and verification. When two implementations meet the same commitments, the builder chooses.
- Most planning docs have a word budget. A doc at its budget gets shorter before it gets a new sentence. Only the `grill-my-docs` review adds first, and only the engineer raises a budget.
- Every requirement carries one verify tag: `test`, `eval` or `check`. Automated tests exist only where a tag or a past bug calls for one.
- Each build phase runs in a fresh session and ends in one pull request that a human merges.
- The project is a git repository with a remote, a way to open pull requests, and CI.

The details are in each workflow's README. The full standard that the skills load is [`doc-standards.md`](plugins/planning/skills/grill-me-write-docs/doc-standards.md).

## Repo layout

```
.claude-plugin/marketplace.json        the marketplace: four plugin entries
evals/grill-my-docs.md                 synthetic cases for both agents
plugins/
  discovery/
    .claude-plugin/plugin.json
    README.md                          the Discovery workflow
    skills/capture-context/
  planning/
    .claude-plugin/plugin.json
    README.md                          the Planning workflow
    skills/grill-me-write-docs/        includes doc-standards.md and default-stack.md
    skills/grill-my-docs/              includes doc-standards.md
  build-loop/
    .claude-plugin/plugin.json
    README.md                          the Build loop workflow
    skills/build-phase/                SKILL.md, doc-standards.md
  product-lifecycle/
    .claude-plugin/plugin.json         depends on the three plugins above
    README.md                          the whole path, and continuous development
scripts/
  check.sh                             validates manifests, skills and the shared file
  sync-doc-standards.sh                copies doc-standards.md to the skills that carry it
.github/workflows/check.yml            runs scripts/check.sh on every pull request
```

The skills CLI finds the skills through `.claude-plugin/marketplace.json`, so there is one copy of each skill and both install paths read it.

## Maintaining this repo

- **`doc-standards.md` lives in three skill folders.** The copy in `plugins/planning/skills/grill-me-write-docs/` is the source. After editing it, run `scripts/sync-doc-standards.sh` to update the other two.
- **Bump the version when a plugin changes.** Each `plugin.json` pins a `version`, and people who installed the plugin get a new copy only when it changes. A change to `doc-standards.md` touches both `planning` and `build-loop`.
- **Run `scripts/check.sh` before pushing.** It checks that the three copies match, that the marketplace and every plugin pass `claude plugin validate --strict`, that the skills CLI finds all four skills, and that a changed plugin has a new version. CI runs the same script on every pull request.
- **Try a change before releasing it.** `claude --plugin-dir ./plugins` loads every plugin from your checkout for one session. Run the [review scenarios](evals/grill-my-docs.md) in both agents when you change planning behavior. CI checks packaging, while these scenarios check judgment.

## Credits

- `grill-me-write-docs` combines the doc-coauthoring skill from [Anthropic's skills](https://github.com/anthropics/skills) with grill-with-docs from [Matt Pocock's skills](https://github.com/mattpocock/skills).
- Three ideas come from the [Compound Engineering plugin](https://github.com/EveryInc/compound-engineering-plugin): review as part of the build step, each lesson stored in its cheapest form, and no code in plans.

## License

[MIT](LICENSE)
