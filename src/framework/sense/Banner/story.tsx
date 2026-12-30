import { Banner } from './index.tsx'

export const meta = {
  id: 'banner',
  title: 'Banner',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Alert / Status',
  summary:
    'Full-width contextual strip for announcements, warnings, and critical alerts with an optional action link.',
  tokens: [
    '--accent-soft',
    '--warn-soft',
    '--del-soft',
    '--line-hair',
    '--ink'
  ],
  a11y: [
    'Uses role="alert" for destructive del tone and role="status" otherwise'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Contextual Tones',
    render: () => (
      <div data-s='stack'>
        <Banner
          accent
          icon='info'
          action={
            <a
              data-s='accent-link'
              href='#release'
            >
              Notes
            </a>
          }
        >
          Sense Studio now renders directly inside the real
          application shell.
        </Banner>
        <Banner
          warn
          icon='warning'
          action={
            <a
              data-s='accent-link'
              href='#settings'
            >
              Review
            </a>
          }
        >
          Scheduled maintenance starts Sunday at 02:00 UTC (15
          minutes).
        </Banner>
        <Banner
          del
          icon='warning-circle'
          action={
            <a
              data-s='accent-link'
              href='#billing'
            >
              Fix now
            </a>
          }
        >
          Outbound SMTP credentials expired. Member invites are
          paused.
        </Banner>
      </div>
    )
  }
]
