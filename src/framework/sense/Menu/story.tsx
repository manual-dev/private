import { Menu, MenuGroup, MenuItem, MenuSeparator } from './index.tsx'

export const meta = {
  id: 'menu',
  title: 'Menu',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Menu Button',
  summary: 'APG popover menu with ArrowUp/ArrowDown/Home/End keyboard navigation.',
  tokens: ['--panel-solid', '--line-strong', '--elev-3', '--z-popover', '--del-soft'],
  a11y: ['Implements role="menu" / role="menuitem" / role="separator" / role="group"'],
  keyboard: [
    { key: 'ArrowUp / ArrowDown', action: 'Move between menu items' },
    { key: 'Home / End', action: 'Jump to first or last item' },
    { key: 'Escape', action: 'Dismiss menu' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Menu id='story-menu' triggerLabel='Actions'>
        <MenuGroup label='Member'>
          <MenuItem icon='user'>View profile</MenuItem>
          <MenuItem icon='copy'>Copy handle</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem icon='trash' danger>Suspend account</MenuItem>
      </Menu>
    )
  }
]
