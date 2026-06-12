const ORDER_STORAGE_KEY = "agent-dashboard.pm-order";

let model = null; // { priorities, snapshot } from GET /api/state
let view = null; // built by DashboardMerge.buildViewModel

const els = {
  tabs: document.querySelectorAll(".tab"),
  views: document.querySelectorAll(".view"),
  calendarStrip: document.querySelector("#calendar-strip"),
  attentionList: document.querySelector("#attention-list"),
  attentionCount: document.querySelector("#attention-count"),
  homeSummary: document.querySelector("#home-summary"),
  inboundSummary: document.querySelector("#inbound-summary"),
  priorityList: document.querySelector("#priority-list"),
  priorityCount: document.querySelector("#priority-count"),
  pmFreshness: document.querySelector("#pm-freshness"),
  archivedList: document.querySelector("#archived-list"),
  archivedCount: document.querySelector("#archived-count"),
  miscList: document.querySelector("#misc-list"),
  miscCount: document.querySelector("#misc-count"),
  miscDoneList: document.querySelector("#misc-done-list"),
  miscDoneCount: document.querySelector("#misc-done-count"),
  addPriorityForm: document.querySelector("#add-priority-form"),
  addMiscForm: document.querySelector("#add-misc-form"),
  banner: document.querySelector("#server-banner"),
  toast: document.querySelector("#toast"),
};

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

async function api(path, body) {
  const res = await fetch(
    path,
    body === undefined
      ? undefined
      : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
  );
  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json()).error || "";
    } catch (e) {
      // non-JSON error body
    }
    throw new Error(detail || `HTTP ${res.status}`);
  }
  return res.json();
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.remove("show"), 4000);
}

function applyLocal(change) {
  try {
    model.priorities = change(model.priorities);
  } catch (err) {
    showToast(err.message);
  }
}

let persistSeq = 0;

async function persist(path, body, failMessage) {
  const seq = ++persistSeq;
  try {
    const res = await api(path, body);
    if (res.state && seq === persistSeq && JSON.stringify(res.state) !== JSON.stringify(model.priorities)) {
      model.priorities = res.state;
      rerender();
    }
  } catch (err) {
    showToast(`${failMessage}: ${err.message}. Change kept on screen — not saved yet.`);
  }
}

function initTabs() {
  document.querySelectorAll("[data-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveTab(tab.dataset.tab);
      window.location.hash = tab.dataset.tab;
    });
  });
}

function setActiveTab(target) {
  const nextTab = document.querySelector(`.tab[data-tab="${target}"]`) || els.tabs[0];
  els.tabs.forEach((item) => item.classList.toggle("active", item === nextTab));
  els.views.forEach((view) => {
    view.classList.toggle("active", view.id === nextTab.dataset.tab);
  });
}

function renderCalendar() {
  els.calendarStrip.innerHTML = (model.snapshot.calendarDays || [])
    .map(
      (day) => `
        <article class="calendar-day">
          <p class="date-label">${esc(day.label)}</p>
          <p class="day-title">${esc(day.date)}</p>
          <div class="day-events">
            ${day.events
              .map(
                (event) => `
                  <div class="event-row">
                    <span class="event-time">${esc(event.time)}</span>
                    <span>${esc(event.title)}${event.prep ? " · prep" : ""}</span>
                  </div>
                `,
              )
              .join("")}
          </div>
        </article>
      `,
    )
    .join("");
}

function renderAttention() {
  const attentionItems = model.snapshot.attentionItems || [];
  els.homeSummary.textContent =
    "Sorted by attention need: prep, follow-ups, inbound, and task-manager decisions.";
  els.attentionCount.textContent = `${attentionItems.length} items`;
  els.attentionList.innerHTML = attentionItems
    .map(
      (item) => `
        <article class="attention-card">
          <div class="card-topline">
            <div>
              <p class="card-title">${esc(item.title)}</p>
              <p class="card-meta">${esc(item.due)}</p>
            </div>
            <div class="priority-meta">
              <span class="tag ${priorityClass(item.priority)}">${esc(item.priority)}</span>
              <span class="source-pill">${esc(item.source)}</span>
            </div>
          </div>
          <p class="card-body">${esc(item.summary)}</p>
          <p class="next-action"><strong>Next:</strong> ${esc(item.nextAction)}</p>
        </article>
      `,
    )
    .join("");
}

