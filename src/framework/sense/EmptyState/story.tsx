import { EmptyState } from './index.tsx'

export const meta = {
  id: 'empty-state',
  title: 'EmptyState',
  group: 'Data',
  status: 'stable',
  pattern: 'Region',
  summary:
    'Consistent empty state replacing ad-hoc .empty blocks across views.',
  tokens: [
    '--line-hair',
    '--row-tint',
    '--ink',
    '--ink-2',
    '--ink-3'
  ],
  a11y: [
    'Clear title, concise guidance, and optional primary action'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <EmptyState
        icon='tray'
        title='No pending invites'
        description='Create an invite link to let new members join this workspace.'
        action={<button type='button'>Create invite</button>}
      />
    )
  }
]
