import * as browser from './browser.ts'
import { Sheet } from './index.tsx'
import { Badge } from '../../Badge/index.tsx'
import { Button } from '../../Button/index.tsx'
import { Text } from '../../Text/index.tsx'

export const meta = {
  id: 'sheet',
  title: 'Sheet',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Native <dialog> Bottom Sheet',
  summary:
    'Bottom sheet dialog co-located under Dialog with grab handle, closedby="any", discrete slide animation, and safe-area inset.',
  tokens: [
    '--panel-solid',
    '--r-win',
    '--line-strong',
    '--elev-4',
    '--z-dialog'
  ],
  a11y: [
    'Uses native <dialog> top-layer modal semantics',
    'Restores focus to trigger on dismiss'
  ],
  keyboard: [{ key: 'Escape', action: 'Dismiss sheet' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Interactive Share Sheet',
    render: () => (
      <div>
        <Button
          ghost
          data-dialog-target='story-sheet'
          onclick={browser.openSheet}
        >
          Open bottom sheet
        </Button>
        <Sheet
          id='story-sheet'
          labelledBy='story-sheet-title'
          title='Share item'
        >
          <div data-s='stack'>
            <Text
              sm
              muted
            >
              Bottom sheet content respects safe-area insets on mobile
              and dismisses cleanly with Escape or backdrop click.
            </Text>
            <div data-s='panel-box'>
              <div data-s='row'>
                <Badge accent>Public link</Badge>
                <Text
                  as='span'
                  xs
                  muted
                >
                  Anyone with the link can view
                </Text>
              </div>
            </div>
            <div data-s='row'>
              <Button
                primary
                sm
                onclick={browser.closeSheet}
              >
                Copy link
              </Button>
              <Button
                ghost
                sm
                onclick={browser.closeSheet}
              >
                Done
              </Button>
            </div>
          </div>
        </Sheet>
      </div>
    )
  }
]
