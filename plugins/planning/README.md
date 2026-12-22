# Planning

Writes the planning docs for a product, feature or sprint by interviewing the engineer, then attacks those docs before any build starts.

| | |
|---|---|
| Plugin | `planning` |
| Skills | [`grill-me-write-docs`](skills/grill-me-write-docs/SKILL.md), then [`grill-my-docs`](skills/grill-my-docs/SKILL.md) |
| Started by | A person only. Claude never starts either skill on its own. |
| Leaves behind | Planning docs in `planning-docs/`, checked and ready to build from, and a list of open questions to send the client |

## When to use it

- A new product, once the first debriefs are in `dev-context/`.
- A feature or a sprint on an existing product.
- Before any build. Run `grill-my-docs` before the first phase. That is up to you, because `build-phase` doesn't check that it ran.

Do not use it for a bug or a small tweak. Those need no planning docs. Use plan mode and fix it directly.

## The order

### 1. `grill-me-write-docs` writes the docs

```
/planning:grill-me-write-docs mvp
```

The argument is the work being planned: `mvp`, a feature name or a sprint name. It becomes the work folder under `planning-docs/`. Installed with the skills CLI, the command is `/grill-me-write-docs`.

The skill starts from the latest docs and reads every debrief. If the repo already has code, it reads what the work will touch or could reuse. On an existing product it also reads `CLAUDE.md`, the product docs and `future.md`, and first brings the product docs back in line with what shipped. Then it decides what to write:

| Situation | It writes, in this order |
|---|---|
| New product | `Product.md`, `Requirements.md` for the first piece of work, `Architecture.md`, `DESIGN.md` if there is a UI, then `Implementation-plan.md`. `CLAUDE.md` and `REVIEW.md` are seeded last. |
| Feature or sprint on an existing product | `Requirements.md` and `Implementation-plan.md` in a new work folder. A product doc changes only where this work makes it untrue. |
| Bug or small tweak | Nothing. It says so and suggests plan mode. |

For each doc it asks what it needs, proposes an outline, then takes one section at a time and writes each section into the file as soon as it is settled. Nothing depends on the end of the conversation.

How it asks:

- One question at a time, with its recommended answer and the reason.
- Never what the debriefs, the docs or the code can answer.
- Every requested solution is pushed back to the problem behind it, so each requirement states its why.
- A question only the client can answer becomes an open question with what it blocks. Planning continues around it.

It finishes by parking what did not fit in `future.md`, running the doc check, committing the docs, and handing you the open client questions as one message you can send.

### 2. `grill-my-docs` reviews them, in a fresh session

```
/planning:grill-my-docs mvp
```

Run it in a new session, not the one that wrote the docs. A reviewer who watched the docs being written fills the gaps from memory. If the skill sees that its session wrote the docs, it stops and says so. It starts from the latest default branch, so merge the docs or open a pull request first. If an open pull request changes them, it asks whether to work on top of it.

To review only some topics, name them after the work folder, such as `/planning:grill-my-docs mvp billing and permissions`. Steps 1 to 4 then keep to those topics, and the close still checks everything.

1. **Cold read.** A subagent that has seen only the docs says what it would build in Phase 1 and in the two later phases that look hardest, where the code would go, and what it had to guess. Every wrong answer is a finding, and so is every guess that would cost rework if it were wrong.
2. **Reason from the problem.** For each goal in `Product.md`, would the plan as written deliver it, and would something simpler?
3. **Checks.** The doc check, a script, covers what a script can: every journey has a requirement, every requirement traces to a goal, carries one verify tag and sits in one phase, no phase needs a later one, and every number and link leads somewhere. The skill judges the rest: everything a journey's flow shows is in a requirement, nothing contradicts a debrief, open client questions block only the last phases, and the code that the plan reuses exists and can do what the plan asks.
4. **Grill.** Findings come in order of impact, with no overall verdict. Small fixes that change no decision are grouped into one. The skill never changes a doc on its own. It asks you about each finding, you decide, and it writes your decision into the doc. Nothing else is cut to make room, even when that takes a doc over its word budget. A finding you choose to leave is recorded as an accepted risk.
5. **Settle size.** Word budgets are settled after the grill, not during it. For each doc that ended over its budget you pick one: cut the lines the skill proposes, move the detail or split the work, or raise that doc's budget, to a number you agree to, with a reason. The skill counts again after each change and asks again while any doc is still over.
6. **Close.** Every check runs again, because an edit made along the way can break one that passed. A new failure goes back to the grill, and size is settled again after it. Then the skill commits the changes and offers to push them or open a pull request, because a build session sees only what is merged.

The docs are ready when every doc is inside its budget and every remaining failure is an accepted risk or an open question that blocks only later phases. Then the [Build loop](../build-loop/README.md) starts.

## What it expects in a project

Paths are relative to the repo root.

```
dev-context/                         sources and debriefs, reference only
planning-docs/Product.md
planning-docs/Architecture.md
planning-docs/Decisions.md
planning-docs/future.md
planning-docs/<work>/Requirements.md
planning-docs/<work>/Implementation-plan.md
planning-docs/archive/<work>/        shipped work
CLAUDE.md, REVIEW.md, DESIGN.md      repo root
```

