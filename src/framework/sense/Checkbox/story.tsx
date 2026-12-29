import { Checkbox } from './index.tsx'

export const meta = {
  id: 'checkbox',
  title: 'Checkbox',
  group: 'Forms',
  status: 'stable',
  pattern: 'Checkbox',
  summary: 'Tactile custom-styled native checkbox with mixed/indeterminate support.',
  tokens: ['--accent', '--knob-fg', '--line-strong', '--input-well'],
  a11y: ['Sets aria-checked="mixed" when indeterminate', 'Forced-colors safe'],
  keyboard: [{ key: 'Space', action: 'Toggle checkbox state' }]
}

export const stories = [
  {
    id: 'states',
    title: 'States',
    render: () => (
      <div style='display:grid;gap:10px'>
        <Checkbox label='Unchecked option' description='Optional supplementary detail.' />
        <Checkbox label='Checked option' checked />
        <Checkbox label='Indeterminate option' indeterminate />
        <Checkbox label='Disabled option' disabled />
      </div>
    )
  }
]
