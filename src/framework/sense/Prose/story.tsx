import { Prose } from './index.tsx'

export const meta = {
  id: 'prose',
  title: 'Prose',
  group: 'Typography',
  status: 'stable',
  pattern: 'Document',
  summary:
    'Long-form reading typography for articles, wiki entries, threads, and documentation.',
  tokens: [
    '--ink',
    '--ink-2',
    '--accent-ink',
    '--accent-ring',
    '--code-bg',
    '--code-ink'
  ],
  a11y: [
    'Constrained reading measure (68ch) and relaxed line height'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Article Sample',
    render: () => (
      <Prose>
        <h2>Open Canvas Principles</h2>
        <p>
          Keep pages calm and breathable. Reserve elevated surfaces
          for interactive cards, popovers, and dialogs rather than
          wrapping every list row in a box.
        </p>
        <blockquote>
          Good typography replaces most decorative borders.
        </blockquote>
      </Prose>
    )
  }
]
