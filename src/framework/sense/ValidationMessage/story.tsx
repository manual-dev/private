import { ValidationMessage } from './index.tsx'

export const meta = {
  id: 'validation-message',
  title: 'ValidationMessage',
  group: 'Forms',
  status: 'stable',
  pattern: 'Alert / Status',
  summary:
    'Inline field feedback line using bare boolean error, warn, and done props.',
  tokens: ['--del', '--warn', '--done', '--text-xs'],
  a11y: ['Uses role="alert" when error or alert is set'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Validation States',
    render: () => (
      <div data-s='stack-sm'>
        <ValidationMessage
          error
          alert
        >
          Handle must be at least 3 characters.
        </ValidationMessage>
        <ValidationMessage warn>
          This name is already used in another space.
        </ValidationMessage>
        <ValidationMessage done>
          Handle is available.
        </ValidationMessage>
      </div>
    )
  }
]
