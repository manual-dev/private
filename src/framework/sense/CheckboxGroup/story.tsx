import { CheckboxGroup } from './index.tsx'

export const meta = {
  id: 'checkbox-group',
  title: 'CheckboxGroup',
  group: 'Forms',
  status: 'stable',
  pattern: 'Checkbox Group',
  summary: 'Semantic <fieldset>/<legend> wrapper for grouped checkbox controls.',
  tokens: ['--ink', '--ink-2', '--space-2', '--space-4'],
  a11y: ['Wraps checkboxes in a named fieldset'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <CheckboxGroup legend='Channels' description='Pick default channels for new members.'>
        <label style='color:var(--ink);font-size:13px'>#announcements</label>
        <label style='color:var(--ink);font-size:13px'>#introductions</label>
      </CheckboxGroup>
    )
  }
]
