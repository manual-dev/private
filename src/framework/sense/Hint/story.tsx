import { Hint } from './index.tsx'

export const meta = {
  id: 'hint',
  title: 'Hint',
  group: 'Forms',
  status: 'stable',
  pattern: 'Form Hint',
  summary:
    'Helper copy displayed beneath form controls and linked via aria-describedby.',
  tokens: ['--text-xs', '--ink-2'],
  a11y: ['Connect id to control aria-describedby attribute'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Hint>Use at least 12 characters for your passphrase.</Hint>
    )
  }
]
