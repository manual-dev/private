import { Radio } from '../Radio/index.tsx'
import { RadioGroup } from './index.tsx'

export const meta = {
  id: 'radio-group',
  title: 'RadioGroup',
  group: 'Forms',
  status: 'stable',
  pattern: 'Radio Group',
  summary:
    'Semantic <fieldset>/<legend> container for grouped radio options.',
  tokens: ['--ink', '--ink-2', '--accent', '--space-2', '--space-4'],
  a11y: [
    'Named fieldset groups radio options for assistive technologies'
  ],
  keyboard: [
    { key: 'ArrowUp / ArrowDown', action: 'Navigate radio options' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Vertical with descriptions',
    render: () => (
      <RadioGroup
        legend='Visibility'
        description='Control who can discover and join this workspace.'
      >
        <Radio
          name='rg-vis'
          value='public'
          label='Public'
          description='Anyone can browse and read threads.'
          checked
        />
        <Radio
          name='rg-vis'
          value='members'
          label='Members only'
          description='Only signed-in members can view content.'
        />
        <Radio
          name='rg-vis'
          value='invite'
          label='Invite only'
          description='Requires an active invite code to join.'
          disabled
        />
      </RadioGroup>
    )
  },
  {
    id: 'horizontal',
    title: 'Horizontal',
    render: () => (
      <RadioGroup
        legend='Digest frequency'
        orientation='horizontal'
      >
        <Radio
          name='rg-freq'
          value='instant'
          label='Instant'
        />
        <Radio
          name='rg-freq'
          value='daily'
          label='Daily'
          checked
        />
        <Radio
          name='rg-freq'
          value='weekly'
          label='Weekly'
        />
        <Radio
          name='rg-freq'
          value='off'
          label='Off'
        />
      </RadioGroup>
    )
  }
]
