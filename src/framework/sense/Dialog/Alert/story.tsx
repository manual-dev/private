import { closeAlertDialog, openAlertDialog } from './browser.ts'
import { AlertDialog } from './index.tsx'
import { Button } from '../../Button/index.tsx'

export const meta = {
  id: 'alert-dialog',
  title: 'AlertDialog',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Alert Dialog',
  summary: 'Destructive confirmation dialog co-located under Dialog requiring explicit cancel or confirm action.',
  tokens: ['--del-soft', '--del', '--warn', '--warn-soft', '--panel-solid', '--elev-4', '--z-dialog'],
  a11y: ['Uses role="alertdialog", requires labelledBy + describedBy, defaults focus to Cancel'],
  keyboard: [{ key: 'Tab', action: 'Move between Cancel and Confirm' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Destructive Confirmation',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;grid-auto-columns:max-content;gap:8px'>
        <Button variant='danger' data-dialog-target='story-alert' onclick={openAlertDialog}>
          Revoke all sessions
        </Button>
        <AlertDialog
          id='story-alert'
          labelledBy='story-alert-title'
          describedBy='story-alert-desc'
          title='Revoke all sessions?'
          description='Every signed-in browser will be signed out immediately.'
          confirmAction={
            <Button variant='danger' onclick={closeAlertDialog}>
              Revoke
            </Button>
          }
        />
      </div>
    )
  }
]
