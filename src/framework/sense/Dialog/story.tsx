import { handleDialogCloseButton, openDialogFromTrigger } from './browser.ts'
import { Dialog, DialogBody, DialogFooter, DialogHeader } from './index.tsx'
import { Button } from '../Button/index.tsx'
import { Text } from '../Text/index.tsx'

export const meta = {
  id: 'dialog',
  title: 'Dialog',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Dialog (Modal)',
  summary: 'Native <dialog> modal with co-located Header, Body, Footer, Sheet, Drawer, and AlertDialog parts.',
  tokens: ['--panel-solid', '--line-strong', '--line-hair', '--elev-4', '--scrim-bg', '--z-dialog'],
  a11y: ['Requires labelledBy linking to DialogHeader titleId', 'Uses native showModal() top-layer & inert background'],
  keyboard: [
    { key: 'Escape', action: 'Close dialog and restore focus' },
    { key: 'Tab', action: 'Cycle focus within modal' }
  ]
}

export const stories = [
  {
    id: 'interactive',
    title: 'Interactive Modal',
    render: () => (
      <div>
        <Button variant='primary' data-dialog-target='story-dialog' onclick={openDialogFromTrigger}>
          Open modal dialog
        </Button>
        <Dialog id='story-dialog' labelledBy='story-dialog-title'>
          <DialogHeader
            titleId='story-dialog-title'
            title='Create channel'
            description='Start a focused conversation space for your team.'
          />
          <DialogBody>
            <Text size='sm' tone='muted'>
              Dialog body content scrolls cleanly when taller than the viewport, while Header and Footer stay anchored.
            </Text>
          </DialogBody>
          <DialogFooter>
            <Button variant='ghost' onclick={handleDialogCloseButton}>
              Cancel
            </Button>
            <Button variant='primary' onclick={handleDialogCloseButton}>
              Create channel
            </Button>
          </DialogFooter>
        </Dialog>
      </div>
    )
  }
]
