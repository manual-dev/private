import { Breadcrumb } from './index.tsx'

export const meta = {
  id: 'breadcrumb',
  title: 'Breadcrumb',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Breadcrumb',
  summary:
    'Semantic <nav aria-label="Breadcrumb"> trail with aria-current="page".',
  tokens: ['--ink', '--ink-2', '--ink-3', '--text-xs'],
  a11y: [
    'Marks the final crumb with aria-current="page" and flips caret in RTL'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Breadcrumb
        items={[
          { label: 'Admin', href: '/admin' },
          { label: 'Settings', href: '/admin/settings' },
          { label: 'Policies' }
        ]}
      />
    )
  }
]
