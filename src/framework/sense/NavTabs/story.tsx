import { NavTabs } from './index.tsx'

export const meta = {
  id: 'nav-tabs',
  title: 'NavTabs',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Navigation',
  summary: 'Route-link tab bar using <nav aria-label> and aria-current="page" (separate from in-page Tabs).',
  tokens: ['--line-hair', '--accent', '--panel-solid', '--row-tint'],
  a11y: ['Distinct navigation landmark semantics rather than tablist ARIA'],
  keyboard: [{ key: 'Enter', action: 'Navigate to linked route' }]
}

export const stories = [
  {
    id: 'variants',
    title: 'Underline & Pill',
    render: () => (
      <div style='display:grid;gap:14px;justify-items:start'>
        <NavTabs
          ariaLabel='Admin sections'
          items={[
            { label: 'Overview', href: '#ov', active: true },
            { label: 'Members', href: '#mem', badge: 128 },
            { label: 'Audit', href: '#aud' }
          ]}
        />
        <NavTabs
          variant='pill'
          ariaLabel='Theme filter'
          items={[
            { label: 'All', href: '#all', active: true },
            { label: 'Dark', href: '#dark' },
            { label: 'Light', href: '#light' }
          ]}
        />
      </div>
    )
  }
]
