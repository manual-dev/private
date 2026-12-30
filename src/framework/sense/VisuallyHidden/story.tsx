import { VisuallyHidden } from './index.tsx'

export const meta = {
  id: 'visually-hidden',
  title: 'VisuallyHidden',
  group: 'Foundations',
  status: 'stable',
  pattern: 'Utility',
  summary:
    'Screen-reader-only text wrapper using modern clip-path hiding.',
  tokens: [],
  a11y: [
    'Keeps labels readable by screen readers while visually hidden'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Screen Reader Label',
    render: () => (
      <span>
        Visible icon label{' '}
        <VisuallyHidden>
          (hidden context for screen readers)
        </VisuallyHidden>
      </span>
    )
  }
]
