// Checks planning docs against the rules in doc-standards.md that a script can
// check. It only reads files. It needs Node, and no packages.
//
//   node check-docs.mjs planning-docs/<work>
//
// It prints one line for each thing that fails, then how much it read and what it
// could not check, and exits with 1 if anything failed. Without Node, check these
// rules by hand:
//
//   Goals         Each has a Signal, and is named by a requirement, shipped or
//                 planned, or by an item in future.md that isn't dropped.
//   Journeys      Each has a requirement, or no phase would build it.
//   Requirements  Each has one verify tag, a Why that names a goal, and exactly
//                 one phase that delivers it.
//   Phases        Each has Delivers, Needs, Decisions and Done when, and needs
//                 no later phase.
//   Phase 0       Each item gives the number of the phase it unblocks, and that
//                 phase lists the item under Needs. No earlier phase needs it.
//   Questions     Each says what it blocks.
//   Numbers       Each G, R, Q, P0 and Phase number is defined once, and none is
//                 mentioned that isn't defined. No other work folder has used
//                 the same R number. If the plan splits Phase 7 into 7a and 7b,
//                 "Phase 7" means both.
//   Links         Each relative link opens a file.
//   Size          Each doc that has a word budget is inside it.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";

// ---- Find and read the docs

const work = resolve(process.argv[2] ?? "");
const inWork = (name) => join(work, name);
if (!["Requirements.md", "Implementation-plan.md"].map(inWork).some(existsSync)) {
  process.stdout.write(
    "Usage: node check-docs.mjs planning-docs/<work>\n" +
      "The folder must hold Requirements.md or Implementation-plan.md.\n",
  );
  process.exit(2);
}

// The product docs sit beside the work folder. Shipped work is one level deeper.
const beside = dirname(work);
const root = basename(beside) === "archive" ? dirname(beside) : beside;
const repo = gitRoot(root) ?? dirname(root);

function gitRoot(folder) {
  if (existsSync(join(folder, ".git"))) return folder;
  return folder === dirname(folder) ? null : gitRoot(dirname(folder));
}

