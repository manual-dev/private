import { Field } from '../Field/index.tsx'
import { NumberInput } from './index.tsx'

export const meta = {
  id: 'number-input',
  title: 'NumberInput',
  group: 'Forms',
  status: 'stable',
  pattern: 'Number Input',
  summary:
    'Numeric native input with tabular numerals, min/max/step bounds, and validation styling.',
  tokens: ['--input-well', '--line', '--accent-ring', '--del'],
  a11y: [
    'Supports aria-invalid and keyboard ArrowUp/ArrowDown stepping'
  ],
  keyboard: [
    {
      key: 'ArrowUp / ArrowDown',
      action: 'Increment or decrement by step'
    }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Bounded & Invalid',
    render: () => (
      <div data-s='narrow'>
        <div data-s='stack'>
          <Field
            label='Max upload size (MB)'
            htmlFor='num-mb'
            hint='Between 1 and 100 MB.'
          >
            <NumberInput
              id='num-mb'
              value={25}
              min={1}
              max={100}
              step={5}
            />
          </Field>
          <Field
            label='Port'
            htmlFor='num-err'
            error='Choose a port between 1024 and 65535.'
          >
            <NumberInput
              id='num-err'
              value={80}
              min={1024}
              max={65535}
              invalid
            />
          </Field>
        </div>
      </div>
    )
  }
]
