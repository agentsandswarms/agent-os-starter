(function (global, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./order.js"));
  } else {
    global.DashboardMerge = factory(global.PriorityOrder);
  }
})(this, function (PriorityOrder) {
  const priorityRank = {
    "P0 Critical": 0,
    "P1 High": 1,
    "P2 Normal": 2,
    "P3 Watch": 3,
  };
  const STALE_AFTER_MS = 24 * 60 * 60 * 1000;

  function freshness(generatedAt, nowMs) {
    if (!generatedAt) return { generatedAt: null, stale: true };
    const age = nowMs - Date.parse(generatedAt);
    return { generatedAt, stale: !(age >= 0) || age > STALE_AFTER_MS };
  }

  function buildViewModel(state, snapshot, nowMs) {
    const defaultIds = PriorityOrder.defaultOrder(state.priorities, priorityRank);
    const order = PriorityOrder.reconcileOrder(state.order, defaultIds);
    const byId = new Map(state.priorities.map((p) => [p.id, p]));
    const issues = (snapshot && snapshot.jira && snapshot.jira.issues) || {};
    const inbound = (snapshot && snapshot.inbound) || {};

    const ordered = order
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((card) => ({
        ...card,
        jira: (card.jira || []).map((link) => ({ ...link, live: issues[link.key] || null })),
      }));

    return {
      order,
      active: ordered.filter((c) => !c.archived),
      archived: ordered.filter((c) => c.archived),
      miscOpen: (state.misc || []).filter((m) => !m.done),
      miscDone: (state.misc || []).filter((m) => m.done),
      freshness: {
        jira: freshness(snapshot && snapshot.jira ? snapshot.jira.generatedAt : null, nowMs),
        slack: freshness(inbound.slack ? inbound.slack.generatedAt : null, nowMs),
        gmail: freshness(inbound.gmail ? inbound.gmail.generatedAt : null, nowMs),
        calendar: freshness(inbound.calendar ? inbound.calendar.generatedAt : null, nowMs),
      },
    };
  }

  return { buildViewModel, STALE_AFTER_MS };
});
