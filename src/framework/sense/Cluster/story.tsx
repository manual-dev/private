import { Cluster } from './index.tsx'

export const meta = {
  id: 'cluster',
  title: 'Cluster',
  group: 'Layout',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Horizontal auto-flow CSS Grid for compact groups of chips, tags, or buttons.',
  tokens: ['--space-1', '--space-2', '--space-3', '--space-4'],
  a11y: ['Zero display: flex; uses native grid-auto-flow'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default Cluster',
    render: () => (
      <Cluster gap={2}>
        <span style='padding:4px 10px;border:1px solid var(--line);border-radius:999px'>Design</span>
        <span style='padding:4px 10px;border:1px solid var(--line);border-radius:999px'>Systems</span>
        <span style='padding:4px 10px;border:1px solid var(--line);border-radius:999px'>CSS</span>
      </Cluster>
    )
  }
]
