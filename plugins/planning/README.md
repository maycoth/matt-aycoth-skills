# Planning

Interview the engineer to write the planning docs, then check whether a fresh builder can work from them.

| | |
|---|---|
| Plugin | `planning` |
| Skills | [`grill-me-write-docs`](skills/grill-me-write-docs/SKILL.md), then [`grill-my-docs`](skills/grill-my-docs/SKILL.md) |
| Started by | A person starts each skill explicitly. |
| Leaves behind | Planning docs in `planning-docs/`, a readiness report and a draft of any open client questions |

## When to use it

- A new product, once the first debriefs are in `dev-context/`.
- A feature or a sprint on an existing product.
- Before any build. Start the first phase once the docs pass review and setup is complete.

Do not use it for a bug or a small tweak. Those need no planning docs. Use plan mode and fix it directly.

## The order

### 1. `grill-me-write-docs` writes the docs

```
/planning:grill-me-write-docs mvp
```

The argument is the work being planned: `mvp`, a feature name or a sprint name. It becomes the work folder under `planning-docs/`. Installed with the skills CLI, the command is `/grill-me-write-docs`.

The skill reads every debrief, and on an existing product also the project instructions, the product docs, `future.md` and the code the work will touch. On an existing product it first brings the product docs back in line with what shipped. Then it decides what to write:

| Situation | It writes, in this order |
|---|---|
| New product | `Product.md`, `Architecture.md`, `DESIGN.md` if there is a UI, then `Requirements.md` and `Implementation-plan.md` for the first piece of work. Project instructions and `REVIEW.md` are seeded last. |
| Feature or sprint on an existing product | `Requirements.md` and `Implementation-plan.md` in a new work folder. A product doc changes only where this work makes it untrue. |
| Bug or small tweak | Nothing. It says so and suggests plan mode. |

For each doc it asks what it needs, proposes an outline, then takes one section at a time and writes each section into the file as soon as it is settled. Nothing depends on the end of the conversation.

How it asks:

- One question at a time, with its recommended answer and the reason.
- Never what the debriefs, the docs or the code can answer.
- Every requested solution is pushed back to the problem behind it, so each requirement states its why.
- A question only the client can answer becomes an open question with what it blocks. Planning continues around it.

It finishes by parking what did not fit in `future.md`, committing the docs, and handing you the open client questions as one message you can send.

### 2. `grill-my-docs` reviews them, in a fresh session

```
/planning:grill-my-docs mvp
```

Run it in a new session, not the one that wrote the docs. A reviewer who watched the docs being written fills the gaps from memory. If the skill sees that its session wrote the docs, it stops and says so.

1. **Cold read once.** An independent reader explains the first slice, how to verify it and what could go wrong. The reviewer investigates guesses, dropping anything already answered or safely left to the builder.
2. **Reason from the problem.** For each goal in `Product.md`, would the plan deliver it? Would something simpler do?
3. **Check the whole plan.** Eight checks cover goals, problems, verify tags, phases, blockers, sources, consistency and architecture. Examples and assumptions need the same scrutiny as requirements.
4. **Grill.** The reviewer brings the highest-impact decision first, with evidence, a recommendation and an alternative where one exists. You decide one change at a time. One approval can cover several edits when they all follow from the same decision. Only explicitly accepted risks go into Status.
5. **Settle size.** Nothing unrelated is cut to make room during the grill. For each document over budget, approve specific cuts, a move or split, or a higher budget with a reason. Recount after each change.
6. **Verify and close.** The reviewer reruns the eight checks, recounts budgets and compares changes with the evidence and your decisions. After a substantial rewrite, a fresh reader checks only the effects of the edits. A new failure ends the review with a blocker and the correction needed.

