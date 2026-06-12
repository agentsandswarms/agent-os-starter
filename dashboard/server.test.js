const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");

const { createApp } = require("./server.js");

function fixtureState() {
  return {
    priorities: [
      { id: "alpha", title: "Alpha", priority: "P0 Critical", status: "In progress", deadline: "TBD", why: "", nextAction: "old", stakeholders: [], jira: [], resources: [], notes: "", archived: false },
      { id: "beta", title: "Beta", priority: "P1 High", status: "Waiting", deadline: "TBD", why: "", nextAction: "", stakeholders: [], jira: [], resources: [], notes: "", archived: false },
    ],
    misc: [{ id: "task-1", title: "Task 1", status: "Not started", source: "Test", next: "", links: [], done: false, doneAt: null }],
    order: ["alpha", "beta"],
  };
}

function fixtureSnapshot() {
  return {
    generatedAt: null,
    jira: { generatedAt: null, issues: {} },
    inbound: {
      slack: { generatedAt: null, count: null, detail: "", items: [] },
      gmail: { generatedAt: null, count: null, detail: "", items: [] },
      calendar: { generatedAt: null, count: null, detail: "", items: [] },
    },
    attentionItems: [],
    calendarDays: [],
  };
}

function boot(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agent-server-"));
  fs.writeFileSync(path.join(dir, "priorities.json"), JSON.stringify(fixtureState(), null, 2));
  fs.writeFileSync(path.join(dir, "snapshot.json"), JSON.stringify(fixtureSnapshot(), null, 2));
  const server = createApp(dir);
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      t.after(() => server.close());
      resolve({ dir, base: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function post(base, route, body) {
  return fetch(base + route, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("GET /api/state returns priorities and snapshot", async (t) => {
  const { base } = await boot(t);
  const res = await fetch(`${base}/api/state`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.priorities.priorities.length, 2);
  assert.deepEqual(body.snapshot.jira.issues, {});
});

test("POST /api/priorities/:id patches and persists to disk", async (t) => {
  const { base, dir } = await boot(t);
  const res = await post(base, "/api/priorities/alpha", { status: "Done", nextAction: "ship" });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.state.priorities[0].status, "Done");
  const onDisk = JSON.parse(fs.readFileSync(path.join(dir, "priorities.json"), "utf8"));
  assert.equal(onDisk.priorities[0].nextAction, "ship");
});

test("POST /api/priorities adds a card; /api/order reorders", async (t) => {
  const { base, dir } = await boot(t);
  const addRes = await post(base, "/api/priorities", { title: "Gamma", priority: "P2 Normal" });
  assert.equal(addRes.status, 200);
  const orderRes = await post(base, "/api/order", ["gamma", "beta", "alpha"]);
  assert.equal(orderRes.status, 200);
  const onDisk = JSON.parse(fs.readFileSync(path.join(dir, "priorities.json"), "utf8"));
  assert.deepEqual(onDisk.order, ["gamma", "beta", "alpha"]);
});

test("POST /api/misc and /api/misc/:id manage small tasks with doneAt stamping", async (t) => {
  const { base } = await boot(t);
  const addRes = await post(base, "/api/misc", { title: "Ping Dana" });
  assert.equal(addRes.status, 200);
  const doneRes = await post(base, "/api/misc/task-1", { done: true });
  const body = await doneRes.json();
  assert.equal(body.state.misc[0].done, true);
  assert.ok(body.state.misc[0].doneAt);
});

test("POST /api/snapshot replaces the snapshot wholesale", async (t) => {
  const { base, dir } = await boot(t);
  const snapshot = fixtureSnapshot();
  snapshot.generatedAt = "2026-06-10T12:00:00.000Z";
  snapshot.jira.issues["SKY-1"] = { status: "In Review", assignee: "Dana", summary: "x", updated: "2026-06-10" };
  const res = await post(base, "/api/snapshot", snapshot);
  assert.equal(res.status, 200);
  const onDisk = JSON.parse(fs.readFileSync(path.join(dir, "snapshot.json"), "utf8"));
  assert.equal(onDisk.jira.issues["SKY-1"].status, "In Review");
});

test("validation errors return 400, unknown ids 404, unknown API routes 404", async (t) => {
  const { base } = await boot(t);
  assert.equal((await post(base, "/api/priorities/alpha", { status: "Sideways" })).status, 400);
  assert.equal((await post(base, "/api/priorities/ghost", { status: "Done" })).status, 404);
  assert.equal((await post(base, "/api/nonsense", {})).status, 404);
  const badJson = await fetch(`${base}/api/order`, { method: "POST", body: "{not json" });
  assert.equal(badJson.status, 400);
});

test("serves static files and blocks path traversal", async (t) => {
  const { base } = await boot(t);
  const index = await fetch(`${base}/`);
  assert.equal(index.status, 200);
  assert.match(index.headers.get("content-type"), /text\/html/);
  const css = await fetch(`${base}/styles.css`);
  assert.equal(css.status, 200);
  const traversal = await fetch(`${base}/..%2f..%2fetc%2fhosts`);
  assert.equal(traversal.status, 404);
});

test("malformed Host header does not crash the server", async (t) => {
  const { base } = await boot(t);
  const net = require("net");
  const url = new URL(base);
  // Send a raw HTTP request with a garbage Host header the URL constructor would reject.
  await new Promise((resolve, reject) => {
    const sock = net.createConnection({ host: "127.0.0.1", port: Number(url.port) }, () => {
      sock.write("GET /api/state HTTP/1.1\r\nHost: foo_bar:99999\r\nConnection: close\r\n\r\n");
    });
    sock.on("data", () => {});
    sock.on("end", resolve);
    sock.on("error", reject);
    sock.setTimeout(3000, () => { sock.destroy(); reject(new Error("timeout")); });
  });
  // Server must still be alive and serve normal requests.
  const res = await fetch(`${base}/api/state`);
  assert.equal(res.status, 200);
});

test("oversized body returns 413 not a connection reset", async (t) => {
  const { base } = await boot(t);
  const bigBody = JSON.stringify({ data: "x".repeat(1024 * 1024 + 1) });
  const res = await fetch(`${base}/api/priorities`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: bigBody,
  });
  assert.equal(res.status, 413);
});

test("bad percent-encoding: GET /%zz → 404, POST /api/priorities/%e0 → 400", async (t) => {
  const { base } = await boot(t);
  const net = require("net");
  const url = new URL(base);
  const port = Number(url.port);

  async function rawGet(path) {
    return new Promise((resolve, reject) => {
      let response = "";
      const sock = net.createConnection({ host: "127.0.0.1", port }, () => {
        sock.write(`GET ${path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n`);
      });
      sock.on("data", (d) => { response += d.toString(); });
      sock.on("end", () => {
        const statusLine = response.split("\r\n")[0];
        const code = parseInt(statusLine.split(" ")[1], 10);
        resolve(code);
      });
      sock.on("error", reject);
      sock.setTimeout(3000, () => { sock.destroy(); reject(new Error("timeout")); });
    });
  }

  async function rawPost(path) {
    return new Promise((resolve, reject) => {
      let response = "";
      const body = "{}";
      const sock = net.createConnection({ host: "127.0.0.1", port }, () => {
        sock.write(
          `POST ${path} HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: ${body.length}\r\nConnection: close\r\n\r\n${body}`
        );
      });
      sock.on("data", (d) => { response += d.toString(); });
      sock.on("end", () => {
        const statusLine = response.split("\r\n")[0];
        const code = parseInt(statusLine.split(" ")[1], 10);
        resolve(code);
      });
      sock.on("error", reject);
      sock.setTimeout(3000, () => { sock.destroy(); reject(new Error("timeout")); });
    });
  }

  assert.equal(await rawGet("/%zz"), 404);
  assert.equal(await rawPost("/api/priorities/%e0"), 400);
});
