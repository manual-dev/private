import { Select } from './index.tsx'

export const meta = {
  id: 'select',
  title: 'Select',
  group: 'Forms',
  status: 'stable',
  pattern: 'Select',
  summary: 'Styled native <select> control with custom caret and logical padding.',
  tokens: ['--input-well', '--line', '--line-strong', '--accent', '--ink-2'],
  a11y: ['Retains full native keyboard and screen-reader behavior'],
  keyboard: [{ key: 'ArrowUp / ArrowDown / Space', action: 'Browse and select options' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:260px'>
        <Select
          ariaLabel='Role'
          value='member'
          options={[
            { value: 'member', label: 'Member' },
            { value: 'moderator', label: 'Moderator' },
            { value: 'admin', label: 'Administrator' }
          ]}
        />
      </div>
    )
  }
]
