import { Textarea } from './index.tsx'

export const meta = {
  id: 'textarea',
  title: 'Textarea',
  group: 'Forms',
  status: 'stable',
  pattern: 'Textbox (multiline)',
  summary: 'Multi-line text input with vertical resize and optional character count.',
  tokens: ['--input-well', '--line', '--accent', '--del', '--ink-3'],
  a11y: ['Sets aria-invalid on error and 16px font size on mobile'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'With Character Limit',
    render: () => (
      <div style='max-width:420px'>
        <Textarea
          ariaLabel='Bio'
          placeholder='Share what you are working on…'
          maxLength={240}
        />
      </div>
    )
  }
]
