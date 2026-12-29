import { Switch } from './index.tsx'

export const meta = {
  id: 'switch',
  title: 'Switch',
  group: 'Forms',
  status: 'stable',
  pattern: 'Switch',
  summary: '38x22 tactile role="switch" control with exact 3px padding and zero On/Off text.',
  tokens: ['--accent', '--knob-fg', '--line-strong', '--focus-color'],
  a11y: ['Uses role="switch" with aria-checked', '44px touch target on mobile', 'RTL & forced-colors safe'],
  keyboard: [{ key: 'Space', action: 'Toggle switch state' }]
}

export const stories = [
  {
    id: 'states',
    title: 'States',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:14px;width:fit-content;align-items:center'>
        <Switch ariaLabel='Off switch' checked={false} />
        <Switch ariaLabel='On switch' checked={true} />
        <Switch ariaLabel='Disabled switch' disabled />
      </div>
    )
  }
]
