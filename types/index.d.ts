export type Row = {
  id: string
  name: string
  isVerifier: boolean
  model: string
  status: 'running' | 'done' | 'failed'
  tokens: number
}

declare module 'claude-code' {
  interface PluginState {
    swarm: { rows: Shaped<Row[]> }
  }
}
