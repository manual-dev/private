import { GateScreen } from './index.tsx'

export const meta = {
  id: 'gate-screen',
  title: 'GateScreen',
  group: 'Identity',
  status: 'stable',
  pattern: 'Region',
  summary: 'Centered permission, sign-in, or not-found panel.',
  tokens: [
    '--panel-bg',
    '--elev-2',
    '--line-hair',
    '--ink',
    '--ink-2'
  ],
  a11y: ['Provides a clear h1 heading, description, and action slot'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Permission Gate',
    render: () => (
      <GateScreen
        eyebrow='403 · Restricted'
        title='Administrator access required'
        description='Sign in with an administrator account to view audit logs and policies.'
        actions={<button type='button'>Return home</button>}
      />
    )
  }
]
