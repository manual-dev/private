import { Drawer } from './index.tsx'

export const meta = {
  id: 'drawer',
  title: 'Drawer',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Dialog (Modal)',
  summary: 'Side-sliding native <dialog> panel anchored logically to start or end.',
  tokens: ['--z-drawer', '--panel-solid', '--line-strong', '--elev-4', '--scrim-bg'],
  a11y: ['Logical start/end anchoring flips automatically in RTL'],
  keyboard: [{ key: 'Escape', action: 'Close drawer and restore focus' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Drawer id='story-drawer' labelledBy='story-drawer-title' title='Filters'>
        <p style='margin:0;color:var(--ink-2);font-size:13px'>Filter controls live inside the scrollable drawer body.</p>
      </Drawer>
    )
  }
]
