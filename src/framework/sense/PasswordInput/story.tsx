import { PasswordInput } from './index.tsx'

export const meta = {
  id: 'password-input',
  title: 'PasswordInput',
  group: 'Forms',
  status: 'stable',
  pattern: 'Textbox',
  summary: 'Password field with accessible show/hide visibility toggle.',
  tokens: ['--input-well', '--line', '--accent', '--accent-soft', '--ink-2'],
  a11y: ['Toggle button updates aria-label and aria-pressed dynamically'],
  keyboard: [{ key: 'Enter / Space', action: 'Toggle password visibility on icon button' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:340px'>
        <PasswordInput placeholder='Enter passphrase' ariaLabel='Passphrase' />
      </div>
    )
  }
]
