import { Menu, MenuGroup, MenuItem, MenuSeparator } from './index.tsx'

export const meta = {
  id: 'menu',
  title: 'Menu',
  group: 'Overlays',
  pattern: 'APG Menu Button + Native CSS Anchor',
  status: 'stable',
  summary:
    'Anchored action menu with native popovertop-layer rendering, arrow-key navigation, grouped items, and destructive actions.',
  tokens: [
    '--panel-solid',
    '--line-strong',
    '--elev-3',
    '--del',
    '--del-soft',
    '--row-tint'
  ],
  keyboard: [
    {
      key: 'ArrowDown / ArrowUp',
      action: 'Move focus between enabled menu items'
    },
    { key: 'Home / End', action: 'Jump to first or last menu item' },
    { key: 'Esc', action: 'Dismiss menu and restore focus' }
  ],
  a11y: [
    'Triggers declare aria-haspopup="menu" and aria-controls.',
    'Uses implicit popovertarget anchor with flip fallbacks.'
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Grouped Actions Menu',
    render: () => (
      <div data-s='row'>
        <Menu
          id='story-menu-actions'
          triggerLabel='Thread Actions'
        >
          <MenuGroup label='Manage'>
            <MenuItem icon='pencil-simple'>Edit thread</MenuItem>
            <MenuItem icon='push-pin'>Pin to top</MenuItem>
            <MenuItem icon='copy'>Copy permalink</MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup label='Status'>
            <MenuItem
              icon='lock'
              disabled
            >
              Lock replies (admin)
            </MenuItem>
            <MenuItem
              icon='trash'
              danger
            >
              Delete thread
            </MenuItem>
          </MenuGroup>
        </Menu>

        <Menu
          id='story-menu-end'
          end
          triggerLabel='End Aligned'
        >
          <MenuItem icon='download-simple'>Export JSON</MenuItem>
          <MenuItem icon='share-network'>Share link</MenuItem>
          <MenuSeparator />
          <MenuItem icon='archive'>Archive item</MenuItem>
        </Menu>

        <Menu
          id='story-menu-top'
          top
          triggerLabel='Open Above'
        >
          <MenuItem icon='check'>Mark as read</MenuItem>
          <MenuItem icon='bell-slash'>Mute notifications</MenuItem>
        </Menu>
      </div>
    )
  }
]
