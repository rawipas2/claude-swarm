import { atom, read, update } from 'claude-code'
import type { AgentInfo, Register } from 'claude-code'

import type { Row } from '../types'

const PANE = 'swarm'
const BAR = 24
// Change the tag when a row's fields change: it declines what an older version stored.
const rows = atom({ plugin: 'swarm', key: 'rows' } as const, [], { shape: 'rows-1' })

// Tokens that were new work: input, output and cache writes, not cache reads.
export const tokensOf = (a: AgentInfo) =>
  a.usage
    ? a.usage.reduce(
        (n, u) => n + u.input_tokens + u.output_tokens + u.cache_creation_input_tokens,
        0,
      )
    : a.tokenCount

export const fmt = (n: number) =>
  n < 1000 ? `${n}` : n < 1e6 ? `${+(n / 1e3).toFixed(1)}k` : `${+(n / 1e6).toFixed(1)}M`

export const toRow = (a: AgentInfo): Row => ({
  id: a.id,
  name: a.description.replace(/^verify:\s*/i, '') || a.name || a.type,
  isVerifier: /^verify:/i.test(a.description),
  model: (a.model ?? '?').replace(/^claude-/, ''),
  status:
    a.status === 'completed' ? 'done' : a.status === 'failed' || a.status === 'killed' ? 'failed' : 'running',
  tokens: tokensOf(a),
})

// The engine drops a finished agent soon after, so rows are kept here. A new
// agent arriving after every old row finished starts a new swarm.
export const merge = (old: Row[], now: Row[]): Row[] => {
  const known = new Set(old.map(r => r.id))
  const isNew = now.some(r => !known.has(r.id))
  const base = isNew && old.every(r => r.status !== 'running') ? [] : old
  const byId = new Map(base.map(r => [r.id, r]))
  for (const r of now) byId.set(r.id, r)
  return [...byId.values()]
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    let isOpen = false
    $.clock.every(1000, async () => {
      const now = (await $.agent.list()).map(toRow)
      if (now.length === 0) return
      await update($, rows, old => merge(old, now))
      if (!isOpen) {
        isOpen = true
        void $.ui.open({ id: PANE, title: 'Swarm' })
      }
    })
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, rows)
    const total = list.reduce((n, r) => n + r.tokens, 0)
    const max = Math.max(1, ...list.map(r => r.tokens))

    return (
      <Box flexDirection="column">
        <Text bold>
          {list.length} agents · {fmt(total)} tokens
        </Text>
        {list.map(r => (
          <Box flexDirection="column" marginTop={1}>
            <Text>
              {r.status === 'running' ? '●' : r.status === 'done' ? '✓' : '✗'} {r.name}{' '}
              <Text dimColor>
                {r.isVerifier ? 'verifier' : 'worker'} · {r.model} · {r.status}
              </Text>
            </Text>
            <Text color={r.status === 'failed' ? 'red' : r.isVerifier ? 'yellow' : 'green'}>
              {'█'.repeat(Math.max(r.tokens ? 1 : 0, Math.round((r.tokens / max) * BAR)))}{' '}
              <Text dimColor>{fmt(r.tokens)}</Text>
            </Text>
          </Box>
        ))}
      </Box>
    )
  })
}
