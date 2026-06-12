const test = require("node:test");
const assert = require("node:assert/strict");

const {
  defaultOrder,
  applyMove,
  reconcileOrder,
  loadOrder,
  saveOrder,
  clearOrder,
} = require("./order.js");

const priorityRank = {
  "P0 Critical": 0,
  "P1 High": 1,
  "P2 Normal": 2,
  "P3 Watch": 3,
};

const samplePriorities = [
  { id: "b", priority: "P1 High" },
  { id: "a", priority: "P0 Critical" },
  { id: "d", priority: "P2 Normal" },
  { id: "c", priority: "P1 High" },
];

function makeStorage(initial = {}) {
  const store = { ...initial };
  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => {
      store[key] = String(value);
    },
    removeItem: (key) => {
      delete store[key];
    },
    dump: () => ({ ...store }),
  };
}

test("defaultOrder sorts ids by priority rank, keeping ties in input order", () => {
  assert.deepEqual(defaultOrder(samplePriorities, priorityRank), [
    "a",
    "b",
    "c",
    "d",
  ]);
});

test("applyMove inserts the dragged id at the target position", () => {
  assert.deepEqual(applyMove(["a", "b", "c", "d"], "d", "b"), [
    "a",
    "d",
    "b",
    "c",
  ]);
});

test("applyMove returns the order unchanged when source equals target", () => {
  assert.deepEqual(applyMove(["a", "b", "c"], "b", "b"), ["a", "b", "c"]);
});

test("applyMove returns the order unchanged when ids are unknown", () => {
  assert.deepEqual(applyMove(["a", "b", "c"], "zzz", "b"), ["a", "b", "c"]);
  assert.deepEqual(applyMove(["a", "b", "c"], "a", "zzz"), ["a", "b", "c"]);
});

test("loadOrder returns the default order when nothing is saved", () => {
  const storage = makeStorage();
  assert.deepEqual(loadOrder(storage, "k", ["a", "b", "c"]), ["a", "b", "c"]);
});

test("loadOrder returns the saved order when it matches current ids", () => {
  const storage = makeStorage({ k: JSON.stringify(["c", "a", "b"]) });
  assert.deepEqual(loadOrder(storage, "k", ["a", "b", "c"]), ["c", "a", "b"]);
});

test("loadOrder drops saved ids that no longer exist", () => {
  const storage = makeStorage({ k: JSON.stringify(["gone", "b", "a"]) });
  assert.deepEqual(loadOrder(storage, "k", ["a", "b"]), ["b", "a"]);
});

test("loadOrder appends new ids missing from the saved order, in default position order", () => {
  const storage = makeStorage({ k: JSON.stringify(["b", "a"]) });
  assert.deepEqual(loadOrder(storage, "k", ["a", "new1", "b", "new2"]), [
    "b",
    "a",
    "new1",
    "new2",
  ]);
});

test("loadOrder falls back to default order on corrupt JSON", () => {
  const storage = makeStorage({ k: "{not json" });
  assert.deepEqual(loadOrder(storage, "k", ["a", "b"]), ["a", "b"]);
});

test("loadOrder falls back to default order when saved value is not an array of strings", () => {
  const storage = makeStorage({ k: JSON.stringify({ a: 1 }) });
  assert.deepEqual(loadOrder(storage, "k", ["a", "b"]), ["a", "b"]);
});

test("saveOrder persists the order as JSON under the key", () => {
  const storage = makeStorage();
  saveOrder(storage, "k", ["b", "a"]);
  assert.equal(storage.dump().k, JSON.stringify(["b", "a"]));
});

test("saveOrder swallows storage errors instead of throwing", () => {
  const broken = {
    setItem: () => {
      throw new Error("quota");
    },
  };
  assert.doesNotThrow(() => saveOrder(broken, "k", ["a"]));
});

test("clearOrder removes the saved order", () => {
  const storage = makeStorage({ k: JSON.stringify(["a"]) });
  clearOrder(storage, "k");
  assert.equal(storage.dump().k, undefined);
});

test("loadOrder swallows storage read errors and returns the default order", () => {
  const broken = {
    getItem: () => {
      throw new Error("denied");
    },
  };
  assert.deepEqual(loadOrder(broken, "k", ["a", "b"]), ["a", "b"]);
});

test("applyMove with place=after inserts the dragged id after the target", () => {
  assert.deepEqual(applyMove(["a", "b", "c", "d"], "a", "c", "after"), [
    "b",
    "c",
    "a",
    "d",
  ]);
});

test("applyMove with place=after onto the last item moves the id to the end", () => {
  assert.deepEqual(applyMove(["a", "b", "c"], "a", "c", "after"), ["b", "c", "a"]);
});

test("applyMove defaults to inserting before the target", () => {
  assert.deepEqual(applyMove(["a", "b", "c", "d"], "d", "b"), ["a", "d", "b", "c"]);
});

test("reconcileOrder keeps known ids, appends new ones, returns default on garbage", () => {
  assert.deepEqual(reconcileOrder(["c", "a"], ["a", "b", "c"]), ["c", "a", "b"]);
  assert.deepEqual(reconcileOrder(["x", "b"], ["a", "b"]), ["b", "a"]);
  assert.deepEqual(reconcileOrder(null, ["a", "b"]), ["a", "b"]);
  assert.deepEqual(reconcileOrder([1, "a"], ["a", "b"]), ["a", "b"]);
});

test("reconcileOrder drops duplicate ids, keeping the first occurrence", () => {
  assert.deepEqual(reconcileOrder(["b", "a", "b"], ["a", "b", "c"]), ["b", "a", "c"]);
});
