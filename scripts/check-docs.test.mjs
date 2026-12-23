// Tests check-docs.mjs. Run by check.sh, or alone: node --test scripts/check-docs.test.mjs
//
// The sample docs are the examples in doc-standards.md, so a change to a form in
// the standards that the script can't read fails here.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import process from "node:process";
import { after, test } from "node:test";
import { fileURLToPath, URL } from "node:url";

const skill = new URL("../plugins/planning/skills/grill-me-write-docs/", import.meta.url);
const script = fileURLToPath(new URL("check-docs.mjs", skill));
const standards = readFileSync(new URL("doc-standards.md", skill), "utf8");

// ---- The sample

// The indented example blocks under one heading of the standards.
function example(heading) {
  const section = standards.split(`\n### ${heading}`)[1].split(/\n##+ /)[0];
  const lines = section.split("\n").filter((line) => /^( {4}|$)/.test(line));
  return `${lines.map((line) => line.slice(4)).join("\n").trim()}\n`;
}

const PRODUCT = "planning-docs/Product.md";
const FUTURE = "planning-docs/future.md";
const SPEC = "planning-docs/mvp/Requirements.md";
const PLAN = "planning-docs/mvp/Implementation-plan.md";
const SHIPPED = "planning-docs/archive/pilot/Requirements.md";
const sample = {
  [PRODUCT]: `# Product\n\n${example("Product.md")}G3 Fewer calls to dispatch. Signal: calls per day.\n`,
  [FUTURE]: `# Future\n\n## Next\n\n${example("future.md")}`,
  [SPEC]: `# Requirements: mvp\n\n${example("Requirements.md")}`,
  [PLAN]: example("Implementation-plan.md"),
};

// The sample with some text replaced: edit([file, from, to], ...).
function edit(...changes) {
  const files = { ...sample };
  for (const [file, from, to] of changes) {
    assert.ok(files[file].includes(from), `the sample has no "${from}"`);
    files[file] = files[file].replace(from, to);
  }
  return files;
}

// The same sample with Phase 2 split into 2a and 2b, and more text replaced.
const phase2b = `
## Phase 2b: The dispatcher hears of it
Delivers: R5
Needs: Phase 2a, P0-2
Decisions: none
Done when: R5 is shown in the browser.
`;
function split(...changes) {
  return edit(
    [SPEC, "- R4 [test]", "- R5 [check] When a job is declined, the board says so. Why: G2.\n- R4 [test]"],
    [PLAN, "## Phase 2:", "## Phase 2a:"],
    [PLAN, "Done when: the R4 test passes.\n", `Done when: the R4 test passes.\n${phase2b}`],
    ...changes,
  );
}

// The same sample with 2a, 2b and 2c added after a plain Phase 2.
function beside(...changes) {
  const added = ["a", "b", "c"].map(
    (letter, i) =>
      `\n## Phase 2${letter}: More of it\nDelivers: R${i + 5}\nNeeds: Phase 2\nDecisions: none\nDone when: it is shown.\n`,
  );
  const delivered = [5, 6, 7].map((n) => `- R${n} [check] When it is ${n}, it says so. Why: G2.\n`);
  return edit(
    [SPEC, "- R4 [test]", `${delivered.join("")}- R4 [test]`],
    [PLAN, "Done when: the R4 test passes.\n", `Done when: the R4 test passes.\n${added.join("")}`],
    ...changes,
  );
}

const temp = mkdtempSync(join(tmpdir(), "check-docs-"));
after(() => rmSync(temp, { recursive: true, force: true }));

function run(files, work = "planning-docs/mvp") {
  const cwd = mkdtempSync(join(temp, "repo-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(cwd, name)), { recursive: true });
    writeFileSync(join(cwd, name), text);
  }
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, work], {
    cwd,
    encoding: "utf8",
  });
  assert.equal(stderr, "");
  const failures = stdout.trimEnd().split("\n");
  return { status, summary: failures.pop(), failures };
}

function lineOf(text, start) {
  return text.split("\n").findIndex((line) => line.startsWith(start)) + 1;
}

// The standards count words the way wc does, so wc says what the script should.
function wc(text) {
  return Number(spawnSync("wc", ["-w"], { input: text, encoding: "utf8" }).stdout);
}

// ---- What should fail

