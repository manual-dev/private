import { Split } from './index.tsx'

export const meta = {
  id: 'split',
  title: 'Split',
  group: 'Layout',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Two-column asymmetric CSS Grid collapsing cleanly on narrow viewports.',
  tokens: ['--space-3', '--space-4', '--space-5', '--space-6', '--space-7'],
  a11y: ['Stacks linearly at <=780px for WCAG reflow compliance'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: '60 / 40 Split',
    render: () => (
      <Split ratio='60/40' gap={4}>
        <div style='padding:14px;background:var(--surface);border-radius:10px'>Primary pane</div>
        <div style='padding:14px;background:var(--layer-1);border-radius:10px'>Secondary pane</div>
      </Split>
    )
  }
]
