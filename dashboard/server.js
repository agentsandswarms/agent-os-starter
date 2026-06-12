const fs = require("fs");
const http = require("http");
const path = require("path");
const Store = require("./store.js");

const ROOT = __dirname;
const PORT = 7140;
const HOST = "127.0.0.1";
const BODY_LIMIT = 1024 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeJsonAtomic(file, value) {
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + "\n");
  fs.renameSync(tmp, file);
}

function sendJson(res, code, value) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(value));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > BODY_LIMIT) {
        reject(Object.assign(new Error("body too large"), { code: "TOO_LARGE" }));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "null"));
      } catch (e) {
        reject(Object.assign(new Error("invalid JSON body"), { code: "VALIDATION" }));
      }
    });
    req.on("error", reject);
  });
}

function serveStatic(res, urlPath) {
  let relative;
  try {
    relative = decodeURIComponent(urlPath === "/" ? "/index.html" : urlPath);
  } catch (e) {
    sendJson(res, 404, { error: "not found" });
    return;
  }
  const resolved = path.normalize(path.join(ROOT, relative));
  if (!resolved.startsWith(ROOT + path.sep)) {
    sendJson(res, 404, { error: "not found" });
    return;
  }
  fs.readFile(resolved, (err, content) => {
    if (err) {
      sendJson(res, 404, { error: "not found" });
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(resolved)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(content);
  });
}

function createApp(dataDir = path.join(ROOT, "data")) {
  const prioritiesFile = path.join(dataDir, "priorities.json");
  const snapshotFile = path.join(dataDir, "snapshot.json");

  return http.createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, "http://localhost");
      if (req.method === "GET" && pathname === "/api/state") {
        sendJson(res, 200, { priorities: readJson(prioritiesFile), snapshot: readJson(snapshotFile) });
        return;
      }
      if (req.method === "POST" && pathname.startsWith("/api/")) {
        const body = await readBody(req);
        if (pathname === "/api/snapshot") {
          writeJsonAtomic(snapshotFile, Store.validateSnapshot(body));
          sendJson(res, 200, { ok: true });
          return;
        }
        const state = readJson(prioritiesFile);
        const priorityMatch = pathname.match(/^\/api\/priorities\/([^/]+)$/);
        const miscMatch = pathname.match(/^\/api\/misc\/([^/]+)$/);
        let next;
        if (pathname === "/api/priorities") next = Store.addPriority(state, body);
        else if (priorityMatch) next = Store.patchPriority(state, decodeURIComponent(priorityMatch[1]), body);
        else if (pathname === "/api/order") next = Store.setOrder(state, body);
        else if (pathname === "/api/misc") next = Store.addMisc(state, body);
        else if (miscMatch) next = Store.patchMisc(state, decodeURIComponent(miscMatch[1]), body, new Date().toISOString());
        else {
          sendJson(res, 404, { error: "not found" });
          return;
        }
        writeJsonAtomic(prioritiesFile, next);
        sendJson(res, 200, { ok: true, state: next });
        return;
      }
      if (req.method === "GET") {
        serveStatic(res, pathname);
        return;
      }
      sendJson(res, 405, { error: "method not allowed" });
    } catch (err) {
      if (err.code === "VALIDATION") sendJson(res, 400, { error: err.message });
      else if (err.code === "NOT_FOUND") sendJson(res, 404, { error: err.message });
      else if (err.code === "TOO_LARGE") sendJson(res, 413, { error: err.message });
      else if (err instanceof URIError) sendJson(res, 400, { error: "malformed percent-encoding" });
      else {
        console.error(err);
        sendJson(res, 500, { error: "internal error" });
      }
    }
  });
}

if (require.main === module) {
  createApp().listen(PORT, HOST, () => {
    console.log(`Agent dashboard on http://${HOST}:${PORT}`);
  });
}

module.exports = { createApp };
