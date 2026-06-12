const test = require("node:test");
const assert = require("node:assert/strict");

const Store = require("./store.js");

function sampleState() {
  return {
    priorities: [
      { id: "alpha", title: "Alpha", priority: "P0 Critical", status: "In progress", deadline: "TBD", why: "w", nextAction: "n", stakeholders: [], jira: [], resources: [], notes: "", archived: false },
      { id: "beta", title: "Beta", priority: "P1 High", status: "Waiting", deadline: "TBD", why: "", nextAction: "", stakeholders: [], jira: [], resources: [], notes: "", archived: false },
    ],
    misc: [
      { id: "task-1", title: "Task 1", status: "Not started", source: "Test", next: "do it", links: [], done: false, doneAt: null },
    ],
    order: ["alpha", "beta"],
  };
}

test("patchPriority updates whitelisted fields without mutating input", () => {
  const state = sampleState();
  const next = Store.patchPriority(state, "beta", { status: "Done", notes: "hi" });
  assert.equal(next.priorities[1].status, "Done");
  assert.equal(next.priorities[1].notes, "hi");
  assert.equal(state.priorities[1].status, "Waiting");
});

test("patchPriority rejects unknown fields, bad enum values, empty patches", () => {
  const state = sampleState();
  assert.throws(() => Store.patchPriority(state, "alpha", { id: "x" }), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.patchPriority(state, "alpha", { status: "Sideways" }), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.patchPriority(state, "alpha", { priority: "P9" }), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.patchPriority(state, "alpha", { archived: "yes" }), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.patchPriority(state, "alpha", {}), (e) => e.code === "VALIDATION");
});

test("patchPriority throws NOT_FOUND for unknown id", () => {
  assert.throws(() => Store.patchPriority(sampleState(), "nope", { status: "Done" }), (e) => e.code === "NOT_FOUND");
});

test("addPriority creates a minimal card, slug id, appended to order", () => {
  const next = Store.addPriority(sampleState(), { title: "Fix The Thing!", priority: "P2 Normal" });
  const card = next.priorities[2];
  assert.equal(card.id, "fix-the-thing");
  assert.equal(card.status, "Not started");
  assert.equal(card.deadline, "TBD");
  assert.deepEqual(card.jira, []);
  assert.equal(card.archived, false);
  assert.deepEqual(next.order, ["alpha", "beta", "fix-the-thing"]);
});

test("addPriority de-duplicates slug ids with a numeric suffix", () => {
  const once = Store.addPriority(sampleState(), { title: "Alpha", priority: "P1 High" });
  const twice = Store.addPriority(once, { title: "Alpha", priority: "P1 High" });
  assert.equal(once.priorities[2].id, "alpha-2");
  assert.equal(twice.priorities[3].id, "alpha-3");
});

test("addPriority requires title and a valid level", () => {
  assert.throws(() => Store.addPriority(sampleState(), { title: "  ", priority: "P1 High" }), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.addPriority(sampleState(), { title: "X", priority: "huge" }), (e) => e.code === "VALIDATION");
});

test("patchMisc done=true stamps doneAt; done=false clears it", () => {
  const state = sampleState();
  const done = Store.patchMisc(state, "task-1", { done: true }, "2026-06-10T12:00:00.000Z");
  assert.equal(done.misc[0].done, true);
  assert.equal(done.misc[0].doneAt, "2026-06-10T12:00:00.000Z");
  const undone = Store.patchMisc(done, "task-1", { done: false }, "2026-06-10T13:00:00.000Z");
  assert.equal(undone.misc[0].done, false);
  assert.equal(undone.misc[0].doneAt, null);
});

test("patchMisc validates fields and id", () => {
  assert.throws(() => Store.patchMisc(sampleState(), "task-1", { links: "not-an-array" }, "t"), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.patchMisc(sampleState(), "ghost", { done: true }, "t"), (e) => e.code === "NOT_FOUND");
});

test("addMisc creates an open task with defaults", () => {
  const next = Store.addMisc(sampleState(), { title: "Ping Dana" });
  const item = next.misc[1];
  assert.equal(item.id, "ping-dana");
  assert.equal(item.status, "Not started");
  assert.equal(item.source, "Dashboard");
  assert.equal(item.done, false);
  assert.deepEqual(item.links, []);
});

test("setOrder accepts a permutation and rejects unknown or duplicate ids", () => {
  const next = Store.setOrder(sampleState(), ["beta", "alpha"]);
  assert.deepEqual(next.order, ["beta", "alpha"]);
  assert.throws(() => Store.setOrder(sampleState(), ["beta", "ghost"]), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.setOrder(sampleState(), ["beta", "beta"]), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.setOrder(sampleState(), "beta"), (e) => e.code === "VALIDATION");
});

test("validateSnapshot enforces the minimal shape", () => {
  const ok = { generatedAt: "2026-06-10T12:00:00.000Z", jira: { generatedAt: null, issues: {} }, inbound: {} };
  assert.equal(Store.validateSnapshot(ok), ok);
  assert.throws(() => Store.validateSnapshot(null), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.validateSnapshot({ inbound: {} }), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.validateSnapshot({ jira: { issues: {} } }), (e) => e.code === "VALIDATION");
});

