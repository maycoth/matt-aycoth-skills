# Product lifecycle

Installs all three workflows in one step. This plugin holds no skills of its own. It depends on `discovery`, `planning` and `build-loop`, and Claude Code installs those with it.

In [Codex CLI](../../README.md#install-as-codex-cli-plugins), install the three workflow plugins individually. CLI 0.147.0 installs this bundle without its dependencies.

| | |
|---|---|
| Plugin | `product-lifecycle` |
| Installs | [`discovery`](../discovery/README.md), [`planning`](../planning/README.md), [`build-loop`](../build-loop/README.md) |
| Skills you get | `capture-context`, `grill-me-write-docs`, `grill-my-docs`, `build-phase` |

## When to use it

- A team runs the whole path in one repo, from the first client call to ongoing sprints.
- An existing product is in continuous development. Every sprint touches all three workflows.

Install a single workflow plugin instead when a repo needs only one stage, such as planning alone.

## The whole path

| Step | Workflow | Skill | Who starts it | Leaves behind |
|---|---|---|---|---|
| 1 | [Discovery](../discovery/README.md) | `capture-context` | A person, the same day as the call | Source and debrief in `dev-context/` |
| 2 | [Planning](../planning/README.md) | `grill-me-write-docs` | A person | Planning docs in `planning-docs/` |
| 3 | Planning | `grill-my-docs` | A person, in a fresh session | Docs checked, risks accepted, open questions listed |
| 4 | [Build loop](../build-loop/README.md) | `build-phase`, once per phase | A person or the agent, in a fresh session | One pull request per phase |

Step 3 is the gate. No phase is built until the docs pass it. Step 4 repeats until the plan's last phase merges. Then the next sprint starts again at step 1.

### A new product

1. Debrief each client call the same day, and file the emails and documents that arrive.
2. Plan the product: `Product.md`, then `Architecture.md` with the stack chosen from the default stack, then `DESIGN.md` if it has a UI.
3. Plan the MVP: `Requirements.md`, then `Implementation-plan.md`.
4. Grill the docs in a fresh session. Check the draft client questions against the sources.
5. Send the verified questions to the client. Work continues around the phases they block.
6. Build the plan one phase at a time. A human clears each phase's Phase 0 items, reviews the pull request and merges.

## Continuous development of an existing product

A sprint on a live product runs the same path in small.

- **Each sprint starts with a small pass through Discovery and Planning.** One debrief, then `Requirements.md` and a plan for the sprint, in a new work folder.
- **Planning reads the code first.** It brings the product docs back in line with what shipped, moves shipped work folders to `planning-docs/archive/`, and offers the Next items in `future.md` as candidates.
- **The build loop is unchanged.** One phase, one fresh session, one pull request.
- **Bugs and small tweaks skip the planning docs.** Plan mode, fix, and a regression test if the bug reached the client.
- **With live data, be careful.** Migrations stay backward compatible, and risky changes ship behind a flag.
- **Run `/doctor prompt-audit` at the start of each sprint** to cut stale or conflicting instructions.

## What it expects in a project

Everything the three workflows expect. In short:

- A private git repository with a remote, a way to open pull requests, and CI.
- `dev-context/` for client sources and debriefs, and `planning-docs/` for the planning docs. The skills create both.
- Project instructions in `CLAUDE.md` or `AGENTS.md`, plus `REVIEW.md` and, for UI work, `DESIGN.md` at the repo root. Each skill reads the docs it needs.
- The repo as the only shared memory. Claude's auto memory stays on one machine, so whatever the next engineer needs goes in the docs.

Each workflow's README has the details: [Discovery](../discovery/README.md#what-it-expects-in-a-project), [Planning](../planning/README.md#what-it-expects-in-a-project) and [Build loop](../build-loop/README.md#what-it-expects-in-a-project).

## Install

Run both commands in the root of the project that should get the workflows. They write to `.claude/settings.json`, which you commit:

```bash
claude plugin marketplace add maycoth/matt-aycoth-skills --scope project
claude plugin install product-lifecycle@matt-aycoth-skills --scope project
```

The install reports the three dependencies it added. In `.claude/settings.json` you will see four entries under `enabledPlugins`, one for each plugin.

With the skills CLI there is no bundle to install. Take all four skills instead:

```bash
npx skills add maycoth/matt-aycoth-skills --skill '*'
```

See the [top-level README](../../README.md) for [Codex CLI installation](../../README.md#install-as-codex-cli-plugins), standalone skill names and team setup.

## Uninstalling

Uninstalling `product-lifecycle` leaves the three workflow plugins in place. Run `claude plugin prune --scope project` to remove the ones the bundle installed for you. Without `--scope project`, prune looks at user scope and leaves the project's plugins in place.

Prune only removes plugins that were installed automatically as dependencies. A workflow you installed yourself, for example `planning` before you added the bundle, stays until you remove it by name:

```bash
claude plugin uninstall planning@matt-aycoth-skills --scope project
```
