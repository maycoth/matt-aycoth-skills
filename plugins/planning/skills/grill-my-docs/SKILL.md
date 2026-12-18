---
name: grill-my-docs
description: Adversarial review of the planning docs before any code is written. Cold-reads the docs with a subagent, checks them against the doc standards, and questions the engineer about every gap, changing a doc only after the engineer decides. Use in a fresh session after the planning docs are written with grill-me-write-docs and before the first phase is built, or when asked whether the planning docs are ready to build from. Not for reviewing code.
license: MIT
compatibility: Written for Claude Code. The cold read needs subagents. Carries its own copy of doc-standards.md, so it needs no other skill, only planning docs in that layout.
argument-hint: "[work folder name]"
disable-model-invocation: true
---

# Grill my docs

Find what is wrong with the planning docs before the build does. Never change a doc on your own. Raise the problem, let the engineer decide, then write their decision into the doc.

Work to review: `planning-docs/$ARGUMENTS` at the repo root. If no name was given, use the only work folder outside the archive, or ask.

If this session wrote these docs, stop and ask the engineer to run this skill in a fresh session. A reviewer who watched the docs being written fills the gaps from memory.

Read [doc-standards.md](doc-standards.md) first. The docs are checked against it.

## 1. Cold read

Start a subagent that reads only Product.md, Architecture.md, DESIGN.md if present, and the work's Requirements.md and Implementation-plan.md. Ask it:

- In three sentences, what is being built, for whom, and why?
- What exactly would you build in Phase 1, and how would you know it was done?
- What did you have to guess?

Every wrong answer and every guess is a finding. The docs did not say it.

## 2. Reason from the problem

Read every planning doc and every debrief in `dev-context/`. For each goal in Product.md, ask whether the plan as written would deliver it, and whether something simpler would. Start from the client's problem, not from the solution on the page.

## 3. Checks

Run all of them. Each failure is a finding.

- Trace: every requirement names a goal, and every goal has a requirement, is already met by shipped work, or sits in future.md.
- Problems, not solutions: no requirement restates a client's proposed solution without the problem behind it.
- Tags: every requirement has one verify tag, `test` appears only where the standards allow it, and LLM behavior is tagged `eval`.
- Plan: every requirement is in exactly one phase, every phase says how it is verified, every phase is a slice that can be shown working, and no phase contains code.
- Blockers: every open question names what it blocks, blocked phases come last, and every Phase 0 item names the phase it unblocks.
- Sources: nothing contradicts a debrief, and disagreements between client stakeholders are listed, not settled silently.
- Consistency: terms match the glossary, and no doc contradicts another.
- Architecture: every stack choice has a reason, every agent has a job, tools, limits and approval points, and the data model covers every journey.

Word budgets are not checked here. Step 5 settles them, after the grill has added what the docs were missing.

## 4. Grill

List the findings in order of impact, meaning what would cause the most rework if left alone. Give no overall verdict. Then take them one at a time:

1. State the finding and where it is.
2. Ask the question it raises, with your recommended answer.
3. When the engineer decides, write the decision into the doc in as few words as it needs, and go to the next finding. Cut nothing else to make room, even when that takes the doc over its word budget. If they choose to leave the finding, record it under Accepted risks in the plan's Status.

When a finding needs outside facts, use a subagent or `/deep-research` and bring back only the conclusion.

## 5. Settle size

The grill adds words, so size is settled here, after it, and never by trimming along the way. Count every doc that has a word budget with `wc -w`. For each one over its budget, give the engineer the count and the budget, and ask which of these they want, with your recommendation:

- Cut. Propose the exact lines to remove or merge, starting with what the code or another doc already says. Change the doc only when the engineer agrees to them.
- Move or split. Move detail to where it has room: a phase's Decisions in the plan, or Decisions.md. If the work is too big for one folder, split it: whole journeys and their phases go to a new work folder and keep their requirement numbers.
- Raise. The work needs the room. Propose a number above the doc's count with the budget line included, since that line is counted too. When the engineer agrees to a number, write it and its reason on the first line under the doc's title, as doc-standards.md shows.

Count again after each change. A doc is settled when its count is inside its budget. If it is still over, or the change pushed another doc over, ask again.

## 6. Close

Run every check again, because an edit in step 4 or 5 can break a check that passed. Any failure the engineer has not already decided on is a new finding: take it back to step 4, then go through step 5 again. When none is left, report:

- the checks that pass now
- the accepted risks
- the budgets raised, each with its new number and reason
- the open client questions, as one message the engineer can send

The docs are ready when every doc is inside its budget and every remaining failure is an accepted risk or an open question that blocks only later phases.
