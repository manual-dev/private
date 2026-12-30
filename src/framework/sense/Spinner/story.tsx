import { Spinner } from './index.tsx'

export const meta = {
  id: 'spinner',
  title: 'Spinner',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Progress',
  summary:
    'Reduced-motion-safe indeterminate loading ring using boolean sm, md, and lg props.',
  tokens: ['--accent', '--line-hair'],
  a11y: [
    'Includes role="status" and visually hidden accessible label'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'sizes',
    title: 'Sizes',
    render: () => (
      <div data-s='row-lg'>
        <Spinner
          sm
          label='Loading small'
        />
        <Spinner
          md
          label='Loading medium'
        />
        <Spinner
          lg
          label='Loading large'
        />
      </div>
    )
  }
]
