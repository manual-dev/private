import { Badge } from '../Badge/index.tsx'
import { NavGroup, NavItem, PaneNav } from './index.tsx'

export const meta = {
  id: 'pane-nav',
  title: 'PaneNav',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Sidebar Navigation',
  summary:
    'Grouped sidebar navigation list matching the application window sidebar rhythm.',
  tokens: [
    '--row-tint',
    '--accent-soft',
    '--accent-ink',
    '--ink',
    '--ink-2'
  ],
  a11y: [
    'Marks active link with aria-current="page" inside a labelled <nav>'
  ],
  keyboard: [
    {
      key: 'Tab / Enter',
      action: 'Move through and follow sidebar links'
    }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Grouped Sidebar',
    render: () => (
      <div data-s='sidebar-box'>
        <PaneNav ariaLabel='Settings sections'>
          <NavGroup label='Workspace'>
            <NavItem
              href='#general'
              icon='gear'
              active
            >
              General
            </NavItem>
            <NavItem
              href='#members'
              icon='users'
              count={24}
            >
              Members
            </NavItem>
            <NavItem
              href='#invites'
              icon='envelope'
              badge={<Badge accent>3</Badge>}
            >
              Invites
            </NavItem>
          </NavGroup>
          <NavGroup label='Security'>
            <NavItem
              href='#access'
              icon='lock'
            >
              Access policies
            </NavItem>
            <NavItem
              href='#audit'
              icon='clock-counter-clockwise'
            >
              Audit log
            </NavItem>
          </NavGroup>
        </PaneNav>
      </div>
    )
  }
]
