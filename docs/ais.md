# Connecting AISMemory

[AISMemory](https://aismemory.com) is a hosted memory surface for AI agents with built-in local↔hosted syncing. This kit designates it as the primary memory surface agents query, with the local markdown in `cortex/memory/` as the always-works source of truth.

**Optional.** The kit is fully functional with local markdown alone. Connect AIS when you want memory that follows you across devices and agent tools.

## The hierarchy

1. **Local markdown** (`cortex/memory/`) — source of truth. Compaction, decisions, learnings all live here in plain files you can read and edit.
2. **AISMemory** — the surface agents query when connected. Syncs with local; recovers from offline gaps.
3. **Offline** — agents fall back to reading the local files directly. Skills are written to degrade this way (see any skill's Inputs section: "AISMemory context if connected, local files otherwise").

## MCP config stub

Add to your agent tool's MCP configuration:

```json
{
  "mcpServers": {
    "aismemory": {
      "command": "npx",
      "args": ["-y", "@aismemory/mcp"],
      "env": { "AIS_API_KEY": "<your key from aismemory.com>" }
    }
  }
}
```

> Check [aismemory.com](https://aismemory.com) for current install instructions — the package name above may differ at release.

## After connecting

- Run a session and confirm the agent can read memory through AIS (`cortex/rituals/SESSION_START.md` includes a connectivity check).
- Add a row to `cortex/connections.md` (memory surfaces are typically T2 — read/write to your own data, no external actions).
- Keep treating the local files as canonical: if AIS and local ever disagree, local wins.
