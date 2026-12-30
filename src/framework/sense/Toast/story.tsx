import { Toast } from './index.tsx'

export const meta = {
  id: 'toast',
  title: 'Toast',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Status / Alert',
  summary:
    'Transient floating confirmation message using bare boolean neutral, done, warn, and del tones.',
  tokens: ['--panel-bg', '--done', '--warn', '--del', '--sh-float'],
  a11y: ['Announces status updates politely or errors assertively'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'All Tones',
    render: () => (
      <div data-s='narrow'>
        <div data-s='stack'>
          <Toast neutral>Copied link to clipboard.</Toast>
          <Toast done>Theme preference saved.</Toast>
          <Toast warn>Connection unstable. Retrying…</Toast>
          <Toast del>Could not delete message.</Toast>
        </div>
      </div>
    )
  }
]
