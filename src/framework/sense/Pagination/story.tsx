import { Pagination } from './index.tsx'

export const meta = {
  id: 'pagination',
  title: 'Pagination',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Pagination',
  summary:
    'Semantic <nav aria-label="Pagination"> with previous/next and page numbers.',
  tokens: [
    '--accent-soft',
    '--accent-ring',
    '--accent-ink',
    '--row-tint'
  ],
  a11y: [
    'Sets aria-current="page" on active page and aria-disabled on boundaries'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Pagination
        current={3}
        total={8}
        hrefForPage={(p) => `#page-${p}`}
      />
    )
  }
]
