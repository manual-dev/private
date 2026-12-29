import { Skeleton } from './index.tsx'

export const meta = {
  id: 'skeleton',
  title: 'Skeleton',
  group: 'Data',
  status: 'stable',
  pattern: 'Placeholder',
  summary: 'Reduced-motion-safe loading placeholder matching line, circle, or card geometry.',
  tokens: ['--row-tint', '--line-hair', '--r-card', '--r-pill'],
  a11y: ['Hidden from assistive technology with aria-hidden="true"'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Shapes',
    render: () => (
      <div style='display:grid;gap:10px;max-width:300px'>
        <Skeleton shape='circle' />
        <Skeleton width='70%' />
        <Skeleton shape='block' />
      </div>
    )
  }
]
