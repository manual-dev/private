import { Checkbox } from './index.tsx'

export const meta = {
  id: 'checkbox',
  title: 'Checkbox',
  group: 'Forms',
  status: 'stable',
  pattern: 'Checkbox',
  summary:
    'Accessible checkbox with label, helper description, indeterminate state, and disabled styling.',
  tokens: [
    '--accent',
    '--line-strong',
    '--input-well',
    '--ink',
    '--ink-2'
  ],
  a11y: [
    'Uses native <input type="checkbox"> with explicit label association'
  ],
  keyboard: [{ key: 'Space', action: 'Toggle checked state' }]
}

export const stories = [
  {
    id: 'states',
    title: 'States',
    render: () => (
      <div data-s='stack'>
        <Checkbox
          id='cb-digest'
          label='Weekly digest'
          description='Receive a concise Monday summary of active threads.'
          checked
        />
        <Checkbox
          id='cb-mentions'
          label='Direct mentions'
          description='Instant notification when someone tags your handle.'
        />
        <Checkbox
          id='cb-mixed'
          label='Select all moderators'
          description='Partially selected group state.'
          indeterminate
        />
        <Checkbox
          id='cb-locked'
          label='Require audit logging'
          description='Enforced by workspace policy.'
          checked
          disabled
        />
      </div>
    )
  }
]