const long = `# Product\n\n${"word ".repeat(1000)}\n`;
const raised = (words) => long.replace("\n\n", `\n\nBudget: ${words} words. Why: two users.\n\n`);
const overBudget = edit([PRODUCT, "# Product\n", long]);
const overRaised = edit([PRODUCT, "# Product\n", raised("1,010")]);
const noReason = edit([PRODUCT, "# Product\n", raised("9,000").replace(" Why: two users.", "")]);
const emptyReason = edit([PRODUCT, "# Product\n", raised("9,000").replace("two users.", "")]);
const lowDown = edit([PRODUCT, "# Product\n", raised("9,000").replace("Budget", "Purpose: speed.\n\nBudget")]);
const calmGoal = [PRODUCT, "G3 Fewer", "G4 Calm. Signal: none.\nG3 Fewer"];
const shippedR40 = "- R40 [test] When a shift ends, it ends. Why: G4.\n";
const nothingNamesIt = `${PRODUCT} G4: no requirement, shipped or planned, and no item in future.md names it`;

// Each row breaks one thing, then lists every failure that should follow.
const faults = {
  "a goal has no signal": [
    edit([PRODUCT, " Signal: calls per day.", ""]),
    `${PRODUCT} G3: no Signal`,
  ],
  "nothing names a goal": [edit(calmGoal), nothingNamesIt],
  "only a dropped idea names a goal": [
    edit(calmGoal, [FUTURE, "write job status.\n", "write job status.\n\n## Dropped\n- Naps. Why: G4.\n"]),
    nothingNamesIt,
  ],
  "a journey has no requirement": [
    edit([SPEC, "## Journey", "## Journey: Dispatcher reopens a job\nWhy: G2\nFlow:\n1. It is open again.\n\n## Journey"]),
    `${SPEC} Journey: Dispatcher reopens a job: no requirement, so no phase builds it`,
  ],
  "a requirement has no tag": [edit([SPEC, "R3 [check]", "R3"]), `${SPEC} R3: no verify tag`],
  "a requirement has two tags": [
    edit([SPEC, "[check]", "[check, test]"]),
    `${SPEC} R3: 2 verify tags`,
  ],
  "a why names no goal": [
    edit([SPEC, "if there are none. Why: G2.", "if there are none. Why: it is calmer."]),
    `${SPEC} R3: no Why that names a goal`,
  ],
  "a requirement is in no phase": [
    edit([PLAN, "R1, R2, R3", "R1, R2"]),
    `${SPEC} R3: in no phase`,
  ],
  "a requirement is in two phases": [
    edit([PLAN, "Delivers: R4", "Delivers: R3, R4"]),
    `${SPEC} R3: in Phase 1 and Phase 2`,
  ],
  "a phase delivers something that is only mentioned": [
    edit(
      [SPEC, "- R4 [test]", "R5, texting the client, waits for their answer.\n\n- R4 [test]"],
      [PLAN, "Delivers: R4", "Delivers: R4, R5"],
    ),
    `${PLAN} Phase 2: delivers R5, which Requirements.md does not define`,
  ],
  "a phase delivers what another work folder defines": [
    { ...edit([PLAN, "Delivers: R4", "Delivers: R4, R40"]), [SHIPPED]: shippedR40 },
    `${PLAN} Phase 2: delivers R40, which Requirements.md does not define`,
  ],
  "a phase line is missing": [
    edit([PLAN, "Decisions: a declined job keeps its history.\n", ""]),
    `${PLAN} Phase 2: no Decisions`,
  ],
  "a phase line is empty": [
    edit([PLAN, "Done when: the R4 test passes.", "Done when:"]),
    `${PLAN} Phase 2: no Done when`,
  ],
  "a phase needs a later phase": [
    edit([PLAN, "Needs: P0-1", "Needs: P0-1, Phase 2"]),
    `${PLAN} Phase 1: needs Phase 2, which is not before it`,
  ],
  "a phase leaves out an item that unblocks it": [
    edit([PLAN, "Needs: Phase 1, P0-2", "Needs: Phase 1"]),
    `${PLAN} Phase 2: P0-2 unblocks it but is not under Needs`,
  ],
  "a phase needs an item that says it is for later": [
    edit([PLAN, "Needs: P0-1", "Needs: P0-1, P0-2"]),
    `${PLAN} Phase 1: needs P0-2, which says it unblocks only later phases`,
  ],
  "a Phase 0 item names no phase": [
    edit([PLAN, " Unblocks: Phase 1.", ""]),
    `${PLAN} P0-1: no phase number after Unblocks`,
  ],
  "a Phase 0 item names a phase but not which": [
    edit([PLAN, "Unblocks: Phase 1.", "Unblocks: Phase TBD."]),
    `${PLAN} P0-1: no phase number after Unblocks`,
  ],
  "a Phase 0 item says it unblocks every phase": [
    edit([PLAN, "Unblocks: Phase 1.", "Unblocks: every phase."]),
    `${PLAN} P0-1: no phase number after Unblocks`,
  ],
  "a lettered phase needs all the phases that share its number": [
    split([PLAN, "Needs: Phase 1, P0-2", "Needs: Phase 1, Phase 2, P0-2"]),
    `${PLAN} Phase 2a: needs Phase 2a, which is not before it, needs Phase 2b, which is not before it`,
  ],
  "one of the lettered phases leaves out an item that unblocks them all": [
    split([PLAN, "Needs: Phase 2a, P0-2", "Needs: Phase 2a"]),
    `${PLAN} Phase 2b: P0-2 unblocks it but is not under Needs`,
  ],
  "a letter leads nowhere": [
    split([PLAN, "its history", "its history, as Phase 2c and Phases 1 to 2d say"]),
    `${PLAN} Phase 2c, Phase 2d: not in the plan`,
  ],
  "a range of letters beside a plain phase holds a later phase": [
    beside([PLAN, "Needs: P0-1", "Needs: P0-1, Phases 2a-2c"]),
    `${PLAN} Phase 1: needs Phase 2a, which is not before it, needs Phase 2b, which is not before it, needs Phase 2c, which is not before it`,
  ],
  "a question blocks nothing": [
    edit([SPEC, " Blocks: R4, Phase 2.", ""]),
    `${SPEC} Q1: does not say what it blocks`,
  ],
  "a number leads nowhere": [
    edit([PLAN, "its history", "its history, as R9, G9, Q9, P0-9 and Phase 9 say"]),
    `${PLAN} G9: not in Product.md`,
    `${PLAN} R9: not in any Requirements.md`,
    `${PLAN} Phase 9: not in the plan`,
    `${PLAN} P0-9: not in the plan`,
    `${PLAN} Q9: not in Requirements.md`,
  ],
  "a number is used twice": [
    edit([SPEC, "- R2 [test]", "- R1 [test] When it ends, it ends. Why: G2.\n- R2 [test]"]),
    `${SPEC} R1: already defined on line ${lineOf(sample[SPEC], "- R1 ")}`,
  ],
  "another work folder has used a number": [
    { ...sample, [SHIPPED]: "- R2 [test] When a shift ends, it ends. Why: G2.\n" },
    `${SPEC} R2: already used in another work folder`,
  ],
  "a link opens nothing": [
    edit([SPEC, "## Journey", "See [the map](../Architecture.md#map).\n\n## Journey"]),
    `${SPEC} the link to ../Architecture.md#map opens nothing`,
  ],
  "a reference link opens nothing": [
    edit([SPEC, "## Journey", "See [the map][arch].\n\n[arch]: ../Architecture.md\n\n## Journey"]),
    `${SPEC} the link to ../Architecture.md opens nothing`,
  ],
  "a link opens nothing in a folder named like dev-context": [
    edit([SPEC, "## Journey", "See [notes](../../dev-context-notes/a.md).\n\n## Journey"]),
    `${SPEC} the link to ../../dev-context-notes/a.md opens nothing`,
  ],
  "a link that opens nothing has a stray percent sign": [
    edit([SPEC, "## Journey", "See [the rate](50%.md).\n\n## Journey"]),
    `${SPEC} the link to 50%.md opens nothing`,
  ],
  "a doc is over its budget": [
    overBudget,
    `${PRODUCT} ${wc(overBudget[PRODUCT])} words, over its budget of 1000`,
  ],
  "a doc is over a raised budget": [
    overRaised,
    `${PRODUCT} ${wc(overRaised[PRODUCT])} words, over its budget of 1010`,
  ],
  "a budget is raised without a reason": [
    noReason,
    `${PRODUCT} ${wc(noReason[PRODUCT])} words, over its budget of 1000`,
  ],
  "a budget is raised with an empty reason": [
    emptyReason,
    `${PRODUCT} ${wc(emptyReason[PRODUCT])} words, over its budget of 1000`,
  ],
  "a budget is raised somewhere other than the first line": [
    lowDown,
    `${PRODUCT} ${wc(lowDown[PRODUCT])} words, over its budget of 1000`,
  ],
  // Once, and not again for every number in it.
  "requirements are in a form it can't read": [
    { ...sample, [SPEC]: "| R1 | test |\n|---|---|\n\n- Q1 Declines? Blocks: Phase 2.\n" },
    `${SPEC} found no requirements. Each starts with "- R1 [test]"`,
  ],
  "the plan isn't written yet": [
    Object.fromEntries(Object.entries(sample).filter(([name]) => name !== PLAN)),
    `${PLAN} not found`,
  ],
};

