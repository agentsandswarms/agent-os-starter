(function (global, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    global.PriorityOrder = factory();
  }
})(this, function () {
  function defaultOrder(priorities, priorityRank) {
    return [...priorities]
      .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
      .map((item) => item.id);
  }

  function applyMove(order, sourceId, targetId, place = "before") {
    if (sourceId === targetId) return order;
    if (!order.includes(sourceId) || !order.includes(targetId)) return order;
    const next = order.filter((id) => id !== sourceId);
    const at = next.indexOf(targetId) + (place === "after" ? 1 : 0);
    next.splice(at, 0, sourceId);
    return next;
  }

  function reconcileOrder(saved, defaultIds) {
    if (!Array.isArray(saved) || !saved.every((id) => typeof id === "string")) {
      return [...defaultIds];
    }
    const kept = [];
    for (const id of saved) {
      if (defaultIds.includes(id) && !kept.includes(id)) kept.push(id);
    }
    const added = defaultIds.filter((id) => !kept.includes(id));
    return [...kept, ...added];
  }

  function loadOrder(storage, key, defaultIds) {
    let saved;
    try {
      saved = JSON.parse(storage.getItem(key));
    } catch (e) {
      return [...defaultIds];
    }
    return reconcileOrder(saved, defaultIds);
  }

  function saveOrder(storage, key, order) {
    try {
      storage.setItem(key, JSON.stringify(order));
    } catch (e) {
      // Storage can be unavailable or full (private mode, file://); ordering then lives in memory only.
    }
  }

  function clearOrder(storage, key) {
    try {
      storage.removeItem(key);
    } catch (e) {
      // Same degradation as saveOrder.
    }
  }

  return { defaultOrder, applyMove, reconcileOrder, loadOrder, saveOrder, clearOrder };
});
