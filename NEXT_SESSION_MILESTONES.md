# Next Session Milestones

This file is a handoff note for future Codex sessions.
It documents the current project status, verified behaviors, open gaps, and the recommended development order.

## Project Goal

Build a TypeScript LangGraph learning demo that can evolve into a practical multi-agent tool for frontend teams.

Current business flow:

1. Load a monthly requirement scheduling document
2. Extract requirement facts and schedule insights
3. Generate an engineering-facing implementation spec
4. Review the draft quality
5. Retry automatically when quality is not good enough
6. Pause for human review at the critical node

## Current Implementation Status

Implemented:

- TypeScript CLI demo
- Main graph
- Extraction subgraph
- Parallel extraction inside subgraph
- Retry loop
- Human review interrupt
- `MemorySaver` checkpointing
- Stub LLM mode
- OpenAI-compatible real LLM adapter
- Mock documents for two project scenarios
- Usage guide

Files to read first:

1. `src/domain/state.ts`
2. `src/graph/extraction-subgraph.ts`
3. `src/graph/main-graph.ts`
4. `src/llm/client.ts`
5. `src/cli.ts`

## Verified Commands

These commands were verified locally in stub mode:

```powershell
cd C:\Users\林\Documents\Codex\2026-04-19-langgraph-demo-langgraph
$env:DEMO_PROVIDER="stub"
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
node src/cli.ts
```

```powershell
cd C:\Users\林\Documents\Codex\2026-04-19-langgraph-demo-langgraph
$env:DEMO_PROVIDER="stub"
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
node src/cli.ts --stream
```

```powershell
cd C:\Users\林\Documents\Codex\2026-04-19-langgraph-demo-langgraph
$env:DEMO_PROVIDER="stub"
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
node src/cli.ts --debug-breakpoints
```

```powershell
cd C:\Users\林\Documents\Codex\2026-04-19-langgraph-demo-langgraph
$env:DEMO_PROVIDER="stub"
$env:AUTO_HUMAN_REVIEW_ACTION="approve"
node src/cli.ts --stream --debug-breakpoints
```

Real LLM mode is wired, but not validated in this environment because no live key was provided during implementation.

## Known Decisions

- Language stack: TypeScript first
- Product form: CLI first, UI later
- Input source: mock documents first, real file parsing later
- Target output: engineering-facing implementation spec
- LLM access: OpenAI-compatible `chat/completions` endpoint

## Known Issues / Risks

1. Real LLM path still needs a live integration test with an actual API key.
2. Current LLM adapter is intentionally minimal and does not yet support:
   - retries with backoff
   - timeout control
   - model fallback
   - structured schema validation beyond `JSON.parse`
3. The project still uses mock document loading only.
4. There is no UI yet.
5. There is no persistence beyond in-memory checkpointing.
6. The current graph is still a strong single-flow orchestration demo, not a full explicit multi-agent system.

## Recommended Next Milestones

### M1. Real LLM Validation

Goal:
Confirm the real model path works end to end with a user-provided key.

Tasks:

- Run the CLI with real environment variables
- Confirm extraction JSON shape is stable
- Confirm draft generation quality is acceptable
- Confirm human review resume path still works in real mode
- Fix prompt or parsing issues if the model output is unstable

Done when:

- `node src/cli.ts --stream` runs successfully with real LLM
- No manual code changes are needed during the run

### M2. `.env` Loading

Goal:
Make local startup easier so users do not need to type PowerShell env vars every time.

Tasks:

- Add `.env` file support
- Keep `.env.example` as the template
- Document the startup flow in `USAGE.md`

Done when:

- Users can run the CLI after filling in a local `.env`

### M3. Real File Parsing Layer

Goal:
Replace mock-only loading with an extensible parser layer.

Tasks:

- Keep the current `document_loader` responsibility
- Add parser adapters for:
  - `.md`
  - `.txt`
  - `.docx`
  - `.xlsx`
- Add CLI options for file path input
- Preserve mock mode for learning and testing

Done when:

- The graph can run from an actual file path, not only mock IDs

### M4. Stronger Multi-Agent Framing

Goal:
Evolve the current graph into a clearer multi-agent orchestration example for sharing with frontend teammates.

Recommended role split:

- `document_analyst`
- `schedule_analyst`
- `frontend_architect`
- `spec_reviewer`
- `human_supervisor`

Tasks:

- Turn today’s nodes into explicit role-oriented agents
- Make prompts role-specific
- Keep the subgraph structure readable
- Show where agent-to-agent handoff happens

Done when:

- The demo is visibly “multi-agent”, not only “multi-step”

### M5. Lightweight Web UI

Goal:
Provide a frontend-friendly visual shell for demos and team sharing.

Suggested scope:

- Input selector for mock docs / real files
- Timeline of graph execution
- Per-node output viewer
- Human review action panel
- Final engineering spec preview

Done when:

- A teammate can understand the graph execution without reading CLI logs

### M6. Persistence Upgrade

Goal:
Support resumable work beyond a single process.

Tasks:

- Replace or extend `MemorySaver`
- Evaluate file-based or database-backed checkpoint storage
- Keep thread IDs visible to the operator

Done when:

- A run can be resumed after process restart

## Suggested Development Order

Best order for future sessions:

1. M1 Real LLM Validation
2. M2 `.env` Loading
3. M3 Real File Parsing Layer
4. M4 Stronger Multi-Agent Framing
5. M5 Lightweight Web UI
6. M6 Persistence Upgrade

## Good First Prompt For The Next Codex Session

Use something like this in the next session:

```text
Read NEXT_SESSION_MILESTONES.md first, then continue this LangGraph TypeScript project.
Start with milestone M1 or the next unfinished milestone, verify the current code still runs, and make the next incremental improvement without rewriting the existing structure.
```

## Notes For Future Editors

- Do not remove stub mode; it is useful for teaching and smoke testing.
- Keep the current graph easy to read; this project is a learning asset, not only a utility.
- Preserve the current CLI even after adding UI.
- Prefer incremental changes over a big rewrite.
