import { CopyButton } from './index.tsx'

export const meta = {
  id: 'copy-button',
  title: 'CopyButton',
  group: 'Actions',
  status: 'stable',
  pattern: 'Button',
  summary:
    'Clipboard copy trigger with inline confirmation and polite live status.',
  tokens: ['--line', '--line-strong', '--ink-2', '--done'],
  a11y: [
    'Announces copied state through role="status" aria-live="polite"'
  ],
  keyboard: [
    { key: 'Enter / Space', action: 'Copy value to clipboard' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <CopyButton
        value="import { Button } from '#sense'"
        label='Copy import'
      />
    )
  }
]
