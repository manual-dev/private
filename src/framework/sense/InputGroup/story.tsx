import { Input } from '../Input/index.tsx'
import { InputGroup } from './index.tsx'

export const meta = {
  id: 'input-group',
  title: 'InputGroup',
  group: 'Forms',
  status: 'stable',
  pattern: 'Input Adornment',
  summary:
    'Joins prefix and suffix adornments cleanly alongside a single-line Input.',
  tokens: ['--input-well', '--line', '--ink-2', '--r-ctrl'],
  a11y: [
    'Keep prefix/suffix labels concise and associate the input with a Field label'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Prefix & Suffix',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <InputGroup prefix='https://'>
            <Input
              id='ig-url'
              placeholder='workspace.example.com'
              ariaLabel='Website URL'
            />
          </InputGroup>
          <InputGroup
            prefix='$'
            suffix='USD'
          >
            <Input
              id='ig-price'
              placeholder='49.00'
              ariaLabel='Monthly price'
            />
          </InputGroup>
        </div>
      </div>
    )
  }
]
