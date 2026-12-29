import { Dialog, DialogBody, DialogFooter, DialogHeader } from './index.tsx'

export const meta = {
  id: 'dialog',
  title: 'Dialog',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Dialog (Modal)',
  summary: 'Native <dialog> modal with header, scrollable body, footer, and focus restoration.',
  tokens: ['--panel-solid', '--line-strong', '--line-hair', '--elev-4', '--scrim-bg', '--z-dialog'],
  a11y: ['Requires labelledBy linking to DialogHeader titleId', 'Uses native showModal() top-layer & inert background'],
  keyboard: [
    { key: 'Escape', action: 'Close dialog and restore focus' },
    { key: 'Tab', action: 'Cycle focus within modal' }
  ]
}

export const stories = [
  {
    id: 'structure',
    title: 'Structure',
    render: () => (
      <Dialog id='story-dialog' labelledBy='story-dialog-title'>
        <DialogHeader titleId='story-dialog-title' title='Create channel' description='Start a focused conversation space.' />
        <DialogBody>
          <p style='margin:0;color:var(--ink-2);font-size:13px'>Dialog body content scrolls cleanly when taller than the viewport.</p>
        </DialogBody>
        <DialogFooter>
          <button type='button'>Cancel</button>
          <button type='button'>Create</button>
        </DialogFooter>
      </Dialog>
    )
  }
]
