import { NumberInput } from './index.tsx'

export const meta = {
  id: 'number-input',
  title: 'NumberInput',
  group: 'Forms',
  status: 'stable',
  pattern: 'Spinbutton',
  summary: 'Tabular numeric input for unbounded numeric entry (bounded ranges use RangeSlider).',
  tokens: ['--input-well', '--line', '--accent', '--font-mono'],
  a11y: ['Tabular monospace alignment and numeric inputmode'],
  keyboard: [{ key: 'ArrowUp / ArrowDown', action: 'Increment or decrement value' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:200px'>
        <NumberInput value={42} min={0} step={1} ariaLabel='Quota limit' />
      </div>
    )
  }
]
