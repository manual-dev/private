import { Banner } from './index.tsx'

export const meta = {
  id: 'banner',
  title: 'Banner',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Status / Alert',
  summary: 'Full-width subtle strip for workspace-wide states like maintenance or offline mode.',
  tokens: ['--row-tint', '--line-hair', '--accent-soft', '--warn', '--del-soft'],
  a11y: ['Announces status politely and errors assertively'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Banner tone='warn' icon='warning' action={<a href='#settings' style='color:var(--accent-ink)'>Review</a>}>
        Read-only maintenance begins tonight at 02:00 UTC.
      </Banner>
    )
  }
]
