import { Fieldset } from './index.tsx'

export const meta = {
  id: 'fieldset',
  title: 'Fieldset',
  group: 'Forms',
  status: 'stable',
  pattern: 'Fieldset',
  summary: 'Semantic <fieldset> + <legend> container for grouped form controls.',
  tokens: ['--ink', '--ink-2', '--space-2', '--space-3'],
  a11y: ['Associates grouped inputs with an explicit accessible legend'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Fieldset legend='Notification Preferences' description='Choose which alerts arrive immediately.'>
        <label style='color:var(--ink);font-size:13px'>Mentions</label>
        <label style='color:var(--ink);font-size:13px'>Replies</label>
      </Fieldset>
    )
  }
]
