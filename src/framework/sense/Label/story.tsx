import { Label } from './index.tsx'

export const meta = {
  id: 'label',
  title: 'Label',
  group: 'Forms',
  status: 'stable',
  pattern: 'Label',
  summary:
    'Standalone accessible form label with optional required indicator.',
  tokens: ['--ink', '--del', '--text-sm'],
  a11y: ['Associates with controls via htmlFor'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Label
        htmlFor='example-label'
        required
      >
        Email address
      </Label>
    )
  }
]
