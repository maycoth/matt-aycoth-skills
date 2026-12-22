---
name: grill-me-write-docs
description: Interviews the engineer one question at a time and writes the planning docs for a product, feature or sprint, one section at a time. Covers Product.md, Architecture.md, DESIGN.md, Requirements.md and Implementation-plan.md. Use to plan a new product, feature or sprint once the client context has been captured in dev-context, or to bring the product docs back in line with shipped code before a sprint. Not for bugs or small tweaks, which need no planning docs.
license: MIT
compatibility: Written for Claude Code. Uses the AskUserQuestion tool, subagents and /deep-research where they exist. The doc check needs Node. Carries doc-standards.md, check-docs.mjs and default-stack.md, so it needs no other skill.
argument-hint: "[mvp, feature name or sprint name]"
disable-model-invocation: true
---

# Grill me, write docs

Interview the engineer until each planning doc can be written, then write it with them a section at a time. You hold the pen. They make the decisions.

Work to plan: $ARGUMENTS. If that is empty, ask what is being planned and agree a short folder name for it.

Read [doc-standards.md](doc-standards.md) before anything else. It defines every doc: where it lives, its outline, its word budget and the verify tags. Paths below are relative to the repo root.

This skill writes files, so it cannot run in plan mode. If plan mode is on, ask the engineer to turn it off.

## 1. Load the context

- Fetch and start from the latest default branch, so no merged doc, debrief or code is missing. If an open pull request changes the planning docs or `dev-context/`, ask whether to work on top of it.
- Read every debrief in `dev-context/`. Open a raw source only to check a quote or fill a gap, but read it in full if it has no debrief. If the folder is missing or empty, the repo may keep client material out of Git. Look in the main checkout if this is a worktree, or ask where it is.
- If `planning-docs/Product.md` exists, this is an existing product. Read `CLAUDE.md`, the product docs and `future.md`.
- If the repo already has code, read what the new work will touch or could reuse.
- Say back in a few lines what the client wants, why, and what is still unknown. Go on when the engineer agrees.

## 2. Existing product: reconcile first

Skip this step for a bug or a small tweak, and go to step 3.

- List every line in the product docs that the code no longer matches, and fix each one with the engineer.
- Move the folders of shipped work to `planning-docs/archive/`.
- Offer the Next items in `future.md` as candidates for this work.

## 3. Decide what to write

| Situation | Write, in this order |
|---|---|
| New product | Product.md, Architecture.md, DESIGN.md if it has a UI, then Requirements.md and Implementation-plan.md for the first piece of work. Seed CLAUDE.md and REVIEW.md last. |
| Feature or sprint on an existing product | Requirements.md and Implementation-plan.md in a new work folder. Change a product doc only where this work makes it untrue. |
| Bug or small tweak | Nothing. Say so, and suggest plan mode and a direct fix. |

## 4. Write each doc

1. Ask what you need to know to draft it.
2. Propose its outline from doc-standards.md and adjust it with the engineer.
3. Take one section at a time. Ask what that section needs, then write it into the file. Write each section as soon as it is settled, and never hold a finished section in the conversation.
4. When the doc is complete, check it against its outline and its word budget if it has one, summarize it in five lines, and ask what is wrong.

## How to grill

- Ask one question at a time, with your recommended answer and its reason, so the engineer can accept or correct it.
- When the answer is a choice between named options, ask with the AskUserQuestion tool. Ask open questions in plain text.
- Never ask what the debriefs, the docs or the code can answer. Look it up and say what you found.
- Take decisions in order of dependency: purpose, then journeys, then requirements, then architecture, then the plan.
- Push every requested solution back to its problem. Ask what it is for, what happens today without it, and what the simplest thing is that gets the same outcome.
- Every requirement records its why and names the goal in Product.md that it serves. A requirement that serves no goal goes to future.md or is dropped.
- A question only the client can answer becomes an open question in Requirements.md, with what it blocks and a working assumption if one is safe. Keep planning everything it does not block.
- Write each decision into its doc when it is made. A choice that is hard to reverse and had a real alternative also gets a Decisions.md entry.
- Stop asking about a doc when the remaining unknowns would not change what gets built first.

## Stack

For a new product, read [default-stack.md](default-stack.md) and propose the stack from it, naming each default the project should depart from and why. Settle each layer with the engineer. Record each choice, its reason and its skill in Architecture.md, and add the skills and connectors the project needs to Phase 0 of the plan.

## Requirements and the plan

- Write each journey's surfaces and flow before its requirements, so the experience is decided before the details.
- Give every requirement a verify tag. The default is `check`. Use `test` only where doc-standards.md allows it.
- Phase 0 lists everything a human must do before or during the build: accounts, keys, access, client answers, design choices. Each item names the phase it unblocks.
- Each later phase is a vertical slice that can be shown working, small enough for one session and one pull request.
- Put the riskiest phase first and anything waiting on the client last.
- A phase records decisions and the requirements it delivers. It contains no code.

## Research

When a decision needs outside facts, such as a library, an API or a regulation, run `/deep-research` or a subagent and bring back the conclusion and its source.

## Finish

- Park what did not make it in `future.md`, about 60 words an item.
- Run the doc check that doc-standards.md describes, and fix what it reports about the docs you wrote. Leave the rest to the review:

      node "${CLAUDE_SKILL_DIR}/check-docs.mjs" planning-docs/<work>

- Commit the planning docs, and offer to push them or open a pull request, whichever the repo does.
- Give the engineer the open client questions as one message they can send.
- Tell the engineer that once the docs are merged or in an open pull request, the next step is the grill-my-docs skill in a fresh session, before any build.
