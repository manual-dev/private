import { InlineStatus } from './index.tsx'

export const meta = {
  id: 'inline-status',
  title: 'InlineStatus',
  group: 'Status',
  status: 'stable',
  pattern: 'Status',
  summary:
    'StatusDot paired with a short semantic label using bare boolean tone props.',
  tokens: [
    '--done',
    '--warn',
    '--del',
    '--live',
    '--accent',
    '--ink-2'
  ],
  a11y: [
    'Supports polite live announcements when announce is enabled'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Semantic States',
    render: () => (
      <div data-s='row-wrap'>
        <InlineStatus
          neutral
          label='Draft'
        />
        <InlineStatus
          accent
          label='Syncing'
          announce
        />
        <InlineStatus
          done
          label='Saved'
        />
        <InlineStatus
          warn
          label='Review needed'
        />
        <InlineStatus
          del
          label='Failed'
        />
        <InlineStatus
          live
          label='Recording'
        />
      </div>
    )
  }
]
