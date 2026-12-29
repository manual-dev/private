import { RadioGroup } from './index.tsx'

export const meta = {
  id: 'radio-group',
  title: 'RadioGroup',
  group: 'Forms',
  status: 'stable',
  pattern: 'Radio Group',
  summary: 'Semantic <fieldset>/<legend> container for grouped radio options.',
  tokens: ['--ink', '--ink-2', '--space-2', '--space-4'],
  a11y: ['Named fieldset groups radio options for assistive technologies'],
  keyboard: [{ key: 'ArrowUp / ArrowDown', action: 'Navigate radio options' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <RadioGroup legend='Visibility'>
        <label style='color:var(--ink);font-size:13px'>Public</label>
        <label style='color:var(--ink);font-size:13px'>Members only</label>
      </RadioGroup>
    )
  }
]
