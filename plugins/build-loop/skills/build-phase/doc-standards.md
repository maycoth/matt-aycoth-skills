# Doc standards

The layout and outline of every planning doc, the word budgets, the verify tags, and where a lesson goes. Loaded by grill-me-write-docs, grill-my-docs and build-phase.

Contents: Rules for every doc, What belongs in a plan, Where docs live, Product docs, Work docs, Repo files, Verify tags, Where a lesson goes.

## Rules for every doc

- Focused docs with broad direction beat huge docs that are overly specific.
- The repo is the only shared memory. Write for a builder starting a fresh session.
- Rewrite, don't append. A doc at its word budget gets shorter before it gets a new sentence. The grill-my-docs review is the one exception: it writes each decision in first and settles size once, at its close.
- Write down only what the code can't say: reasons, constraints, intent, and what isn't built yet.
- Use plain words. A client should be able to follow Product.md.
- Keep facts, decisions and assumptions distinct. An example or a working assumption cannot establish a product rule.
- A word budget counts every word in the file, the way `wc -w` does.
- Only the engineer raises a budget, and only in the grill-my-docs review. The new budget and its reason go on the first line under the doc's title, and replace the standard budget for that doc:

      Budget: 3,000 words. Why: 14 journeys in one release.

## What belongs in a plan

Record the behavior users can count on, the constraints it must satisfy, choices that are costly to reverse, dependencies and how to verify the result.

If two builders can choose different implementations and both meet those commitments, leave the choice to the builder. Keep it out of the plan, the decision log and the list of questions.

Look up facts. Record an open question only when the answer could change a commitment. Name who can answer it and which requirement and phase it blocks. Label any safe working assumption and where it applies.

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
    CLAUDE.md or AGENTS.md, REVIEW.md, DESIGN.md      repo root

`<work>` is `mvp`, a feature name or a sprint name. One work folder holds one Requirements.md and one plan.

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

1. Stack: each layer, the choice and the reason.
2. System map: surfaces, services and outside systems, one line each.
3. Data model: entities and their relationships, named in the client's terms.
4. Agent design, for each LLM agent: its job, its inputs, its tools, what it may do alone, where a human approves, and what it does when it fails.
5. Constraints: the security, compliance, performance or cost limits that shape the design.
6. Leaves room for: the future.md items that today's design must not rule out.

After the first release, cut whatever the code already shows.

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

One folder for each MVP, feature or sprint. Moved to the archive when the work ships.

### Requirements.md (2,000 words)

Starts with Scope in one paragraph, then Non-goals. Then one section for each journey:

    ## Journey: Dispatcher assigns a job
    Why: G2
    Surfaces: Jobs board, job drawer
    Flow:
    1. The dispatcher opens the board and sees unassigned jobs first. Empty state: "No open jobs".
    2. The dispatcher opens a job and picks a technician from those on shift.
    3. The job moves to Assigned and the technician is notified.
    Requirements:
    - R1 [test] When a dispatcher assigns a job, the system records the technician and the time. Why: G2, and billing reads this record.
    - R2 [test] If the technician is off shift, the system refuses the assignment. Why: G2, and the client was fined for off-shift dispatch.
    - R3 [check] While jobs are loading, the board shows a placeholder list. Why: G2.

Ends with Open questions:

    - Q1 (client) Can a technician decline a job? Blocks: R7, Phase 3. Assumed for the prototype only: no.

Rules:
- Requirements are numbered R1, R2 and so on, and are never renumbered.
- Each is one sentence in the form "When, While or If <condition>, the system <response>", with its why and one verify tag.
- Work with no interface uses a scenario in place of a journey: a trigger, then what must be true afterwards.

### Implementation-plan.md (no budget)

    # Plan: <work>

    ## Status
    Current phase: 1. Done: none. Next: 2.
    Known issues: <one line each>
    Accepted risks: <one line each>

    ## Phase 0: human setup
    - [ ] P0-1 Create the staging database and add its URL to the deploy settings. Unblocks: Phase 1.
    - [ ] P0-2 Get the client's answer to Q1. Unblocks: Phase 3.

    ## Phase 1: Dispatcher assigns a job
    Delivers: R1, R2, R3
    Needs: P0-1
    Decisions: the live roster determines eligibility at the moment of assignment.
    Done when: the R1 and R2 tests pass and R3 is shown in the browser.

Rules:
- Each phase is a vertical slice that can be shown working, sized for one session and one pull request.
- The riskiest phase comes first. Phases waiting on a client answer come last.
- Every requirement appears in exactly one phase.
- A phase's Decisions bind the builder. Include only agreed constraints that matter to that phase. Omit the line when there are none. Leave code out of the plan.
- Status stays short, because every build session reads it first.

## Repo files

### Project instructions (1,500 words)

Keep the repo's existing setup if every agent on the team loads the same shared rules from one source. Otherwise use `CLAUDE.md` for Claude-only teams and `AGENTS.md` for Codex-only teams.

For mixed teams, including new repos, keep shared rules in `AGENTS.md`. Create `CLAUDE.md` if needed and put `@AGENTS.md` on its own line above any Claude-specific instructions. This import also works with older Claude Code versions that skip `AGENTS.md` on its own.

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

## Where a lesson goes

The cheapest place that prevents a repeat, in this order:

1. A test or lint rule.
2. A path-scoped rule using the project's conventions.
3. One line in the project instructions, only if nearly every task needs it.

Only log a choice in Decisions.md if it was hard to reverse and had a real alternative. If none of these fits, record nothing.
