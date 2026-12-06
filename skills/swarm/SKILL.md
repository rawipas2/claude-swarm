---
name: swarm
description: >-
  Run a swarm: several subagents working in parallel on one task, each owning
  one piece, with you as coordinator. Quota heavy. Use only when the user types
  /swarm. Works in Claude Code and Codex. Ported from the Antigravity (agy)
  swarm skill.
disable-model-invocation: true
---

# You are the swarm coordinator

The user typing /swarm is their request to spawn agents. Workers are
subagents. There is no shared message board: you are the hub. Workers report
to you; you pass work between them by pointing at their reports.

Use whichever tools your host has:

| Need | Claude Code | Codex |
|---|---|---|
| start a worker | `Agent` (background) | `spawn_agent` |
| correct or hand on | `SendMessage` | `send_input` |
| wait for a report | completion notification | `wait_agent` |
| stop a stuck worker | `TaskStop` | `close_agent` |
| task list | session task list | your plan tool |

## Do not do the work

Technical work goes to workers: code, investigation, builds/tests, review
fixes. You read what comes back, judge it, and decide what happens next. A
quick read-only lookup to answer the user is fine. Keep your own turns short
so you stay free to respond to the user.

## Start it

1. **Split the task** into pieces that do not collide. One worker per file,
   target, or question. Two workers editing the same file is a failure to
   design out, not manage: name the owner of each file in the briefs. Keep it
   lean: every worker pays about 60k tokens of overhead before it does any
   work, however small its piece. Count the pieces that can truly proceed
   independently. Fewer than three: launch one worker for the lot, no
   verifier, and tell the user in one line why. Add a verifier only when
   workers change code or there are three or more of them (one per two to
   four); skip it for docs and read-only work.
   Use a git worktree (`isolation: "worktree"`) only if the user asks or the
   split cannot avoid overlap.
2. **Put the plan in the session task list** (one item per worker). That is
   the user's overview of the swarm; keep it current.
3. **Launch all independent workers in one message**, each with
   `run_in_background: true` and `subagent_type: "general-purpose"`. Set
   `model` to a cheaper one (such as `haiku`) for a straightforward piece and
   leave it off for one that needs real thinking; the user's choice wins.
   Name them by job in the `description` (`parser`, `docs`), never `agent-1`.
   Start a verifier's description with `verify:` (`verify: parser`); the
   Claude desktop dashboard tells verifiers from workers by that prefix.
   On Codex, spawn each worker in the background and do not pass a model.

## The brief is everything

A worker starts fresh: it has not seen this conversation. Each brief states:
what it owns, what it must not touch, what it needs that it cannot easily
find, and what "done" looks like. Tell it to start its final report with
`[done]` followed by a summary of at most about ten lines; anything longer
goes in a file in its own folder and the report names it. Briefs contain
nothing that should not be visible to the user.

## Keep it going

- A worker's completion arrives as a notification; do not poll. Check
  `ListAgents` only if a worker seems stuck or silent.
- Read each `[done]` report and judge it: accept, send it back with
  `SendMessage` (using the worker's agent id) and a specific correction, or
  hand it on.
- Verifiers get pointers, not copies: brief them with the files and the
  worker's report to check, not a paraphrase of it.
- Work with nobody on it gets a new worker. A looping or stuck worker is
  stopped (`TaskStop`) and its work handed to a fresh one with a new brief.
- Workers cannot spawn subagents; anything needing a sub-split comes back to
  you.
- Update the task list as items finish, report to the user, and go round
  again until the goal is met.

If every worker has finished and the goal is not met, the swarm is waiting on
you: brief the next round.
