import { NavGroup, NavItem, PaneNav } from './index.tsx'

export const meta = {
  id: 'pane-nav',
  title: 'PaneNav',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Navigation',
  summary: 'Generic sidebar navigation group, item, and tabular count primitive.',
  tokens: ['--row-tint', '--row-active', '--accent-ink', '--ink', '--ink-2', '--ink-3'],
  a11y: ['Sets aria-current="page" on active link and 44px touch targets on mobile'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:240px'>
        <PaneNav ariaLabel='Sidebar'>
          <NavGroup label='Workspace'>
            <NavItem href='#overview' icon='gauge' active>Overview</NavItem>
            <NavItem href='#users' icon='users-three' count={128}>Members</NavItem>
            <NavItem href='#audit' icon='scroll'>Audit Log</NavItem>
          </NavGroup>
        </PaneNav>
      </div>
    )
  }
]
