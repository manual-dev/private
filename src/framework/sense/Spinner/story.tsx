import { Spinner } from './index.tsx'

export const meta = {
  id: 'spinner',
  title: 'Spinner',
  group: 'Data',
  status: 'stable',
  pattern: 'Status',
  summary: 'Restrained reduced-motion-safe busy indicator.',
  tokens: ['--line', '--accent'],
  a11y: ['Exposes role="status" and accessible loading label'],
  keyboard: []
}

export const stories = [
  {
    id: 'sizes',
    title: 'Sizes',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:14px;width:fit-content;align-items:center'>
        <Spinner size='sm' />
        <Spinner size='md' />
        <Spinner size='lg' />
      </div>
    )
  }
]