`<work>` is `mvp`, a feature name or a sprint name. The skills create these files. An existing product is recognised by `planning-docs/Product.md`. A repo that holds several products gives each its own `planning-docs/<product>/`, laid out the same way, and the work folder is then named as `<product>/<work>`.

Product docs last for the life of the product and are rewritten in place. Work docs cover one MVP, feature or sprint, and the first planning session after the work ships moves them to the archive.

| Doc | Level | Holds | Word budget |
|---|---|---|---|
| `CLAUDE.md` | Product | Commands, conventions and gotchas the code doesn't show, and a map of these docs | 1,500 |
| `REVIEW.md` | Product | Review-only rules: check the diff against `Requirements.md` and the test policy, report what affects correctness, skip style | 500 |
| `Product.md` | Product | Purpose, users, vision in the client's words, goals with success signals, non-goals, glossary | 1,000 |
| `Architecture.md` | Product | Stack and why, system map with the folder each part lives in, data model, agent design, constraints, what the design must leave room for | 2,000 |
| `DESIGN.md` | Product | The visual contract for UI work: direction, tokens, the UI kit and how to use it | None |
| `Decisions.md` | Product | Dated decisions that are hard to reverse, newest first, each with its reason | None, read on demand |
| `future.md` | Product | Parked and upcoming work, about 60 words an item | 1,000 |
| `Requirements.md` | Work | Journeys with their surfaces and flow, then numbered requirements with a why and a verify tag, non-goals, open questions | 2,000 |
| `Implementation-plan.md` | Work | Status for handoff, Phase 0 (what a human must do), then phases as vertical slices that name their requirements | None, but Status stays short |

The rules behind the table:

- Focused docs with broad direction beat huge docs that are overly specific.
- The repo is the only shared memory. Whatever the next engineer needs goes in these docs.
- Rewrite, don't append. A doc at its budget gets shorter before it gets a new sentence. A budget counts every word in the file, the way `wc -w` does.
- The `grill-my-docs` review is the one exception. It writes each decision in first and settles size at its close, and it is the only place a budget is raised. A raised budget and its reason sit on the first line under the doc's title and replace the number in the table for that doc.
- Write down only what the code can't say: reasons, constraints, intent, and what isn't built yet.
- Plans record decisions, not code. The how is worked out during the phase.
- A fact goes where the session that needs it will look. A build session reads Status, its own phase, the requirements it delivers and the Phase 0 items it needs. So an issue that affects one or two phases goes in those phases, and Status holds only what affects more.

Every requirement carries exactly one verify tag: `test` (an automated test in CI, only where failure is costly or silent), `eval` (LLM behavior, scored on real examples before a release) or `check` (verified once in the running app, with the evidence in the pull request). `check` is the default.

The full outlines, examples and rules are in [`doc-standards.md`](skills/grill-me-write-docs/doc-standards.md). That file is what the skills load, so it is the one to trust if this README and it ever differ.

Three more things the workflow needs:

- **Plan mode off.** `grill-me-write-docs` writes files as it goes.
- **A git repository.** The docs are committed when planning finishes and again after the review.
- **Node.js 18 or later**, for the doc check. Without it, the skills check by hand against the rules listed at the top of the script.

## The default stack

For a new product, `grill-me-write-docs` proposes a stack from [`default-stack.md`](skills/grill-me-write-docs/default-stack.md), names each default the project should depart from, and settles every layer with the engineer. The choices and their reasons go in `Architecture.md`.

The defaults are the author's house stack: Next.js on Vercel, Supabase or Neon, shadcn/ui or HeroUI Pro, Playwright. They are a starting point, not a requirement. To plan with a different house stack, fork this repo and edit `default-stack.md`.

## What it uses from Claude Code

- `/deep-research` or a subagent, when a decision needs outside facts such as a library, an API or a regulation.
- The AskUserQuestion tool, when the answer is a choice between named options.
- A subagent, for the cold read in `grill-my-docs`.

In an agent without these, the skills still work: they ask in plain text and research inline. For the cold read, use a second fresh session.

## Files in this plugin

```
skills/grill-me-write-docs/SKILL.md
skills/grill-me-write-docs/doc-standards.md   layout and outline of every doc, and the word budgets
skills/grill-me-write-docs/check-docs.mjs     the doc check: tests a work folder against the standards
skills/grill-me-write-docs/default-stack.md   the house stack defaults
skills/grill-my-docs/SKILL.md
skills/grill-my-docs/doc-standards.md         an identical copy, so the skill works when installed alone
skills/grill-my-docs/check-docs.mjs           the same
```

## Install

Run both commands in the root of the project that should get the workflow. They write to `.claude/settings.json`, which you commit:

```bash
claude plugin marketplace add maycoth/matt-aycoth-skills --scope project
claude plugin install planning@matt-aycoth-skills --scope project
```

Or the skills alone, for any agent:

```bash
npx skills add maycoth/matt-aycoth-skills --skill grill-me-write-docs --skill grill-my-docs
```

See the [top-level README](../../README.md) for team setup and the difference between the two paths.

## Next

The [Build loop](../build-loop/README.md) builds the plan one phase at a time.
