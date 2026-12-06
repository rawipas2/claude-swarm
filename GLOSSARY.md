# Glossary

**Swarm**:
Several agents working in parallel on one task, each in its own conversation, steered by a single coordinator.
_Avoid_: team, crew

**Coordinator**:
The main Claude session the user talks to. It splits the task, briefs workers, judges what comes back, and reports to the user. It never does the technical work itself.
_Avoid_: orchestrator, manager

**Worker**:
A subagent that owns one piece of the task and reports back to the coordinator. Named for its job (`parser`, `docs`), never numbered.
_Avoid_: agent-1, sub-bot

**Verifier**:
A worker whose only job is to check other workers' output; there is one per two to four workers.

**Dashboard**:
A live panel beside the chat in Claude desktop that shows the swarm's agent count, total tokens, and one row per worker or verifier (role, model, status, token bar). It only reads; it never steers the swarm. Codex has none.
_Avoid_: board, monitor

**Overhead**:
The tokens a worker spends before it does any work: its system prompt, tool definitions and context. It is paid once per worker, however small the piece, so fewer and lighter workers are the main way to spend less.
_Avoid_: startup cost

**Brief**:
Everything a worker is given: what it owns, what it must not touch, what it needs to know, and what "done" looks like. A worker has no other context.
_Avoid_: prompt, instructions
