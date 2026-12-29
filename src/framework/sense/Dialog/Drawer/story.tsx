import { openDrawer } from './browser.ts'
import { Drawer } from './index.tsx'
import { Button } from '../../Button/index.tsx'
import { Text } from '../../Text/index.tsx'

export const meta = {
  id: 'drawer',
  title: 'Drawer',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Dialog (Modal)',
  summary: 'Side-sliding native <dialog> panel co-located under Dialog and anchored logically to start or end.',
  tokens: ['--z-drawer', '--panel-solid', '--line-strong', '--elev-4', '--scrim-bg'],
  a11y: ['Logical start/end anchoring flips automatically in RTL', 'Restores focus to trigger on dismiss'],
  keyboard: [{ key: 'Escape', action: 'Close drawer and restore focus' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Interactive Drawer',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;grid-auto-columns:max-content;gap:8px'>
        <Button variant='ghost' data-dialog-target='story-drawer-end' onclick={openDrawer}>
          Open end drawer
        </Button>
        <Button variant='subtle' data-dialog-target='story-drawer-start' onclick={openDrawer}>
          Open start drawer
        </Button>
        <Drawer id='story-drawer-end' labelledBy='story-drawer-end-title' title='Filters' side='end'>
          <Text size='sm' tone='muted'>
            Anchored to inline-end so it flips cleanly to the opposite edge in RTL mode.
          </Text>
        </Drawer>
        <Drawer id='story-drawer-start' labelledBy='story-drawer-start-title' title='Navigation' side='start'>
          <Text size='sm' tone='muted'>
            Anchored to inline-start for secondary drawers and mobile navigation.
          </Text>
        </Drawer>
      </div>
    )
  }
]
