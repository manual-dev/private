import { Text } from '../Text/index.tsx'
import { Switch } from './index.tsx'

export const meta = {
  id: 'switch',
  title: 'Switch',
  group: 'Forms',
  status: 'stable',
  pattern: 'Switch',
  summary:
    'Accessible binary toggle using role="switch" and native checkbox semantics.',
  tokens: ['--accent', '--input-well', '--line-strong', '--panel-bg'],
  a11y: [
    'Exposes role="switch" with aria-checked and explicit ariaLabel'
  ],
  keyboard: [{ key: 'Space', action: 'Toggle switch state' }]
}

export const stories = [
  {
    id: 'states',
    title: 'States',
    render: () => (
      <div data-s='stack'>
        <div data-s='row'>
          <Switch
            id='sw-on'
            ariaLabel='Email notifications'
            checked
          />
          <Text sm>Email notifications (On)</Text>
        </div>
        <div data-s='row'>
          <Switch
            id='sw-off'
            ariaLabel='Public directory listing'
          />
          <Text sm>Public directory listing (Off)</Text>
        </div>
        <div data-s='row'>
          <Switch
            id='sw-dis'
            ariaLabel='Enforced SSO'
            checked
            disabled
          />
          <Text
            muted
            sm
          >
            Enforced SSO (Disabled)
          </Text>
        </div>
      </div>
    )
  }
]
