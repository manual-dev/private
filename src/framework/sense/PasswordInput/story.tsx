import { Field } from '../Field/index.tsx'
import { PasswordInput } from './index.tsx'

export const meta = {
  id: 'password-input',
  title: 'PasswordInput',
  group: 'Forms',
  status: 'stable',
  pattern: 'Password Input',
  summary:
    'Password field with built-in accessible show/hide visibility toggle.',
  tokens: ['--input-well', '--line', '--ink-2', '--accent-ring'],
  a11y: ['Toggle button updates aria-label and aria-pressed state'],
  keyboard: [
    {
      key: 'Enter / Space',
      action: 'Toggle password visibility when toggle focused'
    }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'With Visibility Toggle',
    render: () => (
      <div data-s='mid'>
        <Field
          label='Password'
          htmlFor='pw-demo'
          hint='Use at least 12 characters.'
        >
          <PasswordInput
            id='pw-demo'
            value='correct-horse-battery'
            autoComplete='current-password'
          />
        </Field>
      </div>
    )
  }
]