for (const [name, [files, ...expected]] of Object.entries(faults)) {
  test(`reports when ${name}`, () => {
    const { status, failures } = run(files);
    // One test below checks the line numbers. Here they would be noise.
    assert.deepEqual(failures.map((line) => line.replace(/:\d+ /, " ")), expected);
    assert.equal(status, 1);
  });
}

// ---- What should pass

test("accepts the examples in doc-standards.md", () => {
  const read = "2 goals, 4 requirements, 2 phases, 2 Phase 0 items and 1 open questions";
  const summary = `Read ${read}. Failures: 0.`;
  assert.deepEqual(run(sample), { status: 0, summary, failures: [] });
});

// Each row is fine as it is, or says the same thing another way.
const fine = {
  "numbers in bold": edit([SPEC, "- R1 [test]", "- **R1** `[test]`"]),
  "star bullets and a wrapped line": edit([
    SPEC,
    "- R1 [test] When a dispatcher assigns a job, ",
    "* R1 [test] When a dispatcher assigns a job,\n  ",
  ]),
  "a wrapped line that starts with another number": edit([
    SPEC,
    "if there are none. Why: G2.",
    "or repeats\n  R1. Why: G2.",
  ]),
  "a scenario whose requirements have their own heading": edit(
    [SPEC, "## Journey", "## Scenario"],
    [SPEC, "Requirements:\n", "### Requirements\n\n"],
  ),
  "a bullet that mentions a number first": edit([
    SPEC,
    "## Journey",
    "- R4 and R3 wait for the client.\n\n## Journey",
  ]),
  "a note about a dropped requirement": edit([
    SPEC,
    "- R4 [test]",
    "R16 was voice notes. It moved to future.md.\n\n- R4 [test]",
  ]),
  "a dropped requirement among the non-goals": edit([
    SPEC,
    "## Journey",
    "## Non-goals\n\n- R16, voice notes, moved to future.md.\n\n## Journey",
  ]),
  "an idea whose name starts with Dropped": edit(calmGoal, [
    FUTURE,
    "### Technician",
    "### Dropped jobs report\nWhy: G2.\n\n### Quiet hours\nWhy: G4.\n\n### Technician",
  ]),
  "a dropped idea that names a goal that is gone": edit([
    FUTURE,
    "write job status.\n",
    "write job status.\n\n## Dropped\n- Night mode. Why: G9 was cut.\n",
  ]),
  "a range": edit([PLAN, "R1, R2, R3", "R1 to R3"]),
  "phases in a list": edit(
    [PLAN, "Unblocks: Phase 1.", "Unblocks: Phases 1 and 2."],
    [PLAN, "Needs: Phase 1, P0-2", "Needs: Phase 1, P0-1, P0-2"],
  ),
  // The sample's own "Unblocks: Phase 2" and "Blocks: R4, Phase 2" now mean both.
  "a number that stands for its lettered phases": split(),
  "a plain phase that has lettered ones after it": beside(),
  "a range that ends at a letter": split([PLAN, "Needs: Phase 2a, P0-2", "Needs: Phases 1 to 2a, P0-2"]),
  "a range of letters": split([PLAN, "its history", "its history through Phases 2a-2b and 1-2"]),
  "a later phase that needs an item cleared long ago": edit([
    PLAN,
    "Needs: Phase 1, P0-2",
    "Needs: Phase 1, P0-1, P0-2",
  ]),
  "a list of decisions": edit([
    PLAN,
    "Decisions: a declined job keeps its history.",
    "Decisions:\n- Storage: jobs table.\n- History: kept.",
  ]),
  "a later phase in a remark": edit([PLAN, "Needs: P0-1", "Needs: P0-1 (Phase 2 reuses it)"]),
  "a note after Needs": edit([PLAN, "Needs: P0-1", "Needs: P0-1\nNotes: Phase 2 reuses it."]),
  "a mark on a finished phase": edit([PLAN, "## Phase 1:", "## [x] Phase 1:"]),
  "a calendar quarter": edit([PLAN, "keeps its history", "keeps its history until Q3 2027"]),
  "a ticked item for an answered question": edit([
    PLAN,
    "- [ ] P0-2 Get the client's answer to Q1",
    "- [x] P0-2 Get the client's answer to Q7",
  ]),
  "a ticked item whose answered question is on its second line": edit([
    PLAN,
    "- [ ] P0-2 Get the client's answer to Q1",
    "- [x] P0-2 Get the client's answer\n  to Q7",
  ]),
  "client material kept out of Git": edit([
    SPEC,
    "## Journey",
    "See [the call](../../dev-context/call.debrief.md).\n\n## Journey",
  ]),
  "a raised budget": edit([PRODUCT, "# Product\n", raised("1,100")]),
  "a code block": edit([
    SPEC,
    "## Journey",
    "```\n- R9 [test] See [this](nowhere.md) and G9.\n```\n\n## Journey",
  ]),
  "a code block that holds a shorter fence": edit([
    SPEC,
    "## Journey",
    "````\n- R8 [test] One.\n```\n- R9 [test] Two.\n````\n\n## Journey",
  ]),
  "a line that starts with inline code in triple backticks": edit([
    SPEC,
    "## Journey",
    "```npm test``` runs the tests.\n\n## Journey",
  ]),
  "links with spaces, parentheses and references": {
    ...edit([
      SPEC,
      "## Journey",
      "See [a](<job map.md>), [b](job_(1).md), [c][d] and a note[^1].\n\n[d]: job%20map.md\n[^1]: Explained here.\n\n## Journey",
    ]),
    "planning-docs/mvp/job map.md": "",
    "planning-docs/mvp/job_(1).md": "",
  },
  "Windows line endings": { ...sample, [SPEC]: sample[SPEC].replaceAll("\n", "\r\n") },
  "shipped work that names a goal and is mentioned": {
    ...edit(calmGoal, [PLAN, "keeps its history", "keeps its history, like R40"]),
    [SHIPPED]: shippedR40,
  },
  "a work folder with an odd name beside it": {
    ...sample,
    "planning-docs/c++ (old)/Requirements.md": "- R40 [test] When it ends, it ends. Why: G2.\n",
  },
  "a phase of another work folder": {
    ...edit(calmGoal, [PLAN, "Needs: P0-1", "Needs: P0-1, pilot Phase 7"]),
    [SHIPPED]: shippedR40,
  },
};