function renderFreshBadge(fresh) {
  if (!fresh) return "";
  if (!fresh.generatedAt) return `<span class="freshness stale">never refreshed</span>`;
  const label = new Date(fresh.generatedAt).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return `<span class="freshness${fresh.stale ? " stale" : ""}">${label}</span>`;
}

function renderInbound() {
  const inbound = model.snapshot.inbound || {};
  const rows = [
    { key: "slack", label: "Slack" },
    { key: "gmail", label: "Email" },
    { key: "calendar", label: "Calendar" },
  ];
  els.inboundSummary.innerHTML = rows
    .map(({ key, label }) => {
      const feed = inbound[key] || {};
      return `
        <article class="metric">
          <div class="metric-value">${feed.count ?? "—"}</div>
          <div>
            <p class="metric-label">${label} ${renderFreshBadge(view.freshness[key])}</p>
            <p class="metric-detail">${esc(feed.detail || "")}</p>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderPriorities() {
  els.priorityCount.textContent = `${view.active.length} priorities`;
  els.pmFreshness.innerHTML = `Jira ${renderFreshBadge(view.freshness.jira)}`;
  els.priorityList.innerHTML = view.active.map(renderPriorityCard).join("");
  wirePriorityDrag();
}

function renderPriorityCard(item) {
  return `
    <article class="priority-card" draggable="true" data-id="${item.id}">
      <div class="priority-title-row">
        <div class="priority-main">
          <p class="priority-title">${esc(item.title)}</p>
          <div class="priority-meta">
            <span class="tag ${priorityClass(item.priority)}">${esc(item.priority)}</span>
            ${renderStatusSelect(item)}
            <span class="source-pill">Due ${esc(item.deadline)}</span>
          </div>
        </div>
        <div class="card-actions">
          <button class="archive-btn" type="button" data-id="${item.id}" title="Archive this card">Archive</button>
          <button class="drag-handle" type="button" aria-label="Drag ${esc(item.title)}">=</button>
        </div>
      </div>

      <div class="priority-details">
        <div class="detail-block">
          <p class="detail-label">Why it matters</p>
          <p class="card-body">${esc(item.why)}</p>
        </div>
        <div class="detail-block">
          <p class="detail-label">Next action</p>
          <input class="next-action-input" data-id="${item.id}" value="${esc(item.nextAction)}">
        </div>
      </div>

      <details class="notes-panel" ${item.notes ? "open" : ""}>
        <summary>Notes${item.notes ? " ●" : ""}</summary>
        <textarea class="notes-input" data-id="${item.id}" rows="3" placeholder="Scratch context — your assistant reads this on refresh">${esc(item.notes)}</textarea>
      </details>

      <p class="stakeholders"><strong>Stakeholders:</strong> ${esc(item.stakeholders.join(", "))}</p>
      <div class="links-row">
        ${item.detail ? `<a class="detail-link" href="${esc(item.detail.url)}">${esc(item.detail.label)} →</a>` : ""}
        ${renderJiraLinks(item.jira)}
        ${renderLinks("Resources", item.resources, "label")}
      </div>
    </article>
  `;
}

function renderStatusSelect(item) {
  return `<select class="status-select" data-id="${item.id}">
    ${PriorityStore.STATUSES.map((s) => `<option value="${s}" ${s === item.status ? "selected" : ""}>${s}</option>`).join("")}
  </select>`;
}

function renderJiraLinks(links) {
  if (!links.length) return "<span>Jira: none yet</span>";
  return `<span>Jira: ${links
    .map(
      (link) =>
        `<a href="${esc(link.url)}">${esc(link.key)}</a>${link.live ? `<span class="jira-live">${esc(link.live.status)}</span>` : ""}`,
    )
    .join(", ")}</span>`;
}

function renderArchived() {
  els.archivedCount.textContent = `${view.archived.length}`;
  els.archivedList.innerHTML = view.archived
    .map(
      (item) => `
        <article class="archived-row" data-id="${item.id}">
          <p class="card-title">${esc(item.title)}</p>
          <span class="status">${item.status}</span>
          <button class="restore-btn" type="button" data-id="${item.id}">Restore</button>
        </article>
      `,
    )
    .join("");
}

function renderMiscRow(item) {
  return `
    <article class="misc-row">
      <div class="card-topline">
        <label class="misc-check-label">
          <input type="checkbox" class="misc-check" data-id="${item.id}" ${item.done ? "checked" : ""}>
          <p class="card-title">${esc(item.title)}</p>
        </label>
        <div class="priority-meta">
          <span class="status">${item.status}</span>
          <span class="source-pill">${esc(item.source)}</span>
        </div>
      </div>
      <p class="next-action"><strong>Next:</strong> ${esc(item.next)}</p>
      <div class="links-row">
        ${
          item.links.length
            ? `<span>Links: ${item.links.map((link) => `<a href="${esc(link.url)}">${esc(link.label)}</a>`).join(", ")}</span>`
            : "<span>Links: none yet</span>"
        }
      </div>
    </article>
  `;
}

function renderMisc() {
  els.miscCount.textContent = `${view.miscOpen.length} items`;
  els.miscList.innerHTML = view.miscOpen.map(renderMiscRow).join("");
  els.miscDoneCount.textContent = `${view.miscDone.length}`;
  els.miscDoneList.innerHTML = view.miscDone.map(renderMiscRow).join("");
}

function renderLinks(label, links, textKey) {
  if (!links.length) return `<span>${label}: none yet</span>`;
  return `<span>${label}: ${links
    .map((link) => `<a href="${esc(link.url)}">${esc(link[textKey])}</a>`)
    .join(", ")}</span>`;
}

function priorityClass(priority) {
  return priority.slice(0, 2).toLowerCase();
}

function wireListEvents() {
  els.priorityList.addEventListener("change", (event) => {
    const id = event.target.dataset.id;
    if (event.target.classList.contains("status-select")) {
      const status = event.target.value;
      applyLocal((s) => PriorityStore.patchPriority(s, id, { status }));
      rerender();
      persist(`/api/priorities/${id}`, { status }, "Couldn't save status");
    } else if (event.target.classList.contains("next-action-input")) {
      const nextAction = event.target.value;
      applyLocal((s) => PriorityStore.patchPriority(s, id, { nextAction }));
      rerender();
      persist(`/api/priorities/${id}`, { nextAction }, "Couldn't save next action");
    } else if (event.target.classList.contains("notes-input")) {
      const notes = event.target.value;
      applyLocal((s) => PriorityStore.patchPriority(s, id, { notes }));
      rerender();
      persist(`/api/priorities/${id}`, { notes }, "Couldn't save notes");
    }
  });

  els.priorityList.addEventListener("click", (event) => {
    const btn = event.target.closest(".archive-btn");
    if (!btn) return;
    applyLocal((s) => PriorityStore.patchPriority(s, btn.dataset.id, { archived: true }));
    rerender();
    persist(`/api/priorities/${btn.dataset.id}`, { archived: true }, "Couldn't archive");
  });

  els.archivedList.addEventListener("click", (event) => {
    const btn = event.target.closest(".restore-btn");
    if (!btn) return;
    applyLocal((s) => PriorityStore.patchPriority(s, btn.dataset.id, { archived: false }));
    rerender();
    persist(`/api/priorities/${btn.dataset.id}`, { archived: false }, "Couldn't restore");
  });

  const onMiscToggle = (event) => {
    if (!event.target.classList.contains("misc-check")) return;
    const id = event.target.dataset.id;
    const done = event.target.checked;
    applyLocal((s) => PriorityStore.patchMisc(s, id, { done }, new Date().toISOString()));
    rerender();
    persist(`/api/misc/${id}`, { done }, "Couldn't update task");
  };
  els.miscList.addEventListener("change", onMiscToggle);
  els.miscDoneList.addEventListener("change", onMiscToggle);
}

function wireForms() {
  els.addPriorityForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = els.addPriorityForm.title.value.trim();
    const priority = els.addPriorityForm.priority.value;
    if (!title) return;
    applyLocal((s) => PriorityStore.addPriority(s, { title, priority }));
    els.addPriorityForm.reset();
    rerender();
    persist("/api/priorities", { title, priority }, "Couldn't add priority");
  });

  els.addMiscForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = els.addMiscForm.title.value.trim();
    if (!title) return;
    applyLocal((s) => PriorityStore.addMisc(s, { title }));
    els.addMiscForm.reset();
    rerender();
    persist("/api/misc", { title }, "Couldn't add task");
  });
}

function wirePriorityDrag() {
  let draggingId = null;
  const cards = document.querySelectorAll(".priority-card");

  cards.forEach((card) => {
    card.addEventListener("dragstart", (event) => {
      if (event.target.closest("select, input, textarea, a, button:not(.drag-handle)")) {
        event.preventDefault();
        return;
      }
      draggingId = card.dataset.id;
      event.dataTransfer.effectAllowed = "move";
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", () => {
      draggingId = null;
      cards.forEach((item) => item.classList.remove("dragging", "drag-over-top", "drag-over-bottom"));
    });

    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (card.dataset.id === draggingId) return;
      const rect = card.getBoundingClientRect();
      const after = event.clientY > rect.top + rect.height / 2;
      card.classList.toggle("drag-over-top", !after);
      card.classList.toggle("drag-over-bottom", after);
    });

    card.addEventListener("dragleave", () => {
      card.classList.remove("drag-over-top", "drag-over-bottom");
    });

    card.addEventListener("drop", (event) => {
      event.preventDefault();
      const after = card.classList.contains("drag-over-bottom");
      card.classList.remove("drag-over-top", "drag-over-bottom");
      const targetId = card.dataset.id;
      if (!draggingId || draggingId === targetId) return;
      movePriority(draggingId, targetId, after ? "after" : "before");
    });
  });
}

function movePriority(sourceId, targetId, place) {
  const next = PriorityOrder.applyMove(view.order, sourceId, targetId, place);
  applyLocal((s) => PriorityStore.setOrder(s, next));
  rerender();
  persist("/api/order", next, "Couldn't save order");
}

async function importLegacyOrder() {
  let saved = null;
  try {
    saved = JSON.parse(window.localStorage.getItem(ORDER_STORAGE_KEY));
  } catch (err) {
    // corrupt key — discard below
  }
  if (!Array.isArray(saved) || !saved.length) {
    PriorityOrder.clearOrder(window.localStorage, ORDER_STORAGE_KEY);
    return;
  }
  const next = PriorityOrder.reconcileOrder(saved, model.priorities.priorities.map((p) => p.id));
  if (JSON.stringify(next) !== JSON.stringify(model.priorities.order)) {
    applyLocal((s) => PriorityStore.setOrder(s, next));
    await persist("/api/order", next, "Couldn't import saved order");
  }
  PriorityOrder.clearOrder(window.localStorage, ORDER_STORAGE_KEY);
}

function rerender() {
  view = DashboardMerge.buildViewModel(model.priorities, model.snapshot, Date.now());
  renderCalendar();
  renderAttention();
  renderInbound();
  renderPriorities();
  renderArchived();
  renderMisc();
}

async function init() {
  initTabs();
  setActiveTab(window.location.hash.replace("#", "") || "home");
  try {
    model = await api("/api/state");
  } catch (err) {
    els.banner.hidden = false;
    return;
  }
  await importLegacyOrder();
  wireListEvents();
  wireForms();
  rerender();
}

init();
