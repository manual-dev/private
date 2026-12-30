import { Checkbox } from '../Checkbox/index.tsx'
import { CheckboxGroup } from './index.tsx'

export const meta = {
  id: 'checkbox-group',
  title: 'CheckboxGroup',
  group: 'Forms',
  status: 'stable',
  pattern: 'Checkbox Group',
  summary:
    'Semantic <fieldset>/<legend> wrapper for grouped checkbox controls.',
  tokens: ['--ink', '--ink-2', '--accent', '--space-2', '--space-4'],
  a11y: ['Wraps checkboxes in a named fieldset'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <CheckboxGroup
        legend='Channels'
        description='Pick default channels for new members.'
      >
        <Checkbox
          name='cg-channels'
          value='announcements'
          label='#announcements'
          description='Workspace releases and schedule changes.'
          checked
        />
        <Checkbox
          name='cg-channels'
          value='introductions'
          label='#introductions'
          description='Say hello when new members join.'
          checked
        />
        <Checkbox
          name='cg-channels'
          value='random'
          label='#random'
          description='Off-topic links and weekend chatter.'
        />
      </CheckboxGroup>
    )
  }
]
