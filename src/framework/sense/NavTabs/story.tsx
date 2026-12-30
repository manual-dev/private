import { NavTabs } from './index.tsx'

export const meta = {
  id: 'nav-tabs',
  title: 'NavTabs',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Navigation',
  summary:
    'Route-driven tab bar rendered as semantic <nav> links using underline or pill boolean props.',
  tokens: [
    '--accent',
    '--accent-soft',
    '--line-hair',
    '--ink',
    '--ink-2'
  ],
  a11y: ['Marks the active route with aria-current="page"'],
  keyboard: [
    { key: 'Tab / Enter', action: 'Navigate between route tabs' }
  ]
}

export const stories = [
  {
    id: 'variants',
    title: 'Underline & Pill Styles',
    render: () => (
      <div data-s='stack-lg'>
        <NavTabs
          ariaLabel='Workspace sections'
          underline
          items={[
            { label: 'Overview', href: '#overview', active: true },
            { label: 'Members', href: '#members', badge: 24 },
            { label: 'Invites', href: '#invites', badge: 3 },
            { label: 'Audit log', href: '#audit' }
          ]}
        />
        <NavTabs
          ariaLabel='Filter view'
          pill
          items={[
            { label: 'All', href: '#all', active: true },
            { label: 'Published', href: '#published' },
            { label: 'Drafts', href: '#drafts', badge: 5 }
          ]}
        />
      </div>
    )
  }
]
