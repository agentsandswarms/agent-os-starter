const test = require("node:test");
const assert = require("node:assert/strict");

const { buildViewModel, STALE_AFTER_MS } = require("./merge.js");

const NOW = Date.parse("2026-06-10T12:00:00.000Z");

function sampleState() {
  return {
    priorities: [
      { id: "alpha", title: "Alpha", priority: "P1 High", status: "In progress", jira: [{ key: "SKY-1", url: "https://x/SKY-1" }], archived: false },
      { id: "beta", title: "Beta", priority: "P0 Critical", status: "Done", jira: [], archived: true },
      { id: "gamma", title: "Gamma", priority: "P2 Normal", status: "Waiting", jira: [{ key: "SKY-2", url: "https://x/SKY-2" }], archived: false },
    ],
    misc: [
      { id: "m1", title: "Open task", done: false, doneAt: null },
      { id: "m2", title: "Done task", done: true, doneAt: "2026-06-09T00:00:00.000Z" },
    ],
    order: ["gamma", "alpha"],
  };
}

function sampleSnapshot() {
  return {
    generatedAt: "2026-06-10T11:00:00.000Z",
    jira: {
      generatedAt: "2026-06-10T11:00:00.000Z",
      issues: { "SKY-1": { status: "In Review", assignee: "Dana", summary: "s", updated: "2026-06-10" } },
    },
    inbound: {
      slack: { generatedAt: "2026-06-08T11:00:00.000Z", count: 4, detail: "", items: [] },
      gmail: { generatedAt: null, count: null, detail: "", items: [] },
      calendar: { generatedAt: null, count: null, detail: "", items: [] },
    },
  };
}

test("reconciles order (missing ids appended by priority rank) and splits archived", () => {
  const vm = buildViewModel(sampleState(), sampleSnapshot(), NOW);
  assert.deepEqual(vm.order, ["gamma", "alpha", "beta"]);
  assert.deepEqual(vm.active.map((c) => c.id), ["gamma", "alpha"]);
  assert.deepEqual(vm.archived.map((c) => c.id), ["beta"]);
});

test("decorates jira links with live status when the snapshot has the key", () => {
  const vm = buildViewModel(sampleState(), sampleSnapshot(), NOW);
  const alpha = vm.active.find((c) => c.id === "alpha");
  assert.equal(alpha.jira[0].live.status, "In Review");
  const gamma = vm.active.find((c) => c.id === "gamma");
  assert.equal(gamma.jira[0].live, null);
});

test("splits misc into open and done", () => {
  const vm = buildViewModel(sampleState(), sampleSnapshot(), NOW);
  assert.deepEqual(vm.miscOpen.map((m) => m.id), ["m1"]);
  assert.deepEqual(vm.miscDone.map((m) => m.id), ["m2"]);
});

test("freshness: recent is fresh, >24h or null is stale", () => {
  const vm = buildViewModel(sampleState(), sampleSnapshot(), NOW);
  assert.equal(vm.freshness.jira.stale, false);
  assert.equal(vm.freshness.slack.stale, true);
  assert.equal(vm.freshness.gmail.stale, true);
  assert.equal(vm.freshness.gmail.generatedAt, null);
  assert.equal(STALE_AFTER_MS, 24 * 60 * 60 * 1000);
});

test("tolerates a missing/empty snapshot", () => {
  const vm = buildViewModel(sampleState(), null, NOW);
  assert.equal(vm.active[0].jira[0].live ?? null, null);
  assert.equal(vm.freshness.jira.stale, true);
});
