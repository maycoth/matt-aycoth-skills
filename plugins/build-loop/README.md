# Build loop

Builds one phase of an implementation plan from start to pull request. The loop is the same for an MVP and for ongoing work.

| | |
|---|---|
| Plugin | `build-loop` |
| Skill | [`build-phase`](skills/build-phase/SKILL.md) |
| Started by | A person, or the agent when asked to build a phase |
| Leaves behind | One pull request per phase, with the code, the tests, the doc changes and the evidence together |

## When to use it

- The planning docs exist and `grill-my-docs` has passed them. See [Planning](../planning/README.md).
- One phase at a time. Each phase runs in a fresh session and ends in one pull request.

Do not use it for a bug or a small tweak with no plan. Use plan mode, fix it, and add a regression test if the bug reached the client.

## The loop

1. **A human clears this phase's Phase 0 items**: accounts, keys, access, client answers, design choices.
2. **Start the skill in a fresh session.** Name the work folder and the phase:

   ```
   /build-loop:build-phase mvp 2
   ```

   Installed with the skills CLI, the command is `/build-phase`. Asking in plain words works too, such as "build phase 2 of the mvp plan". With no arguments, the skill reads the plan's Status and takes its current phase, or asks when more than one work folder is active.
3. **Before writing code**, the skill reads the project instructions, Status, this phase, its requirements and related questions. It checks facts, stops for missing setup and asks about unresolved decisions affecting this phase. Later blockers can wait.
4. **Implement.** Build one slice end to end on a branch. The builder chooses how to meet the agreed behavior, constraints and verification. A conflict between an example and a requirement needs clarification. Unrelated issues go under Known issues in Status.
5. **Test only what the tags call for.** See the test policy below.
6. **Verify each requirement and keep the evidence.** Then lint, typecheck and the full test suite must pass.
7. **Record.** Tick the phase, update the plan's Status, and fix every line in a product doc that this phase made untrue.
8. **Pull request and review.** One pull request, with each requirement and its evidence in the description. Review the branch for bugs, then have an independent reader check the diff against the phase's requirements. Fix what affects correctness and skip style.
9. **CI passes, a human merges, and the next phase starts.** The skill never merges.

## Test policy

The important things have tests and the unimportant things don't. Every requirement carries one verify tag, and the tag decides what the phase owes:

| Tag | What `build-phase` does | Evidence kept |
|---|---|---|
| `test` | Writes one automated test, named with the requirement number, such as "R2: an off-shift technician cannot be assigned" | The command and its output |
| `eval` | Adds the cases and the scoring rule, and runs them | The result |
| `check` | Verifies it once in the running app, in the browser or against the API. No automated test | A screenshot or the response |

- Nothing else gets a test: not presentational components, not framework behavior, not cases that can't happen.
- The one exception is a bug that reached the client, which gets a regression test with its fix.
- Tests go through real boundaries where they can, such as a real database and real routes. Mocks are for third parties and model calls.
- Test names carry the requirement number, so review can confirm that each `test` requirement has a test and each test has a reason.
- CI stays under five minutes. When it doesn't, tests are cut before runners are added.

## What it expects in a project

- **A reviewed plan.** `planning-docs/<work>/Implementation-plan.md` and `Requirements.md` in the format that [`doc-standards.md`](skills/build-phase/doc-standards.md) defines: a Status block, Phase 0 items tagged with the phase they unblock, and phases that name the requirements they deliver. The [Planning](../planning/README.md) workflow writes them. A plan written by hand to the same standard works too.
- **Project instructions** in `CLAUDE.md` or `AGENTS.md` covering install, run, test one file, lint and typecheck.
- **`REVIEW.md`** with the review rules. Planning seeds it.
- **Git and a way to open pull requests**, such as the `gh` CLI or a GitHub connector.
- **CI that runs the tests** on the pull request.
- **A way to run the app**, so `check` requirements can be verified in the browser or against the API.
- **The stack skills that `Architecture.md` names.** A project turns on only the skills and connectors for the stack it chose.

## What it uses from Claude Code

- `/code-review` for the bug review. `/verify` is built in too.
- A subagent for the review against the requirements. It must not have seen the build session.

Without `/code-review`, review the branch for bugs directly. If a subagent cannot start without inherited conversation history, use a separate fresh session for the requirements review.

## Why this plugin has no hooks

The checks a hook would run, such as lint and typecheck before a turn ends, use commands that differ in every project. Hooks also don't run in cloud threads. So `build-phase` runs those checks itself in step 6, and a rule that must always hold belongs in the project's CI.

## Files in this plugin

```
skills/build-phase/SKILL.md
skills/build-phase/doc-standards.md   a copy of the planning doc standards, so the skill works when installed alone
```

## Install

Run both commands in the root of the project that should get the workflow. They write to `.claude/settings.json`, which you commit:

```bash
claude plugin marketplace add maycoth/matt-aycoth-skills --scope project
claude plugin install build-loop@matt-aycoth-skills --scope project
```

Or the skill alone, for any agent:

```bash
npx skills add maycoth/matt-aycoth-skills --skill build-phase
```

See the [top-level README](../../README.md) for [Codex CLI installation](../../README.md#install-as-codex-cli-plugins), standalone skill names and team setup.

## Next

When the last phase merges, the work folder moves to `planning-docs/archive/`. The next sprint starts again at [Discovery](../discovery/README.md). See [Product lifecycle](../product-lifecycle/README.md) for how a sprint on a live product differs.
