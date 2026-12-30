import { Radio } from './index.tsx'

export const meta = {
  id: 'radio',
  title: 'Radio',
  group: 'Forms',
  status: 'stable',
  pattern: 'Radio Group',
  summary:
    'Single-choice radio control with optional helper description and disabled state.',
  tokens: [
    '--accent',
    '--line-strong',
    '--input-well',
    '--ink',
    '--ink-2'
  ],
  a11y: ['Group related options inside a <fieldset> with <legend>'],
  keyboard: [
    { key: 'Arrow keys', action: 'Move selection between options' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Join Policy Options',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <Radio
            id='rad-open'
            name='join-policy'
            value='open'
            label='Open registration'
            description='Anyone can create an account and join immediately.'
          />
          <Radio
            id='rad-invite'
            name='join-policy'
            value='invite'
            label='Invite only'
            description='New members need an active invite code from an admin.'
            checked
          />
          <Radio
            id='rad-closed'
            name='join-policy'
            value='closed'
            label='Closed'
            description='Registrations are temporarily disabled.'
            disabled
          />
        </div>
      </div>
    )
  }
]
