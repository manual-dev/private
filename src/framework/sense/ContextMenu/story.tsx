import { ContextMenu } from './index.tsx'
import { Text } from '../Text/index.tsx'

export const meta = {
  id: 'context-menu',
  title: 'ContextMenu',
  group: 'Overlays',
  pattern: 'Native Popover + showPopover({ source })',
  status: 'stable',
  summary:
    'Context menu anchored natively to its target via showPopover({ source }) with full keyboard arrow navigation.',
  tokens: [
    '--panel-solid',
    '--line-strong',
    '--elev-3',
    '--z-popover'
  ],
  keyboard: [
    {
      key: 'Shift+F10 / ContextMenu',
      action: 'Open menu anchored to target'
    },
    {
      key: 'ArrowDown / ArrowUp',
      action: 'Move focus across menu items'
    },
    { key: 'Esc', action: 'Dismiss menu' }
  ],
  a11y: [
    'Target supports both right-click and Shift+F10 keyboard activation.'
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Right-Click or Shift+F10 Region',
    render: () => (
      <ContextMenu
        id='story-ctx-menu'
        ariaLabel='Asset actions'
        target={
          <div
            data-s='drop-target'
            tabindex={0}
          >
            <strong data-s='title'>Design-tokens-v4.fig</strong>
            <Text
              as='span'
              xs
              muted
            >
              Right-click here or focus and press Shift+F10
            </Text>
          </div>
        }
      >
        <button
          type='button'
          role='menuitem'
          data-s='menu-item-btn'
        >
          Open in preview
        </button>
        <button
          type='button'
          role='menuitem'
          data-s='menu-item-btn'
        >
          Copy permalink
        </button>
        <button
          type='button'
          role='menuitem'
          data-s='menu-item-btn'
        >
          Duplicate asset
        </button>
        <button
          type='button'
          role='menuitem'
          data-s='menu-item-danger'
        >
          Move to trash
        </button>
      </ContextMenu>
    )
  }
]
