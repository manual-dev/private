import { Toast } from './index.tsx'

export const meta = {
  id: 'toast',
  title: 'Toast',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Status / Alert',
  summary: 'Accessible transient toast viewport and notification item using --z-toast.',
  tokens: ['--z-toast', '--panel-solid', '--elev-3', '--done', '--warn', '--del'],
  a11y: ['Sets role="status" for neutral/done/warn and role="alert" for errors'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Static Preview',
    render: () => (
      <div style='display:grid;gap:8px;max-width:320px'>
        <Toast tone='done'>Settings saved</Toast>
        <Toast tone='del'>Unable to connect</Toast>
      </div>
    )
  }
]
