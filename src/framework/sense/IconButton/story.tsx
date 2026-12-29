import { IconButton } from './index.tsx'

export const meta = {
  id: 'icon-button',
  title: 'IconButton',
  group: 'Actions',
  status: 'stable',
  pattern: 'Button',
  summary: 'Square icon-only button requiring an explicit accessible ariaLabel.',
  tokens: ['--ink-2', '--ink', '--line', '--accent-soft', '--del-soft'],
  a11y: ['Enforces required ariaLabel via TypeScript and oxlint', '44px touch target on mobile'],
  keyboard: [{ key: 'Enter / Space', action: 'Activate button' }]
}

export const stories = [
  {
    id: 'variants',
    title: 'Variants',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content'>
        <IconButton icon='magnifying-glass' ariaLabel='Search' variant='subtle' />
        <IconButton icon='sliders-horizontal' ariaLabel='Filter' variant='ghost' />
        <IconButton icon='bookmark-simple' ariaLabel='Bookmark' variant='accent' />
        <IconButton icon='plus' ariaLabel='Create' variant='primary' />
        <IconButton icon='trash' ariaLabel='Delete' variant='danger' />
      </div>
    )
  }
]
