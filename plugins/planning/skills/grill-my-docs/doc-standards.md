# Doc standards

The layout and outline of every planning doc, the word budgets, the verify tags, and where an issue or a lesson goes. Loaded by grill-me-write-docs, grill-my-docs and build-phase.

Contents: Rules for every doc, Where docs live, Product docs, Work docs, Repo files, Verify tags, Where an issue goes, Where a lesson goes, The doc check.

## Rules for every doc

- Focused docs with broad direction beat huge docs that are overly specific.
- The repo is the only shared memory. Whatever the next engineer needs goes in these docs, not in Claude's memory.
- Rewrite, don't append. A doc at its word budget gets shorter before it gets a new sentence. The grill-my-docs review is the one exception: it writes each decision in first and settles size once, at its close.
- Write down only what the code can't say: reasons, constraints, intent, and what isn't built yet.
- Use plain words. A client should be able to follow Product.md.
- Never invent a fact about the client or the product. An unknown is an open question.
- A word budget counts every word in the file, the way `wc -w` does.
- Only the engineer raises a budget, and only in the grill-my-docs review. The new budget and its reason go on the first line under the doc's title, and replace the standard budget for that doc:

      Budget: 3,000 words. Why: 14 journeys in one release.

## Where docs live

Paths are relative to the repo root.

    dev-context/                         sources and debriefs, reference only
    planning-docs/Product.md
    planning-docs/Architecture.md
    planning-docs/Decisions.md
    planning-docs/future.md
    planning-docs/<work>/Requirements.md
    planning-docs/<work>/Implementation-plan.md
    planning-docs/archive/<work>/        shipped work
    CLAUDE.md, REVIEW.md, DESIGN.md      repo root

`<work>` is `mvp`, a feature name or a sprint name. One work folder holds one Requirements.md and one plan.

If the repo holds several products, each has its own `planning-docs/<product>/`, laid out like `planning-docs/` above, with its DESIGN.md inside. Read `planning-docs/` in any path, here or in a skill, as that folder.

## Product docs

Kept for the life of the product and rewritten in place.

### Product.md (1,000 words)

1. Purpose: the problem or opportunity, who has it, and what it costs them today.
2. Users: each kind of user and what they are trying to get done.
3. Vision: the end state, in the client's words.
4. Goals: numbered G1, G2 and so on, each with the signal that shows it was met.
5. Non-goals: what this product will not do, and why.
6. Glossary: the client's terms that an outsider would misread.

Example goal:

    G2 Dispatchers assign a job in under a minute. Signal: median time from job created to job assigned.

### Architecture.md (2,000 words)

1. Stack: each layer, the choice, the reason, and the skill to use when building with it.
2. System map: surfaces, services and outside systems, one line each, with the folder its code lives in, or the folder that calls it. If the repo holds several products, say what each may import from the others.
3. Data model: entities and their relationships, named in the client's terms.
4. Agent design, for each LLM agent: its job, its inputs, its tools, what it may do alone, where a human approves, and what it does when it fails.
5. Constraints: the security, compliance, performance or cost limits that shape the design.
6. Leaves room for: the future.md items that today's design must not rule out.

After the first release, cut whatever the code already shows, but keep the system map. It tells a fresh session where to look.

### DESIGN.md (no budget)

1. Direction: three sentences on how the product should feel and why.
2. Tokens: color, type, spacing, radius and motion values.
3. UI kit: which kit, and the rules for using it.
4. States: how empty, loading and error states look.
5. Avoid: patterns this product does not use.

### Decisions.md (no budget, read on demand)

Newest first. Only choices that are hard to reverse and had a real alternative.

    ## 2026-12-12 Neon instead of Supabase
    Decision: Postgres on Neon, auth with Better Auth.
    Why: the client needs Cloudflare storage and its own sign-in, so Supabase auth and storage would go unused.
    Rules out: Supabase row-level security helpers.

### future.md (1,000 words)

Three sections: Next, Later, Dropped. About 60 words an item. Groomed at every sprint planning. A dropped item keeps one line saying why.

    ### Technician mobile view
    Why: G3, fewer calls to dispatch.
    Shape: a phone page listing today's jobs, with one-tap status.
    Asks of the architecture: technicians, not only dispatchers, must be able to write job status.

## Work docs

One folder for each MVP, feature or sprint. The first planning session after the work ships moves it to the archive.

### Requirements.md (2,000 words)

Starts with Scope in one paragraph, then Non-goals. Then one section for each journey:

    ## Journey: Dispatcher assigns a job
    Why: G2
    Surfaces: Jobs board, job drawer
    Flow:
    1. The dispatcher opens the board and sees unassigned jobs first. Empty state: "No open jobs".
    2. The dispatcher opens a job and picks a technician. One who is off shift is refused.
    3. The job moves to Assigned.
    Requirements:
    - R1 [test] When a dispatcher assigns a job, the system marks it Assigned and records the technician and the time. Why: G2, and billing reads this record.
    - R2 [test] If the technician is off shift, the system refuses the assignment. Why: G2, and the client was fined for off-shift dispatch.
    - R3 [check] When the board opens, it lists the open jobs, unassigned first, or says "No open jobs" if there are none. Why: G2.
    - R4 [test] When a technician declines a job, the system puts it back to unassigned. Why: G2.

