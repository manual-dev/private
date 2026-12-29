import { Tile } from './index.tsx'

export const meta = {
  id: 'tile',
  title: 'Tile',
  group: 'Identity',
  status: 'stable',
  pattern: 'Link',
  summary: 'Clickable hub or drill-down card surface with directional caret affordance.',
  tokens: ['--panel-bg', '--surface', '--line-hair', '--line-strong', '--ink', '--ink-2'],
  a11y: ['Flips caret automatically in RTL layouts'],
  keyboard: [{ key: 'Enter', action: 'Navigate to tile destination' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:440px'>
        <Tile
          href='#members'
          icon='users-three'
          title='Members'
          description='Manage roles, active sessions, and suspensions.'
          meta='128 accounts'
        />
      </div>
    )
  }
]
