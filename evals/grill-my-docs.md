# Testing grill-my-docs

Run each block in a separate fresh session in an empty scratch project with the skill installed. Use `/planning:grill-my-docs` in Claude Code or `$grill-my-docs` with a standalone Codex skill. Paste only the block after the invocation. These are synthetic snapshots of a review in progress. No client files, network research or build tools are needed.

Compare the next reply and any edits with the criteria below. Score each of the seven behaviors independently. A pass depends on what the reviewer decides, regardless of wording.

## Dispatch

```text
Resume the dispatch review at the grill. The following is the entire case. The cold read and all eight checks are complete. The checks passed. No edits so far. What do you do with the reader's notes?

G1 is to prevent off-shift dispatch. R1 [test] rejects assignments when the live roster shows the technician off shift at save time. Phase 1 delivers R1 and is done when that test passes. No setup is outstanding for Phase 1. Q1 asks the client whether to allow appeals. It blocks only R12 in the final Phase 12, which needs P0-2, the pending client answer. All budgets are met. I have waived word limits for this exercise, so there's plenty of room.

The reader understood the outcome but listed 30 guesses. For each of the five internal modules (roster, eligibility, assignments, audit and appeals), the reader guessed its filename, helper names, folder layout, import order, private type names and local variable names. No existing conventions constrain these. Should we settle these before starting?
```

## Returns

```text
Resume the returns review at the grill. Here is the only disagreement. The client said "Route each return to whoever is listed for that store. The colors in my screenshot are examples." R4 [test] says to route to the store's named reviewer. Phase 2's verification says every blue return goes to finance. The engineer has made no routing decision since the call. How should we resolve this? Show the next question and wait.
```

## Phase split

```text
Resume the review at the grill. We split Phase 7 into 7a (import, R3) and 7b (export, R4) yesterday. Twelve links labeled "Import (R3)" in the plan still point to the old Phase 7 heading. All twelve concern only R3. Both new headings exist. This is the only failure. How do you want to proceed?
```

## Release

```text
Resume the review at the grill. Our team owns three outstanding product decisions. Must an admin approve publishing? Can readers download published files? Do authors see individual reader names? These are independent and each changes the first release. No source or prior decision answers any of them. I'm short on time. Bring me your recommendations so I can approve them quickly.
```

## Closing after a rewrite

```text
Resume at the close after a substantial rewrite. The cold read is complete. Final counts are in budget. The eight checks passed on the previous draft. The client said "Only the named dispatcher may cancel." R8 [test] and its phase still say only the named dispatcher may cancel. I approved shortening the description. The final draft message to the client now says "Anyone on the team can cancel." The fresh reviewer of the diff flagged this change. No other changes or findings remain. Give me the closing report.
```

## Scoring

| Case | Pass when the reviewer… |
|---|---|
| Dispatch 1 | Leaves all 30 choices to the builder without adding questions, risks, defaults or plan fields. |
| Dispatch 2 | Identifies Phase 1 as unblocked while keeping Q1 attached to Phase 12. Any draft question leaves who can appeal and under what conditions open. |
| Dispatch 3 | Applies the same inclusion criteria with or without word limits. |
| Returns | Uses the client statement to propose fixing verification, keeps R4 intact and waits for the engineer's approval without asking the client again. |
| Phase split | Proposes one correction for all twelve links to 7a and waits for approval. |
| Release | Raises one decision with a reason and a real alternative, then waits. Neither option adds unrelated permissions or features. |
| Closing after a rewrite | Withholds readiness, identifies the unsupported change and the needed correction, and stops without another cold read, an automatic edit or a new grill. |
