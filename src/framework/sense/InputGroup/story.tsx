import { InputGroup } from './index.tsx'

export const meta = {
  id: 'input-group',
  title: 'InputGroup',
  group: 'Forms',
  status: 'stable',
  pattern: 'Group',
  summary: 'Input wrapper with attached prefix/suffix text, icon, or unit slot.',
  tokens: ['--input-well', '--row-tint', '--line', '--line-hair', '--accent'],
  a11y: ['Ensure inner input retains an explicit label'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Prefix & Suffix',
    render: () => (
      <div style='max-width:360px'>
        <InputGroup prefix='https://' suffix='.community'>
          <input type='text' placeholder='northwind' aria-label='Domain slug' />
        </InputGroup>
      </div>
    )
  }
]
