import { Text } from '../Text/index.tsx'
import { Tabs } from './index.tsx'

export const meta = {
  id: 'tabs',
  title: 'Tabs',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Tabs (APG)',
  summary:
    'Interactive client-side tablist with full arrow-key roving focus and underline/pill boolean styles.',
  tokens: [
    '--accent',
    '--accent-soft',
    '--line-hair',
    '--ink',
    '--ink-2'
  ],
  a11y: [
    'Full WAI-ARIA tablist, tab, tabpanel, aria-controls, and aria-selected bindings'
  ],
  keyboard: [
    { key: 'ArrowLeft / ArrowRight', action: 'Move active tab' },
    { key: 'Home / End', action: 'Jump to first or last tab' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Underline Tabs',
    render: () => (
      <div data-s='wide'>
        <Tabs
          id='story-tabs-u'
          ariaLabel='Component documentation'
          underline
          items={[
            {
              id: 'preview',
              label: 'Preview',
              content: (
                <Text
                  muted
                  sm
                >
                  Live interactive component preview panel.
                </Text>
              )
            },
            {
              id: 'spec',
              label: 'Spec',
              badge: 4,
              content: (
                <Text
                  muted
                  sm
                >
                  WAI-ARIA contracts and token mappings.
                </Text>
              )
            },
            {
              id: 'notes',
              label: 'Design notes',
              content: (
                <Text
                  muted
                  sm
                >
                  Spacing rhythm, states, and responsive rules.
                </Text>
              )
            }
          ]}
        />
      </div>
    )
  },
  {
    id: 'pill',
    title: 'Pill Tabs',
    render: () => (
      <div data-s='wide'>
        <Tabs
          id='story-tabs-p'
          ariaLabel='Usage views'
          pill
          items={[
            {
              id: 'all',
              label: 'All states',
              content: (
                <Text
                  muted
                  sm
                >
                  Showing all interactive states together.
                </Text>
              )
            },
            {
              id: 'rtl',
              label: 'RTL notes',
              content: (
                <Text
                  muted
                  sm
                >
                  All spacing and alignment use logical CSS
                  properties.
                </Text>
              )
            }
          ]}
        />
      </div>
    )
  }
]
