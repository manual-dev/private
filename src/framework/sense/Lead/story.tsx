import { Lead } from './index.tsx'

export const meta = {
  id: 'lead',
  title: 'Lead',
  group: 'Typography',
  status: 'stable',
  pattern: 'Text',
  summary:
    'Quiet editorial intro line positioned directly beneath a page heading.',
  tokens: ['--text-md', '--leading-normal', '--ink-2'],
  a11y: ['Constrained to ~62ch measure for comfortable reading'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Lead>
        Manage workspace members, invitation policies, and active
        device sessions from one calm view.
      </Lead>
    )
  }
]
