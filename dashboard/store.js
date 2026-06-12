(function (global, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    global.PriorityStore = factory();
  }
})(this, function () {
  const STATUSES = ["Not started", "In progress", "Blocked", "Waiting", "Ready for review", "Done"];
  const PRIORITY_LEVELS = ["P0 Critical", "P1 High", "P2 Normal", "P3 Watch"];

  const PRIORITY_FIELDS = {
    title: "text",
    why: "string",
    status: "status",
    nextAction: "string",
    notes: "string",
    deadline: "string",
    priority: "level",
    archived: "boolean",
    stakeholders: "stringArray",
    jira: "linkArray",
    resources: "linkArray",
    detail: "detail",
  };
  const MISC_FIELDS = {
    title: "text",
    status: "status",
    next: "string",
    source: "string",
    done: "boolean",
    links: "linkArray",
  };

  function fail(code, message) {
    const err = new Error(message);
    err.code = code;
    throw err;
  }

  const KINDS = {
    string: (v) => typeof v === "string",
    text: (v) => typeof v === "string" && v.trim().length > 0,
    boolean: (v) => typeof v === "boolean",
    status: (v) => STATUSES.includes(v),
    level: (v) => PRIORITY_LEVELS.includes(v),
    stringArray: (v) => Array.isArray(v) && v.every((s) => typeof s === "string"),
    linkArray: (v) => Array.isArray(v) && v.every((l) => l && typeof l === "object" && !Array.isArray(l) && typeof l.url === "string" && (typeof l.key === "string" || typeof l.label === "string")),
    detail: (v) => v === null || (v && typeof v === "object" && !Array.isArray(v) && typeof v.label === "string" && typeof v.url === "string"),
  };

  function checkPatch(patch, fields) {
    if (!patch || typeof patch !== "object" || Array.isArray(patch)) fail("VALIDATION", "patch must be an object");
    const keys = Object.keys(patch);
    if (!keys.length) fail("VALIDATION", "patch is empty");
    for (const key of keys) {
      const kind = fields[key];
      const value = patch[key];
      if (!kind) fail("VALIDATION", `unknown field: ${key}`);
      const validator = KINDS[kind];
      if (!validator) fail("VALIDATION", `unknown kind for ${key}`);
      if (!validator(value)) {
        if (kind === "status") fail("VALIDATION", `${key} must be one of: ${STATUSES.join(", ")}`);
        else if (kind === "level") fail("VALIDATION", `${key} must be one of: ${PRIORITY_LEVELS.join(", ")}`);
        else if (kind === "text") fail("VALIDATION", `${key} must be a non-empty string`);
        else if (kind === "boolean") fail("VALIDATION", `${key} must be a boolean`);
        else if (kind === "stringArray") fail("VALIDATION", `${key} must be an array of strings`);
        else if (kind === "linkArray") fail("VALIDATION", `${key} must be an array of {key|label, url} links`);
        else if (kind === "detail") fail("VALIDATION", `${key} must be null or {label, url}`);
        else fail("VALIDATION", `${key} must be a string`);
      }
    }
  }

  function slugify(title) {
    return (
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 60)
        .replace(/^-+|-+$/g, "") || "item"
    );
  }

  function uniqueId(base, taken) {
    if (!taken.includes(base)) return base;
    let n = 2;
    while (taken.includes(`${base}-${n}`)) n += 1;
    return `${base}-${n}`;
  }

  function patchPriority(state, id, patch) {
    checkPatch(patch, PRIORITY_FIELDS);
    const index = state.priorities.findIndex((p) => p.id === id);
    if (index === -1) fail("NOT_FOUND", `no priority with id: ${id}`);
    const priorities = state.priorities.map((p, i) => (i === index ? { ...p, ...patch } : p));
    return { ...state, priorities };
  }

  function addPriority(state, input) {
    if (!input || typeof input.title !== "string" || !input.title.trim()) fail("VALIDATION", "title is required");
    if (!PRIORITY_LEVELS.includes(input.priority)) fail("VALIDATION", `priority must be one of: ${PRIORITY_LEVELS.join(", ")}`);
    const id = uniqueId(slugify(input.title), state.priorities.map((p) => p.id));
    const card = {
      id,
      title: input.title.trim(),
      priority: input.priority,
      status: "Not started",
      deadline: "TBD",
      why: "",
      nextAction: "",
      stakeholders: [],
      jira: [],
      resources: [],
      notes: "",
      archived: false,
    };
    return { ...state, priorities: [...state.priorities, card], order: [...state.order, id] };
  }

  function patchMisc(state, id, patch, nowIso) {
    checkPatch(patch, MISC_FIELDS);
    const index = state.misc.findIndex((m) => m.id === id);
    if (index === -1) fail("NOT_FOUND", `no misc item with id: ${id}`);
    const misc = state.misc.map((m, i) => {
      if (i !== index) return m;
      const next = { ...m, ...patch };
      if ("done" in patch) next.doneAt = patch.done ? nowIso : null;
      return next;
    });
    return { ...state, misc };
  }

  function addMisc(state, input) {
    if (!input || typeof input.title !== "string" || !input.title.trim()) fail("VALIDATION", "title is required");
    const id = uniqueId(slugify(input.title), state.misc.map((m) => m.id));
    const item = {
      id,
      title: input.title.trim(),
      status: "Not started",
      source: typeof input.source === "string" && input.source.trim() ? input.source.trim() : "Dashboard",
      next: typeof input.next === "string" ? input.next : "",
      links: [],
      done: false,
      doneAt: null,
    };
    return { ...state, misc: [...state.misc, item] };
  }

  function setOrder(state, order) {
    if (!Array.isArray(order) || !order.every((id) => typeof id === "string")) fail("VALIDATION", "order must be an array of id strings");
    const ids = state.priorities.map((p) => p.id);
    const seen = [];
    for (const id of order) {
      if (!ids.includes(id)) fail("VALIDATION", `unknown id in order: ${id}`);
      if (seen.includes(id)) fail("VALIDATION", `duplicate id in order: ${id}`);
      seen.push(id);
    }
    if (order.length !== state.priorities.length) fail("VALIDATION", "order must include every priority id");
    return { ...state, order: [...order] };
  }

  function validateSnapshot(snapshot) {
    if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) fail("VALIDATION", "snapshot must be an object");
    if (!snapshot.jira || typeof snapshot.jira !== "object" || !snapshot.jira.issues || typeof snapshot.jira.issues !== "object") {
      fail("VALIDATION", "snapshot.jira.issues is required");
    }
    if (!snapshot.inbound || typeof snapshot.inbound !== "object") fail("VALIDATION", "snapshot.inbound is required");
    return snapshot;
  }

  return { STATUSES, PRIORITY_LEVELS, patchPriority, addPriority, patchMisc, addMisc, setOrder, validateSnapshot };
});
