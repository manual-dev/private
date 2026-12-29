import { ValidationMessage } from './index.tsx'

export const meta = {
  id: 'validation-message',
  title: 'ValidationMessage',
  group: 'Forms',
  status: 'stable',
  pattern: 'Alert',
  summary: 'Inline error, warning, or success message pairing icon with semantic color and live role.',
  tokens: ['--del', '--warn', '--done', '--text-xs'],
  a11y: ['Uses icon + text so color is never the sole cue', 'Sets role="alert" for errors'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Tones',
    render: () => (
      <div style='display:grid;gap:6px'>
        <ValidationMessage tone='error'>Invite code has expired.</ValidationMessage>
        <ValidationMessage tone='warn'>This policy applies to new members only.</ValidationMessage>
        <ValidationMessage tone='done'>Handle is available.</ValidationMessage>
      </div>
    )
  }
]
