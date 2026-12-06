import { expect, test } from 'claude-code/testing'

import { fmt, merge, toRow } from './register'

const a = (over = {}) =>
  ({ id: '1', description: 'parser', type: 'general-purpose', status: 'running', model: 'claude-sonnet-5-5', tokenCount: 5,
    usage: [{ input_tokens: 100, output_tokens: 50, cache_creation_input_tokens: 10, cache_read_input_tokens: 9999, model: 'm' }],
    ...over }) as never

test('tokens skip cache reads; verifier prefix sets role', () => {
  expect(toRow(a()).tokens).toBe(160)
  const v = toRow(a({ description: 'verify: parser', status: 'completed' }))
  expect(v).toMatchObject({ name: 'parser', isVerifier: true, status: 'done', model: 'sonnet-5-5' })
  expect(fmt(12345)).toBe('12.3k')
})

test('a new agent after all finished starts a new swarm', () => {
  const done = [{ ...toRow(a()), status: 'done' as const }]
  expect(merge(done, [toRow(a({ id: '2' }))]).map(r => r.id)).toEqual(['2'])
  expect(merge(done, []).map(r => r.id)).toEqual(['1'])
})
