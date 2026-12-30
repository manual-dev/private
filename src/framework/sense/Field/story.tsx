import { Input } from '../Input/index.tsx'
import { Field } from './index.tsx'

export const meta = {
  id: 'field',
  title: 'Field',
  group: 'Forms',
  status: 'stable',
  pattern: 'Form Field',
  summary:
    'Label, hint, validation error, and live save-state wrapper for form controls.',
  tokens: ['--ink', '--ink-2', '--done', '--del', '--accent'],
  a11y: [
    'Generates deterministic hint/error IDs and role="alert" / role="status" announcements'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'states',
    title: 'Validation & Save States',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <Field
            label='Workspace title'
            htmlFor='demo-title'
            hint='Shown in the sidebar and browser title.'
            saved
          >
            <Input
              id='demo-title'
              value='Northwind Studio'
            />
          </Field>
          <Field
            label='Display handle'
            htmlFor='demo-handle'
            hint='Syncing availability…'
            saving
          >
            <Input
              id='demo-handle'
              value='northwind'
            />
          </Field>
          <Field
            label='Subdomain'
            htmlFor='demo-sub'
            error='Only lowercase letters, numbers, and hyphens are allowed.'
            required
          >
            <Input
              id='demo-sub'
              value='Bad Subdomain!'
              invalid
            />
          </Field>
        </div>
      </div>
    )
  }
]
