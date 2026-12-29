import { Stack } from './index.tsx'

export const meta = {
  id: 'stack',
  title: 'Stack',
  group: 'Layout',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Vertical CSS Grid rhythm using Sense spacing tokens.',
  tokens: ['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-7', '--space-8'],
  a11y: ['Maintains logical DOM reading order'],
  keyboard: []
}

export const stories = [
  {
    id: 'gaps',
    title: 'Spacing Scale',
    render: () => (
      <Stack gap={3}>
        <div style='padding:8px 12px;background:var(--surface);border-radius:8px'>Item 1</div>
        <div style='padding:8px 12px;background:var(--surface);border-radius:8px'>Item 2</div>
        <div style='padding:8px 12px;background:var(--surface);border-radius:8px'>Item 3</div>
      </Stack>
    )
  }
]
