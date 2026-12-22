---
name: grill-my-docs
description: Adversarial review of the planning docs before any code is written. Cold-reads the docs with a subagent, checks them against the doc standards, and questions the engineer about every gap, changing a doc only after the engineer decides. Use in a fresh session after the planning docs are written with grill-me-write-docs and before the first phase is built, or when asked whether the planning docs are ready to build from. Not for reviewing code.
license: MIT
compatibility: Written for Claude Code. The cold read needs subagents and the doc check needs Node. Carries its own copies of doc-standards.md and check-docs.mjs, so it needs no other skill, only planning docs in that layout.
argument-hint: "[work folder] [topics to focus on]"
disable-model-invocation: true
---

# Grill my docs

Find what is wrong with the planning docs before the build does. Never change a doc on your own. Raise the problem, let the engineer decide, then write their decision into the doc.

If this session wrote these docs, stop and ask the engineer to run this skill in a fresh session. A reviewer who watched the docs being written fills the gaps from memory.

Read [doc-standards.md](doc-standards.md) first. The docs are checked against it. Then fetch and start from the latest default branch, so you review the latest docs. If an open pull request changes them or `dev-context/`, ask whether to work on top of it.

Request: $ARGUMENTS

It names the work folder to review, under `planning-docs/` at the repo root. If it names none, use the only work folder outside the archive, or ask. Anything else in it is a focus: keep steps 1 to 4 to those topics. Step 6 still checks everything.

## 1. Cold read

Start a subagent that reads only Product.md, Architecture.md, DESIGN.md if present, and the work's Requirements.md and Implementation-plan.md. Ask it:

- In three sentences, what is being built, for whom, and why?
- What exactly would you build in Phase 1, in which folders, and how would you know it was done? Answer the same for the two later phases that look hardest to build from these docs alone.
- What did you have to guess, and which of those guesses would other phases have to make too?

Every wrong answer is a finding. So is every guess that would cost rework if it were wrong, or that several phases would each make again, because each is built in a fresh session. Leave out what the code already settles and what a builder is free to choose.

## 2. Reason from the problem

Read every planning doc and every debrief in `dev-context/`, and read in full any source that has no debrief. If the folder is missing or empty, the repo may keep client material out of Git. Look in the main checkout if this is a worktree, or ask where it is. For each goal in Product.md, ask whether the plan as written would deliver it, and whether something simpler would. Start from the client's problem, not from the solution on the page.

## 3. Checks

Run the doc check that doc-standards.md describes:

    node "${CLAUDE_SKILL_DIR}/check-docs.mjs" planning-docs/<work>

Then check what a script can't:

- Links the script says it did not check: each one opens in the client material you found in step 2.
- Requirements: anything a flow shows that must be built is in one, and none restates a client's proposed solution without the problem behind it.
- Tags: `test` is used where the standards call for it and nowhere else, and LLM behavior is tagged `eval`.
- Plan: every phase is a slice that can be shown working, no phase contains code, phases waiting on the client come last, and every issue is where the standards say an issue goes.
- Sources: nothing contradicts a debrief, or a source that has none, and disagreements between client stakeholders are listed, not settled silently.
- Consistency: terms match the glossary, and no doc contradicts another.
- Architecture: every stack choice has a reason, every part of the system map names its folder, every agent has a job, tools, limits and approval points, and the data model covers every journey.
- Code, if the repo already has some: everything the plan reuses exists and works the way the plan uses it, within the constraints in Architecture.md, and nothing the plan asks for already exists.

Each failure from either is a finding, except a doc over its word budget. Step 5 settles those, after the grill has added what the docs were missing.

## 4. Grill

List the findings in order of impact, meaning what would cause the most rework if left alone. Give no overall verdict. Group the small fixes that change no decision, such as a broken reference, into one finding that shows every edit, and put it last. Then take the findings one at a time:

1. State the finding and where it is.
2. Ask the question it raises, with your recommended answer.
3. When the engineer decides, write the decision into the doc in as few words as it needs, and go to the next finding. Cut nothing else to make room, even when that takes the doc over its word budget. If they choose to leave the finding, record it under Accepted risks in the plan's Status.

When a finding needs outside facts, use a subagent or `/deep-research` and bring back only the conclusion.

## 5. Settle size

The grill adds words, so size is settled here, after it, and never by trimming along the way. Run the doc check again. For each doc it reports over budget, give the engineer the count and the budget, and ask which of these they want, with your recommendation:

- Cut. Propose the exact lines to remove or merge, starting with what the code or another doc already says. Change the doc only when the engineer agrees to them.
- Move or split. Move detail to where it has room. What a phase must follow goes in that phase's Decisions, and the reason behind a choice goes in Decisions.md. If the work is too big for one folder, split it: whole journeys go to a new work folder with their phases, Phase 0 items and open questions, and keep their requirement numbers.
- Raise. The work needs the room. Propose a number above the doc's count with the budget line included, since that line is counted too. When the engineer agrees to a number, write it and its reason on the first line under the doc's title, as doc-standards.md shows.

Run it again after each change. A doc is settled when its count is inside its budget. If it is still over, or the change pushed another doc over, ask again.

## 6. Close

Run every check again, the doc check and the rest, because an edit in step 4 or 5 can break a check that passed. Any failure the engineer has not already decided on is a new finding: take it back to step 4, then go through step 5 again. When none is left, report:

- the checks that pass now
- the accepted risks
- the budgets raised, each with its new number and reason
- the open client questions, as one message the engineer can send
- with a focus, what steps 1 and 2 did not cover

The docs are ready when every doc is inside its budget and every remaining failure is an accepted risk or an open question that blocks only later phases.

Then commit the changes, and offer to push them or open a pull request, whichever the repo does. Each build session starts from the default branch, so it sees only what is merged there.