Ends with Open questions:

    - Q1 (client) Can a technician decline a job? Blocks: R4, Phase 2. Assumed until answered: no.

Rules:
- Requirements are numbered R1, R2 and so on. Tests carry these numbers, so one is never changed or reused. A new work folder carries on from the product's last number, and a requirement in it that changes shipped behavior gets a new number and names the one it replaces.
- Each is one sentence in the form "When, While or If <condition>, the system <response>", with one verify tag and a why that names the goal it serves.
- Anything a flow shows that must be built is also in a requirement, because a phase builds and verifies only its requirements.
- When a question is answered, write the answer into what it blocked and delete the question.
- Work with no interface uses a scenario in place of a journey: a trigger, then what must be true afterwards.

### Implementation-plan.md (no budget)

    # Plan: <work>

    ## Status
    Current phase: 1. Done: none. Next: 2.
    Known issues: <one line each>
    Accepted risks: <one line each>

    ## Phase 0: human setup
    - [ ] P0-1 Create the staging database and add its URL to the deploy settings. Unblocks: Phase 1.
    - [ ] P0-2 Get the client's answer to Q1. Unblocks: Phase 2.

    ## Phase 1: Dispatcher assigns a job
    Delivers: R1, R2, R3
    Needs: P0-1
    Decisions: assignment is one server action; shift hours come from the roster table.
    Done when: the R1 and R2 tests pass and R3 is shown in the browser.

    ## Phase 2: Technician declines a job
    Delivers: R4
    Needs: Phase 1, P0-2
    Decisions: a declined job keeps its history.
    Known issues: the roster table can hold two shifts for one day, so check both.
    Done when: the R4 test passes.

Rules:
- Each phase is a vertical slice that can be shown working, sized for one session and one pull request.
- The riskiest phase comes first. Phases waiting on a client answer come last.
- Phases are built in the order they appear. One added later takes the next free number, because renumbering leaves old mentions pointing at the wrong phase.
- A phase too big for one session can be split into lettered phases, such as 7a, 7b and 7c. "Phase 7" then means all of them.
- Every requirement appears in exactly one phase.
- Every phase has Delivers, Needs, Decisions and Done when, with "none" where there is nothing to say. Needs names the Phase 0 items and the earlier phases it builds on.
- Phases hold decisions, not code. A choice that several phases share goes in Architecture.md, because each phase is built in a fresh session that would make it again.

## Repo files

### CLAUDE.md (1,500 words)

1. Commands: install, run, test one file, lint, typecheck.
2. Conventions the code doesn't show.
3. Gotchas: anything that had to be corrected twice.
4. Doc map: one line for each doc above, saying when to read it. `dev-context/` is reference only: read a debrief when a requirement is unclear, and never load the folder whole.

No progress notes and no history.

### REVIEW.md (500 words)

Starts as:

    - Check the diff against the Requirements.md of the work being built.
    - Every requirement tagged test has a test named with its number.
    - No test exists without a tagged requirement or a fixed bug behind it.
    - Docs change in the same pull request as the behavior they describe.
    - Report what affects correctness. Skip style.

## Verify tags

Every requirement carries exactly one.

- `test`: an automated test that runs in CI. Only where failure is costly or silent: money, permissions and tenant isolation, data integrity, the few journeys the client uses daily, and logic with real branching.
- `eval`: LLM behavior. A small set of real examples with a scoring rule, run before a release.
- `check`: verified once in the running app during the phase, with the evidence in the pull request. The default.

When unsure between test and check, ask what breaks, for whom, and whether anyone would notice.

## Where an issue goes

Where the session that must act on it will look. A build session reads Status, its own phase, the requirements it delivers and the Phase 0 items it needs.

- It affects one or two phases: a Known issues line in each.
- It affects more: Known issues in Status. Every session reads Status, so keep it short.
- Only a human can clear it: a Phase 0 item, which says what the human must do and nothing else. What a phase must know goes in the phase, because nobody rereads a ticked item.
- It affects no phase in the plan: future.md.

## Where a lesson goes

The cheapest place that prevents a repeat, in this order:

1. A test or lint rule.
2. A rule beside the code it covers: in that folder's own `CLAUDE.md` if the repo keeps those, otherwise a path-scoped rule in `.claude/rules/`.
3. One line in the root CLAUDE.md, only if nearly every task needs it.

A choice with a reason goes in Decisions.md. If none of these fits, record nothing.

## The doc check

`check-docs.mjs`, beside this file, checks what a script can: that every goal, requirement, phase, Phase 0 item and open question has the parts shown above, that every journey has a requirement, that every number and link leads somewhere, and that every doc is inside its budget. It reads the labels and numbers in the forms the examples show, so keep to them.

It changes nothing and prints one line for each thing that fails. Look at the doc before acting on a line, because a script can misread. If a count at the end is too low, part of a doc is in a form it can't read, so fix that first. Without Node, check by hand against the rules at the top of the script.
