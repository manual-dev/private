import { Field } from '../Field/index.tsx'
import { Select } from './index.tsx'

export const meta = {
  id: 'select',
  title: 'Select',
  group: 'Forms',
  status: 'stable',
  pattern: 'Select',
  summary:
    'Themed native <select> control preserving OS accessibility, typeahead, and mobile pickers.',
  tokens: [
    '--input-well',
    '--line',
    '--ink',
    '--accent-ring',
    '--del'
  ],
  a11y: [
    'Native <select> semantics with explicit Field label and aria-invalid'
  ],
  keyboard: [
    { key: 'Arrow / Enter', action: 'Open menu and choose option' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Sizes & Invalid',
    render: () => (
      <div data-s='narrow'>
        <div data-s='stack'>
          <Field
            label='Default role'
            htmlFor='sel-role'
          >
            <Select
              id='sel-role'
              value='member'
              options={[
                { value: 'member', label: 'Member' },
                { value: 'moderator', label: 'Moderator' },
                { value: 'admin', label: 'Administrator' }
              ]}
            />
          </Field>
          <Field
            label='Compact density'
            htmlFor='sel-sm'
          >
            <Select
              id='sel-sm'
              sm
              value='7d'
              options={[
                { value: '24h', label: 'Last 24 hours' },
                { value: '7d', label: 'Last 7 days' },
                { value: '30d', label: 'Last 30 days' }
              ]}
            />
          </Field>
          <Field
            label='Region'
            htmlFor='sel-err'
            error='Please pick an active region.'
          >
            <Select
              id='sel-err'
              invalid
              options={[
                { value: '', label: 'Choose a region…' },
                { value: 'eu', label: 'Europe (Frankfurt)' },
                { value: 'us', label: 'US East (Virginia)' }
              ]}
            />
          </Field>
        </div>
      </div>
    )
  }
]
