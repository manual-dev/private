import { Text } from '../Text/index.tsx'
import { ScrollArea } from './index.tsx'

const items = [
  { name: 'Button', group: 'Actions' },
  { name: 'Card', group: 'Surfaces' },
  { name: 'ContextMenu', group: 'Overlays' },
  { name: 'Dialog', group: 'Overlays' },
  { name: 'Field', group: 'Forms' },
  { name: 'Menu', group: 'Overlays' },
  { name: 'Popover', group: 'Overlays' },
  { name: 'Tooltip', group: 'Overlays' }
]

export const meta = {
  id: 'scroll-area',
  title: 'ScrollArea',
  group: 'Layout',
  status: 'stable',
  pattern: 'Scrollable Region',
  summary:
    'Subtle themed scrollbar container with horizontal, vertical, or dual-axis overflow.',
  tokens: ['--line-strong', '--surface', '--ink-2'],
  a11y: [
    'Ensure overflowing interactive regions stay keyboard scrollable'
  ],
  keyboard: [
    { key: 'Arrow / Page keys', action: 'Scroll region when focused' }
  ]
}

export const stories = [
  {
    id: 'vertical',
    title: 'Vertical Overflow',
    render: () => (
      <div data-s='mid'>
        <div data-s='panel-box'>
          <ScrollArea
            axis='y'
            data-s='scroll-demo'
          >
            {items.map((item) => (
              <div
                key={item.name}
                data-s='scroll-item'
              >
                <span>{item.name}</span>
                <Text
                  muted
                  xs
                >
                  {item.group}
                </Text>
              </div>
            ))}
          </ScrollArea>
        </div>
      </div>
    )
  }
]
