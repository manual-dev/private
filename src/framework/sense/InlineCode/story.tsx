import { InlineCode } from './index.tsx'

export const meta = {
  id: 'inline-code',
  title: 'InlineCode',
  group: 'Typography',
  status: 'stable',
  pattern: 'Code',
  summary: 'Semantic inline code span styled with theme code surface tokens.',
  tokens: ['--font-mono', '--code-bg', '--code-ink', '--line-hair'],
  a11y: ['Uses semantic <code> element'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <p style='margin:0;color:var(--ink)'>
        Import primitives from <InlineCode>#sense</InlineCode> in any view.
      </p>
    )
  }
]
