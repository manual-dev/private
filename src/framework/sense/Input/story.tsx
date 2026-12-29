import { Input } from './index.tsx'

export const meta = {
  id: 'input',
  title: 'Input',
  group: 'Forms',
  status: 'stable',
  pattern: 'Textbox',
  summary: 'Single-line text, email, URL, or tel input with invalid and disabled states.',
  tokens: ['--input-well', '--line', '--line-strong', '--accent', '--accent-soft', '--del'],
  a11y: ['Sets aria-invalid when invalid', '44px touch height and 16px font on mobile'],
  keyboard: []
}

export const stories = [
  {
    id: 'sizes',
    title: 'Sizes & States',
    render: () => (
      <div style='display:grid;gap:10px;max-width:360px'>
        <Input size='sm' placeholder='Small input' ariaLabel='Small input' />
        <Input size='md' placeholder='Medium input' ariaLabel='Medium input' />
        <Input size='lg' placeholder='Large input' ariaLabel='Large input' />
        <Input invalid value='Invalid value' ariaLabel='Invalid input' />
      </div>
    )
  }
]
