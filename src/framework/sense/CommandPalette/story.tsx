import { CommandPalette } from './index.tsx'

export const meta = {
  id: 'command-palette',
  title: 'CommandPalette',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Combobox + Listbox',
  summary:
    'APG combobox/listbox inside native <dialog> replacing all duplicate palette clones.',
  tokens: [
    '--z-palette',
    '--panel-solid',
    '--elev-4',
    '--row-active',
    '--line-strong'
  ],
  a11y: [
    'Wires aria-expanded, aria-controls, aria-activedescendant, listbox, and option roles'
  ],
  keyboard: [
    {
      key: 'ArrowUp / ArrowDown',
      action: 'Navigate matching options'
    },
    { key: 'Home / End', action: 'Jump to first or last option' },
    { key: 'Enter', action: 'Activate active option' },
    { key: 'Escape', action: 'Dismiss palette' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Structure',
    render: () => (
      <CommandPalette
        id='story-palette'
        items={[
          {
            id: 'home',
            label: 'Go to Overview',
            hint: 'G H',
            icon: 'house',
            href: '/'
          },
          {
            id: 'themes',
            label: 'Browse Themes',
            hint: 'T',
            icon: 'palette',
            href: '/themes'
          }
        ]}
      />
    )
  }
]
