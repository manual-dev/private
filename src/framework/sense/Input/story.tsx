import { Input } from './index.tsx'

export const meta = {
  id: 'input',
  title: 'Input',
  group: 'Forms',
  status: 'stable',
  pattern: 'Text Input',
  summary:
    'Single-line native input field with boolean size props, focus ring, invalid, and disabled states.',
  tokens: [
    '--input-well',
    '--line',
    '--accent-ring',
    '--del',
    '--ink'
  ],
  a11y: [
    'Supports aria-invalid, describedBy, and autoComplete pass-through'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'sizes',
    title: 'Sizes & States',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <Input
            id='inp-sm'
            sm
            placeholder='Small input'
            ariaLabel='Small input'
          />
          <Input
            id='inp-md'
            md
            placeholder='Medium input (default)'
            ariaLabel='Medium input'
          />
          <Input
            id='inp-lg'
            lg
            placeholder='Large input'
            ariaLabel='Large input'
          />
          <Input
            id='inp-err'
            value='invalid@'
            invalid
            ariaLabel='Invalid input'
          />
          <Input
            id='inp-dis'
            value='Read-only policy'
            disabled
            ariaLabel='Disabled input'
          />
        </div>
      </div>
    )
  }
]
