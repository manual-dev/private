import { Mono } from './index.tsx'

export const meta = {
  id: 'mono',
  title: 'Mono',
  group: 'Typography',
  status: 'stable',
  pattern: 'Text',
  summary:
    'Tabular monospace readout for counts, IDs, shortcuts, and timestamps.',
  tokens: ['--font-mono', '--ink', '--ink-2', '--ink-3'],
  a11y: ['Tabular numerals prevent jitter when live values update'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => <Mono>12,480 · 0x4F2A · 14:32:09</Mono>
  }
]
