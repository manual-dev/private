import { ContextMenu } from './index.tsx'

export const meta = {
  id: 'context-menu',
  title: 'ContextMenu',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Menu',
  summary: 'Right-click anchored popover menu surface using native Popover API.',
  tokens: ['--panel-solid', '--line-strong', '--elev-3', '--z-popover'],
  a11y: ['Always mirror essential actions in a visible Menu button for keyboard/touch users'],
  keyboard: [{ key: 'Escape', action: 'Close context menu' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <ContextMenu
        id='story-context-menu'
        ariaLabel='Item actions'
        target={<div style='padding:14px 18px;border:1px dashed var(--line);border-radius:9px;color:var(--ink-2);font-size:13px'>Right-click this region</div>}
      >
        <button type='button' role='menuitem' style='padding:8px 10px;border:0;background:transparent;color:var(--ink);text-align:start;cursor:pointer'>Copy link</button>
      </ContextMenu>
    )
  }
]
