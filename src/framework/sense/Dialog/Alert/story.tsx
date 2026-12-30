import * as browser from './browser.ts'
import { AlertDialog } from './index.tsx'
import { Button } from '../../Button/index.tsx'

export const meta = {
  id: 'alert-dialog',
  title: 'AlertDialog',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Native <dialog> closedby="none"',
  summary:
    'Destructive and warning confirmation dialog requiring an explicit cancel or confirm action.',
  tokens: [
    '--del-soft',
    '--del',
    '--warn',
    '--warn-soft',
    '--panel-solid',
    '--elev-4',
    '--z-dialog'
  ],
  a11y: [
    'Uses role="alertdialog" and closedby="none" to block accidental backdrop/Escape dismissal',
    'Defaults focus to Cancel button'
  ],
  keyboard: [
    { key: 'Tab', action: 'Move between Cancel and Confirm' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Danger & Warning Confirmations',
    render: () => (
      <div data-s='row'>
        <Button
          danger
          data-dialog-target='story-alert-danger'
          onclick={browser.openAlertDialog}
        >
          Revoke all sessions
        </Button>
        <Button
          ghost
          data-dialog-target='story-alert-warn'
          onclick={browser.openAlertDialog}
        >
          Archive workspace
        </Button>
        <AlertDialog
          id='story-alert-danger'
          danger
          labelledBy='story-alert-danger-title'
          describedBy='story-alert-danger-desc'
          title='Revoke all sessions?'
          description='Every signed-in browser will be signed out immediately and require re-authentication.'
          confirmAction={
            <Button
              danger
              onclick={browser.closeAlertDialog}
            >
              Revoke sessions
            </Button>
          }
        />
        <AlertDialog
          id='story-alert-warn'
          warn
          labelledBy='story-alert-warn-title'
          describedBy='story-alert-warn-desc'
          title='Archive this workspace?'
          description='Members will have read-only access until an administrator restores it.'
          confirmAction={
            <Button
              primary
              onclick={browser.closeAlertDialog}
            >
              Archive
            </Button>
          }
        />
      </div>
    )
  }
]