for (const [name, files] of Object.entries(fine)) {
  test(`accepts ${name}`, () => assert.deepEqual(run(files).failures, []));
}

test("reads one product in a repo that holds several", () => {
  const files = { "planning-docs/other/Product.md": "# Product\n\nG9 Unrelated. Signal: none.\n" };
  for (const [name, text] of Object.entries(sample)) {
    files[name.replace("planning-docs/", "planning-docs/acme/")] = text;
  }
  assert.deepEqual(run(files, "planning-docs/acme/mvp").failures, []);
});

// ---- How it reports

test("gives the line a failure is on", () => {
  const files = edit([SPEC, "R3 [check]", "R3"]);
  const place = `${SPEC}:${lineOf(files[SPEC], "- R3 ")}`;
  assert.deepEqual(run(files).failures, [`${place} R3: no verify tag`]);
});

test("says when it could not check links to client material", () => {
  const files = edit([
    SPEC,
    "## Journey",
    "See [a](../../dev-context/a.md) and [b](../../dev-context/b.md).\n\n## Journey",
  ]);
  const { status, summary } = run(files);
  assert.equal(status, 0);
  assert.match(summary, /Not checked: 2 links into dev-context\/, which is not in this checkout\.$/);
  assert.doesNotMatch(run(sample).summary, /Not checked/);
});

test("says how to use it when the folder holds no work", () => {
  const { status, failures } = run(sample, "planning-docs");
  assert.equal(status, 2);
  assert.match(failures[0], /^Usage: /);
});
