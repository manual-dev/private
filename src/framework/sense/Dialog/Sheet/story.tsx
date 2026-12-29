import { openSheet } from './browser.ts'
import { Sheet } from './index.tsx'
import { Button } from '../../Button/index.tsx'
import { Text } from '../../Text/index.tsx'

export const meta = {
  id: 'sheet',
  title: 'Sheet',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Dialog (Modal)',
  summary: 'Bottom sheet dialog co-located under Dialog with grab handle and safe-area inset.',
  tokens: ['--panel-solid', '--r-win', '--line-strong', '--elev-4', '--z-dialog'],
  a11y: ['Uses native <dialog> top-layer modal semantics', 'Restores focus to trigger on dismiss'],
  keyboard: [{ key: 'Escape', action: 'Dismiss sheet' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Interactive Sheet',
    render: () => (
      <div>
        <Button variant='ghost' data-dialog-target='story-sheet' onclick={openSheet}>
          Open bottom sheet
        </Button>
        <Sheet id='story-sheet' labelledBy='story-sheet-title' title='Share item'>
          <Text size='sm' tone='muted'>
            Bottom sheet content respects safe-area insets on mobile and dismisses cleanly with Escape or backdrop click.
          </Text>
        </Sheet>
      </div>
    )
  }
]
