import { Inline } from './index.tsx'

export const meta = {
  id: 'inline',
  title: 'Inline',
  group: 'Layout',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Single-row aligned CSS Grid helper.',
  tokens: ['--space-1', '--space-2', '--space-3', '--space-4'],
  a11y: ['Supports logical flow in LTR and RTL'],
  keyboard: []
}

export const stories = [
  {
    id: 'between',
    title: 'Space Between',
    render: () => (
      <Inline justify='between' gap={3}>
        <span>Left label</span>
        <span>Right action</span>
      </Inline>
    )
  }
]
