# claude-swarm

`/swarm` for Claude Code: your session becomes a **coordinator** that splits a task into pieces, launches one background **worker** (subagent) per piece, adds **verifiers** to check their output, and reports back to you.

Inspired by the swarm skill in Google's Antigravity CLI (`agy`), rewritten for Claude Code's native tools (`Agent`, `SendMessage`, `ListAgents`, the task list). Unofficial; not affiliated with Google or Anthropic.

## Install

### Claude Code

**As a plugin** (skill and dashboard)

```
/plugin marketplace add rawipas2/claude-swarm
/plugin install swarm@claude-swarm
```

**Or by hand** (skill only)

```bash
mkdir -p ~/.claude/skills/swarm
curl -fsSL https://raw.githubusercontent.com/rawipas2/claude-swarm/main/skills/swarm/SKILL.md \
  -o ~/.claude/skills/swarm/SKILL.md
```

Start a new session afterwards. A plugin install is invoked as `/swarm:swarm`; a manual install as `/swarm`.

### Codex

Skill only; the dashboard is Claude desktop only.

**As a plugin**

```bash
codex plugin marketplace add rawipas2/claude-swarm
```

Then install `swarm` from the plugin list in Codex.

**Or by hand**

```bash
mkdir -p ~/.agents/skills/swarm
curl -fsSL https://raw.githubusercontent.com/rawipas2/claude-swarm/main/skills/swarm/SKILL.md \
  -o ~/.agents/skills/swarm/SKILL.md
```

Start a new Codex session afterwards. Neither Codex route has been tested in a live Codex install.

## Use

```
/swarm refactor the parser, add tests, and update the docs
```

Only you can start it (`disable-model-invocation: true`); Claude never launches a swarm on its own, because it is quota heavy.

## How it works

- The coordinator does no technical work. It splits the task, briefs workers, judges reports, and updates the task list.
- One owner per file or target, so workers do not collide. Git worktrees only on request.
- Independent workers launch together in the background; completions arrive as notifications.
- One verifier per two to four workers. Each brief contains everything the worker needs, since it starts with no context.
- Workers cannot spawn subagents, and there is no shared board: all hand-offs go through the coordinator.

## Dashboard (Claude desktop)

A pane opens beside the chat when the first subagent starts. It shows the agent count, total tokens, and one row per worker or verifier: role, model, status and a token bar scaled to the heaviest agent. Tokens are input + output + cache writes (cache reads excluded). It lists every subagent of the session, tells verifiers by a `verify:` description prefix, and keeps the last swarm on screen until a new one starts. Codex has no dashboard.

## Codex notes

The same `skills/swarm/SKILL.md` runs in Codex (`.codex-plugin/plugin.json`); it names Codex's `spawn_agent`, `send_input`, `wait_agent` and `close_agent`. Untested in a live Codex session.

## Differences from the agy swarm

| agy | here |
|---|---|
| Shared message board, workers talk to each other | Coordinator is the hub |
| `swarm`, `post_message`, `read_board`, `swarm_wait` tools | `Agent`, `SendMessage`, `ListAgents` |
| narrator, monitor, pane workers | task list and completion notifications |

## Terminology

See [GLOSSARY.md](GLOSSARY.md).

## License

MIT
