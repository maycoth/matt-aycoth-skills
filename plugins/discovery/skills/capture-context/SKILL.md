---
name: capture-context
description: Files a client call transcript, email thread or document unchanged in the repo's dev-context folder and drafts a debrief beside it that keeps what the client said apart from what was inferred. Use right after a client call or discovery meeting, or when new client emails or documents arrive, before any planning starts. Records only, and never writes requirements, features or plans.
license: MIT
compatibility: Fetching a meeting needs a Circleback connector and fetching email needs Composio. Without them, pass the material as file paths. Needs git to commit.
argument-hint: "[meeting, email thread or file paths]"
disable-model-invocation: true
---

# Capture context

File new client material and draft a debrief of it while the meeting is fresh. Planning reads the debrief first, so it must keep what the client said apart from what anyone inferred.

Use the meeting, email thread or file paths named in the request or command arguments. If none were supplied, ask for the source.

## Steps

1. Get the source.
   - Meeting: find it with the Circleback connector and fetch the full transcript.
   - Email: fetch the whole thread with the Composio email tools.
   - File: read the paths given.
   - If more than one meeting or thread matches, list them and ask which. If a connector is missing, say which one and ask for the content as a file.
2. File the source unchanged in `dev-context/` at the repo root as `YYYY-MM-DD-<call|email|doc>-<slug>.md`, dated by the meeting or the last email. Keep speaker names. Do not summarize or tidy it.
3. Read the earlier debriefs in `dev-context/`, so this one can flag what changed.
4. Draft the debrief beside the source as `YYYY-MM-DD-<call|email|doc>-<slug>.debrief.md`, in the format below.
5. For a call, ask the person who ran it the debrief questions, one at a time, skipping any the transcript already answers. For emails and documents, ask only if something is unclear.
6. Add the answers under "Not in the transcript", show the debrief, and apply corrections.
7. Commit the source and the debrief together.

## Debrief format

    # Debrief: <meeting or thread>, <date>
    Source: <file name>
    People: <name and role>, ...

    ## Asks
    - <short name> [problem | goal | proposed solution | constraint]
      Said: "<the client's words>" (<speaker>)
      Behind it: <for a proposed solution, the problem it is meant to solve and one other way to solve it. Write "inferred" if the client did not say it.>

    ## Decisions
    - <what was decided> (<who decided>)

    ## Open questions
    - <question> (owner: client | us)

    ## Changed or contradicted
    - <what differs from an earlier debrief or another speaker, with both quotes>

    ## Not in the transcript
    - <the engineer's read, in their words>

One entry for each ask, and every ask carries a quote. Leave out a section that would be empty.

## Debrief questions

- What mattered most to them that they said least about?
- Was anything agreed before or after the recording?
- Who decides, and did they sound convinced?
- Which ask is bigger or smaller than it sounds?
- What worried you?

## Rules

- A debrief records and separates. It never proposes requirements, features or plans.
- Nothing is given as the client's view without a quote. Inferences are marked as inferred.
- Contradictions are listed, never resolved.
- Keep a debrief to about 800 words. A longer one is restating the transcript.
