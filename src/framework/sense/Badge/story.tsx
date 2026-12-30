import { Badge } from './index.tsx'

export const meta = {
  id: 'badge',
  title: 'Badge',
  group: 'Status',
  status: 'stable',
  pattern: 'Status Pill',
  summary:
    'Compact semantic status pill using bare boolean tone props for counts, states, and live indicators.',
  tokens: [
    '--accent-soft',
    '--done-soft',
    '--warn-soft',
    '--del-soft',
    '--live-soft'
  ],
  a11y: [
    'Pair color tones with concise text labels for non-color readability'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Semantic Tones',
    render: () => (
      <div data-s='row-wrap'>
        <Badge neutral>Neutral</Badge>
        <Badge accent>New</Badge>
        <Badge done>Verified</Badge>
        <Badge warn>Pending</Badge>
        <Badge del>Blocked</Badge>
        <Badge live>Live</Badge>
      </div>
    )
  },
  {
    id: 'counts',
    title: 'Numeric & Workflow Badges',
    render: () => (
      <div data-s='row-wrap'>
        <Badge accent>12 unread</Badge>
        <Badge done>200 OK</Badge>
        <Badge warn>v2.4 beta</Badge>
        <Badge del>3 errors</Badge>
        <Badge neutral>Archived</Badge>
      </div>
    )
  }
]
