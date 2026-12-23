---
name: build-phase
description: Builds one phase of an Implementation-plan.md in planning-docs from start to pull request. Implements the phase as one working slice, verifies each requirement by its verify tag, updates the docs and runs the review. Use when asked to build, implement, run or continue a phase of a plan, or to start the next phase. Not for bugs or small tweaks that have no plan, and it never merges the pull request.
license: MIT
compatibility: Written for Claude Code. Uses /code-review and a subagent for the review, and needs git, a way to open pull requests, and Node for the doc check. Carries its own copies of doc-standards.md and check-docs.mjs, and expects planning docs in that layout.
argument-hint: "[work folder] [phase number]"
arguments: [work, phase]
---

# Build phase

Build one phase and leave a pull request a human can merge with confidence.

Work: `planning-docs/$work` at the repo root. Phase: $phase. If the work is missing, use the one active work folder, or ask when more than one is active. If the phase is missing, take the current phase from the plan's Status, once step 1 has you on the latest copy.

## 1. Before writing code

- Fetch, then work on a branch for this phase, cut from the latest default branch. If another open pull request changes this work's docs, first ask whether to build on top of it, wait for it to merge, or go ahead without it.
- Read `CLAUDE.md`, the plan's Status and this phase, and the requirements this phase delivers with the journeys they belong to. Read Architecture.md and DESIGN.md where the phase touches them, and use the stack skills Architecture.md names.
- Read [doc-standards.md](doc-standards.md) for the verify tags, the word budgets, and where an issue or a lesson goes.
- Check what this phase needs. If a Phase 0 item is unticked or an earlier phase is not done, stop and list what is missing. Never work around a missing key, account or client answer.
- If a requirement is ambiguous or rests on an open question, stop and ask. If a flow shows something that no requirement covers, ask which phase builds it, and add it there as a requirement.

## 2. Implement

- Build the phase as one slice that works end to end.
- Follow the plan's decisions. The plan leaves the how to you. If a decision proves wrong, stop and say so.
- Stay inside the phase. Record anything else you notice where doc-standards.md says an issue goes.

## 3. Test only what the tags call for

- `test`: one automated test for the requirement, named with its number, such as "R2: an off-shift technician cannot be assigned". Go through real boundaries where possible, such as a real database and real routes. Mock only third parties and model calls. If the requirement replaces a shipped one, this test replaces that one's test.
- `eval`: add the cases and the scoring rule, run them, and keep the result.
- `check`: no automated test.
- Nothing else gets a test: not presentational components, not framework behavior, not cases that can't happen. The one exception is a bug that reached the client, which gets a regression test with its fix.

## 4. Verify and keep the evidence

For each requirement in the phase:

- `test` and `eval`: the command and its output.
- `check`: do it in the running app, in the browser or against the API, and keep a screenshot or the response.

Then run lint, typecheck and the full test suite. Go on only when all pass.

## 5. Record

- Update Status in Implementation-plan.md: add this phase to Done, set the current and next phase, and remove the known issues this phase settled.
- Fix every line that this phase, or a decision the engineer made during it, made untrue: in Requirements.md and the rest of the plan, as well as Product.md, Architecture.md, DESIGN.md and CLAUDE.md, including a folder's own CLAUDE.md. Rewrite in place and stay inside the word budgets.
- For anything that went wrong or surprised you, follow "Where a lesson goes" in doc-standards.md. Most phases record nothing.
- Run the doc check that doc-standards.md describes. Fix what this phase broke, and put any other failure in your report:

      node "${CLAUDE_SKILL_DIR}/check-docs.mjs" planning-docs/<work>

## 6. Pull request and review

- Open one pull request with the code, tests and doc changes. In the description, list each requirement with its evidence, then anything deferred.
- Run `/code-review` on the branch.
- Start a subagent that has not seen this session. Have it check the diff against the phase's requirements: each one implemented, each `test` requirement tested, and no test without a requirement or a fixed bug behind it. It reports what affects correctness and skips style.
- Fix what affects correctness. Do not add abstractions, or tests for cases that can't happen, because a reviewer asked.
- Push the fixes and wait for CI to pass. Never merge. That is the human's call.

## 7. Report

Give the pull request link, the status of each requirement, what the human should look at first, and the Phase 0 items the next phase still needs.
