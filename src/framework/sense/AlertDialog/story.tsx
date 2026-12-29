import { AlertDialog } from './index.tsx'

export const meta = {
  id: 'alert-dialog',
  title: 'AlertDialog',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Alert Dialog',
  summary: 'Destructive confirmation dialog requiring explicit cancel or confirm action.',
  tokens: ['--del-soft', '--del', '--warn', '--panel-solid', '--elev-4', '--z-dialog'],
  a11y: ['Uses role="alertdialog", requires labelledBy + describedBy, defaults focus to Cancel'],
  keyboard: [{ key: 'Tab', action: 'Move between Cancel and Confirm' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Destructive Confirmation',
    render: () => (
      <AlertDialog
        id='story-alert'
        labelledBy='story-alert-title'
        describedBy='story-alert-desc'
        title='Revoke all sessions?'
        description='Every signed-in browser will be signed out immediately.'
        confirmAction={<button type='button'>Revoke</button>}
      />
    )
  }
]
