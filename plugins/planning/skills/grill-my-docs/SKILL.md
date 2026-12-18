---
name: grill-my-docs
description: Review planning docs before a build. Check them against client evidence and the doc standards, find decisions a builder cannot safely make, and ask the engineer one question at a time. Use in a fresh session after planning or to assess readiness to build. Excludes code review.
license: MIT
compatibility: Needs a fresh reader through a subagent or separate session. Includes doc-standards.md and expects planning docs in that layout.
argument-hint: "[work folder name]"
disable-model-invocation: true
---

# Grill my docs

Find what would cause the builder to deliver the wrong thing, get stuck or miss a constraint. Give the engineer a single recommendation at a time. Change a doc only after they agree to that specific change.

Use the work folder named in the request or command arguments under `planning-docs/`. Otherwise use the only active folder outside the archive, or ask.

If this session authored the plan, stop and ask for a fresh session. Read [doc-standards.md](doc-standards.md), especially "What belongs in a plan". Note the starting state of the docs, including any uncommitted edits, so you can isolate your changes at the close.

## 1. Cold read once

Start a read-only subagent with no inherited conversation history. If that is unavailable, give the engineer the prompt for a separate fresh session and wait for its response. Use the same isolation for any independent verification at the close.

Give the reader only Product.md, Architecture.md, DESIGN.md if present, and this work's Requirements.md and Implementation-plan.md. Ask:

- What is being built, for whom, and why?
- What would you deliver in the first build phase and how would you verify it?
- Where could you build the wrong thing? What would you have to decide on the owner's behalf? Point to the passages and the consequences.

A wrong answer or a guess is a lead. Check it against the docs and sources before calling it a finding.

## 2. Reason from the problem

Read the planning docs and the debriefs in `dev-context/`. For each goal in Product.md, would the plan deliver it? Would something simpler do? Check important gaps or conflicting accounts against the original material.

## 3. Checks

Run all eight checks across the work, including later phases.

- Trace: every requirement names a goal, and every goal has a requirement, is already met by shipped work, or sits in future.md.
- Problems, not solutions: no requirement restates a client's proposed solution without the problem behind it.
- Tags: every requirement has one verify tag, `test` appears only where the standards allow it, and LLM behavior is tagged `eval`.
- Plan: every requirement is in exactly one phase, every phase says how it is verified, every phase is a slice that can be shown working, and no phase contains code.
- Blockers: every open question names its owner and what it blocks, blocked phases come last, and every Phase 0 item names the phase it unblocks.
- Sources: product claims and verification examples agree with client evidence and explicit decisions. Assumptions are labeled and limited. Stakeholder disagreements remain visible.
- Consistency: terms match the glossary, and no doc contradicts another.
- Architecture: every stack choice has a reason, every agent has a job, tools, limits and approval points, and the data model covers every journey.

## 4. Grill

Before presenting findings, determine who can answer each point.

- Answered consistently or safely left to the builder? Drop it. Do not add reminders, defaults, open questions or accepted risks for it.
- A fact? Check the repo, client source or primary documentation directly or through research. Keep the source with the conclusion. If you cannot verify a consequential claim, flag the uncertainty. Approval cannot make it true.
- A failed check or a gap that changes behavior, constraints, dependencies or verification? Show the failure and its impact. If the evidence settles a contradiction, ask the engineer to approve correcting the unsupported passage. Keep the supported rule intact. Never ask the client to reconfirm a clear answer.
- Only the client can decide? Propose an open question in Requirements.md with its owner and the requirement and phase it blocks. Link any required human action through Phase 0.

Take the highest-impact finding first. **Present one decision per turn.** If the engineer could accept one part and reject another, hold the other recommendations until their turn. When time is short, shorten the explanation.

Apply that test inside each option too. A yes should settle exactly the question asked. Leave out extra permissions, features or implementation choices. One decision can change several passages. Group mechanical corrections only when the same unambiguous rule determines every edit.

1. Show where the problem is, the evidence, and what would go wrong.
2. Recommend a correction and explain why. Give a real alternative when one exists. Ask the engineer one question and wait.
3. Write only what the engineer explicitly agreed to, in as few words as needed. Silence gives no consent. Record a risk in Status only if the engineer explicitly accepts it. Cut nothing unrelated to make room.

End the grill once the engineer has addressed the findings they can decide. Carry unresolved dependencies into the report. A missing answer that affects the first slice blocks readiness.

## 5. Settle size

Count every budgeted doc with `wc -w`. For each over its budget give the count, the budget and a recommendation. Ask the engineer to choose and approve the specific change.

- Cut. Propose exact lines to remove or merge, starting with what the code or another doc already says.
- Move or split. Move material only where it belongs under the standards. For a split, move whole journeys with their phases and keep requirement numbers.
- Raise. Propose a number that includes the budget line itself. After approval, write the number and reason under the title as shown in doc-standards.md.

Recount after each change and ask again while any doc is over. Extra room never changes what belongs in the docs.

## 6. Verify and close

Rerun the eight checks in step 3 and recount budgets. Compare the final docs with their starting state. Check every change against its source or the engineer's explicit decision, including changes to examples, assumptions and the draft client message. After compaction, recover the evidence before relying on a summary.

If the review substantially rewrote the plan, have a fresh reader check the diff against the relevant sources and approved decisions for unsupported claims, new commitments and unintended changes. Limit this pass to the effects of the edits.

End with a report. For any new unresolved failure, withhold readiness and name the blocker, evidence and correction needed. Stop there. Do not start another approval round, edit or cold read at the close.

The docs are ready when a fresh builder can implement and verify the first slice after its named setup without inventing behavior or taking an owner's decision, the plan is coherent, every budget is met and any remaining failures are explicitly accepted risks or questions blocking only later phases. An accepted risk cannot supply a missing decision.

Report readiness separately from the checks that passed. List blockers, accepted risks, budgets raised with their reasons, and any setup still needed. Draft one message from the verified open client questions. Preserve their scope and wording where possible. Do not introduce actors, conditions or proposed behavior the questions did not specify.