Ready means a builder can deliver and verify the first slice after its named setup without inventing product behavior. The plan must be coherent, budgets met, and outstanding risks explicitly accepted. Open questions can block only later phases. The [Build loop](../build-loop/README.md) checks setup before coding.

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
CLAUDE.md or AGENTS.md, REVIEW.md, DESIGN.md      repo root
```

`<work>` is `mvp`, a feature name or a sprint name. The skills create these files. An existing product is recognised by `planning-docs/Product.md`.

Product docs last for the life of the product and are rewritten in place. Work docs cover one MVP, feature or sprint, and move to the archive when the work ships.

| Doc | Level | Holds | Word budget |
|---|---|---|---|
| `CLAUDE.md` or `AGENTS.md` | Product | Commands, conventions and gotchas the code doesn't show, and a map of these docs | 1,500 |
| `REVIEW.md` | Product | Review-only rules: check the diff against `Requirements.md` and the test policy, report what affects correctness, skip style | 500 |
| `Product.md` | Product | Purpose, users, vision in the client's words, goals with success signals, non-goals, glossary | 1,000 |
| `Architecture.md` | Product | Stack and why, system map, data model, agent design, constraints, what the design must leave room for | 2,000 |
| `DESIGN.md` | Product | The visual contract for UI work: direction, tokens, the UI kit and how to use it | None |
| `Decisions.md` | Product | Dated one-paragraph decisions, each with its reason. Appended to, never rewritten | None, read on demand |
| `future.md` | Product | Parked and upcoming work, about 60 words an item | 1,000 |
| `Requirements.md` | Work | Journeys with their surfaces and flow, then numbered requirements with a why and a verify tag, non-goals, open questions | 2,000 |
| `Implementation-plan.md` | Work | Status for handoff, Phase 0 (what a human must do), then phases as vertical slices that name their requirements | None, but Status stays short |

The rules behind the table:

- Focused docs with broad direction beat huge docs that are overly specific.
- The repo is the only shared memory. Whatever the next engineer needs goes in these docs.
- Rewrite, don't append. A doc at its budget gets shorter before it gets a new sentence. A budget counts every word in the file, the way `wc -w` does.
- The `grill-my-docs` review is the one exception. It writes each decision in first and settles size at its close, and it is the only place a budget is raised. A raised budget and its reason sit on the first line under the doc's title and replace the number in the table for that doc.
- Write down only what the code can't say: reasons, constraints, intent, and what isn't built yet.
- Keep decisions that bind the builder. Leave any choice between equally valid implementations to the build phase.

Every requirement carries exactly one verify tag: `test` (an automated test in CI, only where failure is costly or silent), `eval` (LLM behavior, scored on real examples before a release) or `check` (verified once in the running app, with the evidence in the pull request). `check` is the default.

The full outlines, examples and rules are in [`doc-standards.md`](skills/grill-me-write-docs/doc-standards.md). That file is what the skills load, so it is the one to trust if this README and it ever differ.

Two more things the workflow needs:

- **Plan mode off.** `grill-me-write-docs` writes files as it goes.
- **A git repository.** The docs are committed when planning finishes.

## The default stack

For a new product, `grill-me-write-docs` proposes a stack from [`default-stack.md`](skills/grill-me-write-docs/default-stack.md), names each default the project should depart from, and settles every layer with the engineer. The choices and their reasons go in `Architecture.md`.

The defaults are the author's house stack: Next.js on Vercel, Supabase or Neon, shadcn/ui or HeroUI Pro, Playwright. They are a starting point, not a requirement. To plan with a different house stack, fork this repo and edit `default-stack.md`.

## What it uses from Claude Code

- `/deep-research` or a subagent, when a decision needs outside facts such as a library, an API or a regulation.
- The AskUserQuestion tool, when the answer is a choice between named options.
- A fresh subagent with no inherited conversation for each independent read in `grill-my-docs`.

Without those tools, ask in plain text, research directly and use a separate fresh session for each independent read.

## Files in this plugin

```
skills/grill-me-write-docs/SKILL.md
skills/grill-me-write-docs/agents/openai.yaml
skills/grill-me-write-docs/doc-standards.md   layout and outline of every doc, and the word budgets
skills/grill-me-write-docs/default-stack.md   the house stack defaults
skills/grill-my-docs/SKILL.md
skills/grill-my-docs/agents/openai.yaml
skills/grill-my-docs/doc-standards.md         an identical copy, so the skill works when installed alone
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

See the [top-level README](../../README.md) for [Codex CLI installation](../../README.md#install-as-codex-cli-plugins), standalone skill names and team setup.

## Next

The [Build loop](../build-loop/README.md) builds the plan one phase at a time.