function load(path) {
  const found = existsSync(path);
  const text = found ? readFileSync(path, "utf8") : "";
  // An example in a code block is not the doc's own, so those lines are blanked.
  let opened = null;
  const raw = text.split(/\r?\n/).map((line) => {
    const marks = line.match(/^\s*(`{3,}(?=[^`]*$)|~{3,})/)?.[1];
    if (!opened) {
      opened = marks ?? null;
      return opened ? "" : line;
    }
    // The same marks close it, at least as many and with nothing after them.
    if (marks?.startsWith(opened) && line.trim() === marks) opened = null;
    return "";
  });
  const lines = raw.map((line) =>
    line
      .replace(/^(\s*)[*+](?=\s)/, "$1-") // every bullet is a dash
      .replace(/[*`]|(?<!\w)_+|_+(?!\w)/g, ""), // no bold, italics or code marks
  );
  return { path, found, text, raw, lines };
}

const product = load(join(root, "Product.md"));
const architecture = load(join(root, "Architecture.md"));
const future = load(join(root, "future.md"));
const spec = load(inWork("Requirements.md"));
const plan = load(inWork("Implementation-plan.md"));
const others = [root, join(root, "archive")]
  .filter(existsSync)
  .flatMap((folder) => readdirSync(folder).map((name) => join(folder, name)))
  .filter((folder) => folder !== work)
  .map((folder) => load(join(folder, "Requirements.md")));
const docs = [
  ...[product, architecture, future, spec, plan],
  ...["Decisions.md", "DESIGN.md"].map((name) => load(join(root, name))),
  ...["DESIGN.md", "CLAUDE.md", "REVIEW.md"].map((name) => load(join(repo, name))),
].filter(({ found }) => found);

// ---- Read their parts

// An entry is a bullet that starts with its number, such as "- R1 [test] When",
// and the lines under it. A goal needs no bullet. A bullet without the label,
// such as "- R7 and R8 wait for the client", is no entry if a labelled one
// defines R7, or if it is in Scope or Non-goals.
function entries(doc, prefix, label, bullet = "\\s*(?:#+|-|\\d+[.)])\\s+(?:\\[[ xX]\\]\\s+)?") {
  const start = new RegExp(`^(?:${bullet})(${prefix}\\d+[a-z]?)\\b`);
  const all = [];
  let open = null;
  let section = "";
  doc.lines.forEach((line, i) => {
    const id = line.match(start)?.[1];
    const heading = line.match(/^#+\s+(.*)/)?.[1];
    const newBlock = /^\S/.test(line) && !doc.lines[i - 1]?.trim();
    section = heading ?? section;
    if (id) {
      open = { id, line: i + 1, end: i + 1, text: line, section, titled: heading !== undefined };
      all.push(open);
    } else if (heading !== undefined || (newBlock && !open?.titled)) {
      open = null;
    } else if (open) {
      open.text += ` ${line.trim()}`;
      open.end = i + 1;
    }
  });
  const labelled = all.filter(({ text }) => label.test(text));
  const defined = new Set(labelled.map(({ id }) => id));
  const mention = ({ id, section }) => defined.has(id) || /^(scope|non-goals)\b/i.test(section);
  return all.filter((entry) => labelled.includes(entry) || !mention(entry));
}

function readPhases(doc) {
  const all = [];
  let phase = null;
  let field = null;
  doc.lines.forEach((line, i) => {
    const [, marks, number] =
      line.match(/^(#+)\s+(?:(?:\[x\]|\W)*Phase\s+(\d+(?:\.\d+)?[a-z]?)\b)?/i) ?? [];
    if (number) {
      phase = { id: `Phase ${number}`, line: i + 1, depth: marks.length };
      all.push(phase);
      field = null;
    } else if (marks?.length <= phase?.depth) {
      phase = null;
    }
    if (!phase || marks) return;
    const label = line.match(
      /^\s*(?:-\s+)?(Delivers|Needs|Decisions|Done when|Known issues):(.*)/i,
    );
    if (label) {
      field = label[1].toLowerCase();
      phase[field] = `${phase[field] ?? ""} ${label[2].trim()}`.trim();
    } else if (/^[A-Z][\w ]*:/.test(line) && field !== "decisions") {
      field = null; // some other label, such as "Notes:"
    } else if (field) {
      phase[field] = `${phase[field]} ${line.trim()}`.trim();
    }
  });
  return all;
}

// A journey, or a scenario, runs to the next heading that isn't under it.
function readJourneys(doc) {
  const all = [];
  let open = null;
  doc.lines.forEach((line, i) => {
    const [, marks, title] = line.match(/^(#+)\s+(.*)/) ?? [];
    if (marks?.length <= open?.depth) open = null;
    if (/^(journey|scenario)\b[^:]*:/i.test(title)) {
      open = { id: title.trim(), line: i + 1, depth: marks.length };
      all.push(open);
    }
    if (open) open.end = i + 1;
  });
  return all;
}

// The words after a label such as "Blocks:", up to the end of the sentence.
function after(text, label) {
  return text.match(new RegExp(`\\b${label}:\\s*(.*?)\\s*(?:\\.(?=\\s|$)|$)`, "i"))?.[1] ?? "";
}

// "R1, R3 to R5 and R9" gives R1, R3, R4, R5 and R9.
function numbersIn(text, prefix) {
  const span = `\\b${prefix}(\\d+[a-z]?)\\b(?:(?:\\s*(?:-|–|to|through)\\s*${prefix}|[-–])(\\d+)\\b)?`;
  return spread(text, new RegExp(span, "g")).map((number) => prefix + number);
}

// "Phases 1, 3 to 5 and Phase 9" gives Phase 1, 3, 4, 5 and 9. "mvp Phase 3" gives
// none when mvp is another work folder.
const otherFolders = others
  .filter(({ found }) => found)
  .map(({ path }) => basename(dirname(path)).replace(/[^\w\s-]/g, "\\$&"));
const notElsewhere = otherFolders.length ? `(?<!\\b(?:${otherFolders.join("|")})\\s+)` : "";
function phasesIn(text = "") {
  const number = "\\d+(?:\\.\\d+)?[a-z]?\\b";
  const between = "(?:[\\s,&–-]|and\\b|to\\b|through\\b|phases?\\b)+";
  const list = new RegExp(`${notElsewhere}\\bphases?\\s+(${number}(?:${between}${number})*)`, "gi");
  const to = "\\s*(?:-|–|to|through)\\s*(?:phases?\\s*)?";
  const span = new RegExp(`(${number})(?:${to}(${number}))?`, "gi");
  return [...text.matchAll(list)]
    .flatMap(([, run]) => [...run.matchAll(span)])
    .flatMap(([, first, last]) => phaseSpan(first, last))
    .map((number) => `Phase ${number}`);
}

// Where the plan splits Phase 7 into 7a, 7b and 7c, "7" gives all three, "7b" gives
// itself, and "6 to 7b" gives 6, 7a and 7b.
function phaseSpan(first, last = first) {
  const whole = (number) => number.replace(/[a-z]$/i, "");
  const steps = Math.max(0, parseInt(last, 10) - parseInt(first, 10));
  const between = Array.from({ length: steps }, (_, i) => String(parseInt(first, 10) + i + 1));
  const tooSoon = (number) => whole(number) === whole(first) && number < first;
  const tooLate = (number) =>
    last !== whole(last) && whole(number) === whole(last) && number > last;
  const inside = [whole(first), ...between]
    .flatMap(partsOf)
    .filter((number) => !tooSoon(number) && !tooLate(number));
  const ends = [first, last].filter((number) => number !== whole(number));
  return [...new Set([...inside, ...ends])];
}

function partsOf(number) {
  const numbers = phases.map(({ id }) => id.replace("Phase ", ""));
  const parts = numbers.filter((other) => /[a-z]$/i.test(other) && other.slice(0, -1) === number);
  return numbers.includes(number) || !parts.length ? [number] : parts;
}

function spread(text, span) {
  return [...text.matchAll(span)].flatMap(([, from, to]) => {
    const between = Math.max(0, Number(to) - parseInt(from, 10)) || 0;
    const rest = Array.from({ length: between }, (_, i) => String(parseInt(from, 10) + i + 1));
    return [from, ...rest];
  });
}

const goalsIn = (text) => numbersIn(text.split(/\bWhy:/i)[1] ?? "", "G");
const requirementLabel = /\[\W*(test|eval|check)\b|\bWhy:/i;

const goals = entries(product, "G", /\bSignal:/i, "\\s*(?:#+|-|\\d+[.)])\\s+|");
const requirements = entries(spec, "R", requirementLabel);
const journeys = readJourneys(spec);
const otherRequirements = others.flatMap((doc) => entries(doc, "R", requirementLabel));
const questions = entries(spec, "Q", /\bBlocks:/i);
const items = entries(plan, "P0-", /\bUnblocks:/i).map((item) => ({
  ...item,
  unblocks: after(item.text, "Unblocks"),
}));
const phases = readPhases(plan);
const builds = phases.filter(({ id }) => id !== "Phase 0");
const position = (id) => builds.findIndex((phase) => phase.id === id);
// What was dropped serves no goal, and may name one that is gone.
const dropped = future.lines.findIndex((line) => /^#+\s+Dropped\W*$/i.test(line));
const upcoming = { ...future, lines: future.lines.slice(0, dropped < 0 ? undefined : dropped) };
// Numbers that can be mentioned but not delivered: another work folder's, and one
// that starts a line here, such as "R16 moved to future.md".
const mentionable = [
  ...otherRequirements,
  ...spec.lines.map((line) => ({ id: line.match(/^(?:- )?(R\d+[a-z]?)\b/)?.[1] })),
].filter(({ id }) => !requirements.some((requirement) => requirement.id === id));

// ---- Check them

const failures = [];
function fail(doc, line, message) {
  failures.push({ doc, line, message });
}
function failEntry(doc, { id, line }, problems) {
  const real = problems.filter(Boolean);
  if (real.length) fail(doc, line, `${id}: ${real.join(", ")}`);
}

// A doc that is missing, or in a form this can't read, fails once here.
for (const [doc, found, form] of [
  [product, goals, 'goals. Each starts its line with its number, such as "G1"'],
  [spec, requirements, 'requirements. Each starts with "- R1 [test]"'],
  [plan, builds, 'phases. Each starts with "## Phase 1:"'],
]) {
  if (!doc.found) fail(doc, 0, "not found");
  else if (!found.length) fail(doc, 0, `found no ${form}`);
}

const goalsNamed = new Set([
  ...[...requirements, ...otherRequirements].flatMap(({ text }) => goalsIn(text)),
  ...numbersIn(upcoming.lines.join("\n"), "G"),
]);
for (const goal of goals) {
  failEntry(product, goal, [
    !after(goal.text, "Signal") && "no Signal",
    requirements.length &&
      !goalsNamed.has(goal.id) &&
      "no requirement, shipped or planned, and no item in future.md names it",
  ]);
}

for (const journey of journeys) {
  const inside = ({ line }) => line > journey.line && line <= journey.end;
  failEntry(spec, journey, [
    requirements.length && !requirements.some(inside) && "no requirement, so no phase builds it",
  ]);
}

for (const requirement of requirements) {
  const { id, text } = requirement;
  const tags = [...text.matchAll(/\[([^\]]*)\](?!\()/g)]
    .map(([, inside]) => inside.toLowerCase().match(/\w+/g) ?? [])
    .filter((words) => words.every((word) => /^(test|eval|check)$/.test(word)))
    .flat();
  const inPhases = builds.filter(({ delivers = "" }) => numbersIn(delivers, "R").includes(id));
  failEntry(spec, requirement, [
    !tags.length && "no verify tag",
    tags.length > 1 && `${tags.length} verify tags`,
    !goalsIn(text).length && "no Why that names a goal",
    builds.length && !inPhases.length && "in no phase",
    inPhases.length > 1 && `in ${inPhases.map((phase) => phase.id).join(" and ")}`,
  ]);
}

builds.forEach((phase, index) => {
  const needs = (phase.needs ?? "").replace(/\([^)]*\)/g, ""); // a remark is no need
  const delivers = numbersIn(phase.delivers ?? "", "R");
  const undefinedHere = mentionable.map(({ id }) => id).filter((id) => delivers.includes(id));
  const neededItems = numbersIn(needs, "P0-");
  const tooEarly = phasesIn(needs).filter((id) => position(id) >= index);
  const leftOut = items.filter(
    ({ id, unblocks }) => phasesIn(unblocks).includes(phase.id) && !neededItems.includes(id),
  );
  const tooLate = items.filter(({ id, unblocks }) => {
    const first = Math.min(...phasesIn(unblocks).map(position));
    return neededItems.includes(id) && first > index && first !== Infinity;
  });
  failEntry(plan, phase, [
    ...["Delivers", "Needs", "Decisions", "Done when"]
      .filter((name) => !phase[name.toLowerCase()])
      .map((name) => `no ${name}`),
    ...undefinedHere.map((id) => `delivers ${id}, which Requirements.md does not define`),
    ...tooEarly.map((id) => `needs ${id}, which is not before it`),
    ...leftOut.map(({ id }) => `${id} unblocks it but is not under Needs`),
    ...tooLate.map(({ id }) => `needs ${id}, which says it unblocks only later phases`),
  ]);
});

for (const item of items) {
  failEntry(plan, item, [!phasesIn(item.unblocks).length && "no phase number after Unblocks"]);
}
for (const question of questions) {
  failEntry(spec, question, [!after(question.text, "Blocks") && "does not say what it blocks"]);
}

// Numbers. A kind that has none defined already failed above.
for (const [doc, found] of [
  [product, goals],
  [spec, requirements],
  [spec, questions],
  [plan, items],
  [plan, phases],
]) {
  for (const { id, line } of found) {
    const first = found.find((entry) => entry.id === id).line;
    if (line !== first) fail(doc, line, `${id}: already defined on line ${first}`);
  }
}
const reused = requirements.filter(({ id }) => otherRequirements.some((other) => other.id === id));
if (reused.length) {
  const ids = reused.map(({ id }) => id).join(", ");
  fail(spec, 0, `${ids}: already used in another work folder`);
}
const both = [spec, plan];
if (goals.length) {
  mentions([architecture, upcoming, ...both], (line) => numbersIn(line, "G"), goals, "Product.md");
}
if (requirements.length) {
  const known = [...requirements, ...mentionable];
  mentions(both, (line) => numbersIn(line, "R"), known, "any Requirements.md");
}
if (phases.length) {
  mentions(both, phasesIn, phases, "the plan");
  mentions(both, (line) => numbersIn(line, "P0-"), items, "the plan");
}
if (spec.found) {
  // A ticked item may name a question that was answered and is gone.
  const ticked = items.filter(({ text }) => /^\s*-\s+\[x\]/i.test(text));
  const isTicked = (i) => ticked.some(({ line, end }) => i + 1 >= line && i + 1 <= end);
  const open = { ...plan, lines: plan.lines.map((line, i) => (isTicked(i) ? "" : line)) };
  mentions([spec, open], questionsIn, questions, "Requirements.md");
}

function mentions(where, find, defined, home) {
  const known = new Set(defined.map(({ id }) => id));
  for (const doc of where) {
    doc.lines.forEach((line, i) => {
      const unknown = [...new Set(find(line))].filter((id) => !known.has(id));
      if (unknown.length) fail(doc, i + 1, `${unknown.join(", ")}: not in ${home}`);
    });
  }
}

function questionsIn(line) {
  return numbersIn(line.replace(/\bQ[1-4]\s+(FY)?\d{2,4}\b/g, ""), "Q"); // Q3 2027 is a quarter
}

// A repo can keep client material out of Git, so the whole folder may be missing.
const context = join(repo, "dev-context");
let unchecked = 0;
for (const doc of docs) {
  doc.raw.forEach((line, i) => {
    for (const target of linksIn(line)) {
      if (/^([a-z][a-z\d+.-]*:|#|\/\/)/i.test(target)) continue;
      const path = target.replace(/[?#].*/, "").replace(/%20/g, " ");
      const file = path.startsWith("/") ? join(repo, path) : resolve(dirname(doc.path), path);
      const inContext = `${file}${sep}`.startsWith(`${context}${sep}`);
      if (inContext && !existsSync(context)) unchecked += 1;
      else if (!existsSync(file)) fail(doc, i + 1, `the link to ${target} opens nothing`);
    }
  });
}

// Finds [a](x.md), [a](<x y.md>), [a](x_(1).md) and the reference form, [a]: x.md.
function linksIn(line) {
  const text = line.replace(/`[^`]*`/g, "");
  const inline = /\]\(\s*(?:<([^<>]*)>|((?:[^\s()]|\([^\s()]*\))+))/g;
  const reference = /^\s*\[(?!\^)[^\]]+\]:\s*(?:<([^<>]*)>|(\S+))(?:\s+["'(].*)?\s*$/g;
  return [...text.matchAll(inline), ...text.matchAll(reference)].map(
    ([, bracketed, plain]) => bracketed ?? plain,
  );
}

// The standard budgets are the numbers in the headings of doc-standards.md.
const standards = readFileSync(fileURLToPath(new URL("doc-standards.md", import.meta.url)), "utf8");
const toNumber = (digits) => Number(digits.replaceAll(",", ""));
const budgets = new Map(
  [...standards.matchAll(/^### (\S+\.md) \(([\d,]+) words\)/gm)].map(
    ([, name, words]) => [name, toNumber(words)],
  ),
);
for (const doc of docs) {
  // A raised budget is the first line under the title, with its reason on that line.
  const raised = doc.lines
    .join("\n")
    .match(/^\s*(?:#.*\n\s*)?Budget:[ \t]*([\d,]+) words\b.*\bWhy:.*\S/i);
  const budget = raised ? toNumber(raised[1]) : budgets.get(basename(doc.path));
  const words = doc.text.split(/\s+/).filter(Boolean).length;
  if (words > budget) fail(doc, 0, `${words} words, over its budget of ${budget}`);
}

// ---- Report

const order = [product, spec, plan, ...docs].map(({ path }) => path);
failures.sort(
  (a, b) => order.indexOf(a.doc.path) - order.indexOf(b.doc.path) || a.line - b.line,
);
for (const { doc, line, message } of failures) {
  const place = relative(process.cwd(), doc.path) + (line ? `:${line}` : "");
  process.stdout.write(`${place} ${message}\n`);
}
process.stdout.write(
  `Read ${goals.length} goals, ${requirements.length} requirements, ${builds.length} phases, ` +
    `${items.length} Phase 0 items and ${questions.length} open questions. ` +
    `Failures: ${failures.length}.` +
    (unchecked
      ? ` Not checked: ${unchecked} links into dev-context/, which is not in this checkout.`
      : "") +
    "\n",
);
process.exitCode = failures.length ? 1 : 0;