test("exports the six statuses and four priority levels", () => {
  assert.deepEqual(Store.STATUSES, ["Not started", "In progress", "Blocked", "Waiting", "Ready for review", "Done"]);
  assert.deepEqual(Store.PRIORITY_LEVELS, ["P0 Critical", "P1 High", "P2 Normal", "P3 Watch"]);
});

test("patchPriority and patchMisc reject blank title", () => {
  const state = sampleState();
  assert.throws(() => Store.patchPriority(state, "alpha", { title: "  " }), (e) => e.code === "VALIDATION");
  assert.throws(() => Store.patchMisc(state, "task-1", { title: "  " }, "t"), (e) => e.code === "VALIDATION");
});

test("setOrder requires a complete permutation", () => {
  assert.throws(() => Store.setOrder(sampleState(), ["alpha"]), (e) => e.code === "VALIDATION");
});

test("addPriority, addMisc, and setOrder do not mutate input state", () => {
  const s1 = sampleState();
  const before1 = JSON.stringify(s1);
  Store.addPriority(s1, { title: "New Thing", priority: "P2 Normal" });
  assert.equal(JSON.stringify(s1), before1);

  const s2 = sampleState();
  const before2 = JSON.stringify(s2);
  Store.addMisc(s2, { title: "New Task" });
  assert.equal(JSON.stringify(s2), before2);

  const s3 = sampleState();
  const before3 = JSON.stringify(s3);
  Store.setOrder(s3, ["beta", "alpha"]);
  assert.equal(JSON.stringify(s3), before3);
});

test("slugify: all-punctuation title yields 'item'; 60-char cut on hyphen yields no trailing hyphen", () => {
  const s1 = Store.addPriority(sampleState(), { title: "!!!", priority: "P1 High" });
  assert.equal(s1.priorities[2].id, "item");

  // "ab " repeated 25 times = 75 chars; slugified = "ab-ab-ab-..." the 60-char cut lands on a hyphen boundary
  const longTitle = "ab ".repeat(25);
  const s2 = Store.addPriority(sampleState(), { title: longTitle, priority: "P1 High" });
  const id = s2.priorities[2].id;
  assert.ok(!id.endsWith("-"), `id should not end with hyphen, got: "${id}"`);
});

// --- Fix 1: new KINDS validators and extended field whitelists ---

test("patchPriority accepts stakeholders as a string array", () => {
  const state = sampleState();
  const next = Store.patchPriority(state, "alpha", { stakeholders: ["Ana", "Dana"] });
  assert.deepEqual(next.priorities[0].stakeholders, ["Ana", "Dana"]);
});

test("patchPriority accepts jira as an array of {key, url} links", () => {
  const state = sampleState();
  const next = Store.patchPriority(state, "alpha", { jira: [{ key: "SKY-1", url: "https://x/SKY-1" }] });
  assert.deepEqual(next.priorities[0].jira, [{ key: "SKY-1", url: "https://x/SKY-1" }]);
});

test("patchPriority accepts resources as an array of {label, url} links", () => {
  const state = sampleState();
  const next = Store.patchPriority(state, "alpha", { resources: [{ label: "Doc", url: "https://x" }] });
  assert.deepEqual(next.priorities[0].resources, [{ label: "Doc", url: "https://x" }]);
});

test("patchPriority accepts detail as {label, url}", () => {
  const state = sampleState();
  const next = Store.patchPriority(state, "alpha", { detail: { label: "Deep dive", url: "./pages/x.html" } });
  assert.deepEqual(next.priorities[0].detail, { label: "Deep dive", url: "./pages/x.html" });
});

test("patchPriority accepts detail as null", () => {
  const state = sampleState();
  const next = Store.patchPriority(state, "alpha", { detail: null });
  assert.equal(next.priorities[0].detail, null);
});

test("patchPriority rejects stakeholders that is not an array of strings", () => {
  const state = sampleState();
  assert.throws(() => Store.patchPriority(state, "alpha", { stakeholders: "Ana" }), (e) => e.code === "VALIDATION");
});

test("patchPriority rejects jira link missing url", () => {
  const state = sampleState();
  assert.throws(() => Store.patchPriority(state, "alpha", { jira: [{ key: "SKY-1" }] }), (e) => e.code === "VALIDATION");
});

test("patchPriority rejects detail missing label", () => {
  const state = sampleState();
  assert.throws(() => Store.patchPriority(state, "alpha", { detail: { url: "x" } }), (e) => e.code === "VALIDATION");
});

test("patchMisc accepts links as an array of {label, url} links", () => {
  const state = sampleState();
  const next = Store.patchMisc(state, "task-1", { links: [{ label: "SKY-2", url: "https://x" }] }, "t");
  assert.deepEqual(next.misc[0].links, [{ label: "SKY-2", url: "https://x" }]);
});

test("patchMisc rejects links containing an empty object", () => {
  const state = sampleState();
  assert.throws(() => Store.patchMisc(state, "task-1", { links: [{}] }, "t"), (e) => e.code === "VALIDATION");
});
