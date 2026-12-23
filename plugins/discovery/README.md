# Discovery

Turns a client call, an email thread or a document into a debrief in the repo while the meeting is still fresh. Planning starts from these debriefs, so a debrief keeps what the client said apart from what anyone inferred.

| | |
|---|---|
| Plugin | `discovery` |
| Skill | [`capture-context`](skills/capture-context/SKILL.md) |
| Started by | A person only. Claude never starts it on its own. |
| Leaves behind | The source and its debrief, side by side in `dev-context/` |

## When to use it

- Right after every client call, on the same day. The transcript keeps. The read of the meeting fades before planning starts.
- When client emails or documents arrive.
- At the start of each sprint on a live product. One debrief, then a small pass through [Planning](../planning/README.md).

Do not use it to write requirements, features or plans. A debrief records and separates, and planning does the rest.

## How it runs

1. Hold the call with recording and transcription on. Cover the purpose (the opportunity to capture or the problem to solve), the vision (their ideal user experience) and the requirements.
2. The same day, start the skill with the meeting, the email thread or the file paths:

   ```
   /discovery:capture-context Tuesday kickoff call with Acme
   ```

   Installed with the skills CLI, the command is `/capture-context`.
3. The skill fetches the source, files it unchanged in `dev-context/`, reads the earlier debriefs so it can flag what changed, and drafts the debrief beside the source. A PDF, a Word file or anything else that isn't plain text also gets a text copy. The skill works from the latest default branch, or in the main checkout as it is when Git ignores `dev-context/`.
4. For a call, it asks whoever ran it the debrief questions, one at a time, skipping any the transcript already answers:
   - What mattered most to them that they said least about?
   - Was anything agreed before or after the recording?
   - Who decides, and did they sound convinced?
   - Which ask is bigger or smaller than it sounds?
   - What worried you?
5. You correct the draft, and the skill commits the source and the debrief together and offers to push them or open a pull request. If Git ignores `dev-context/`, it leaves them uncommitted in the main checkout. If Git ignores only an original, such as a PDF, it keeps that file in the main checkout, says where it is, and asks before it commits the text copy.

## What it leaves behind

```
dev-context/
  2026-12-12-call-kickoff.md            the source, unchanged, speaker names kept
  2026-12-12-call-kickoff.debrief.md    the debrief, about 800 words at most
  2026-12-14-doc-rates.pdf              a source that isn't plain text, as the client sent it
  2026-12-14-doc-rates.md               everything it says and shows, so any session can read it
  2026-12-14-doc-rates.debrief.md
```

A debrief has up to six sections, and leaves out any that would be empty:

- **Asks.** Each one is tagged as a problem, goal, proposed solution or constraint, and carries a quote. A proposed solution also names the problem behind it and one other way to solve it.
- **Decisions.** What was decided, and who decided.
- **Facts.** What the client told us that is neither, such as prices or opening hours, so planning knows it is there.
- **Open questions.** Each with an owner, the client or us.
- **Changed or contradicted.** What differs from an earlier debrief or another speaker, with both quotes. Contradictions are listed, never resolved.
- **Not in the transcript.** The engineer's read of the meeting, in their words.

## What it expects in a project

- A git repository. The skill commits what it files.
- A `dev-context/` folder at the repo root. The skill creates it on first use.
- File names of the form `YYYY-MM-DD-<call|email|doc>-<slug>.md`, dated by the meeting, the last email, or the day the client sent the document. The debrief takes the same name with `.debrief.md`, and a source that isn't plain text also keeps its original under its own extension.
- `dev-context/` treated as reference only. The project's `CLAUDE.md` should say to read a debrief when a requirement is unclear and never to load the folder whole.
- A private repository, because client transcripts and emails are committed as they are. To keep them out of Git instead, ignore `dev-context/`. The files then exist only in the main checkout on the machine that captured them, so plan and review on that machine. First run `git log --all --oneline -- dev-context/`. If it lists any commits, client files are already in the history, and ignoring the folder doesn't remove them from there or from the remote.

## Connectors

| Source | Connector | Without it |
|---|---|---|
| Meeting transcripts | Circleback | Pass the transcript as a file |
| Email threads | Composio | Pass the thread as a file |
| Documents | None | Pass the file paths |

Both connectors are optional. When one is missing, the skill says which and asks for the content as a file.

## Install

Run both commands in the root of the project that should get the workflow. They write to `.claude/settings.json`, which you commit:

```bash
claude plugin marketplace add maycoth/matt-aycoth-skills --scope project
claude plugin install discovery@matt-aycoth-skills --scope project
```

Or the skill alone, for any agent:

```bash
npx skills add maycoth/matt-aycoth-skills --skill capture-context
```

See the [top-level README](../../README.md) for team setup and the difference between the two paths.

## Next

[Planning](../planning/README.md) reads every debrief in `dev-context/` before it asks its first question.
