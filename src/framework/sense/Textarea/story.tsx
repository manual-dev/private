import { Field } from '../Field/index.tsx'
import { Textarea } from './index.tsx'

export const meta = {
  id: 'textarea',
  title: 'Textarea',
  group: 'Forms',
  status: 'stable',
  pattern: 'Textarea',
  summary:
    'Multi-line native text input with themed focus ring, resize handle, and validation states.',
  tokens: [
    '--input-well',
    '--line',
    '--accent-ring',
    '--del',
    '--ink'
  ],
  a11y: [
    'Associate with a Field label and display remaining length or error hint'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Standard & Invalid',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <Field
            label='Release summary'
            htmlFor='ta-bio'
            hint='Supports plain Markdown.'
          >
            <Textarea
              id='ta-bio'
              rows={3}
              placeholder='Summarize what changed in this update…'
            />
          </Field>
          <Field
            label='Moderation reason'
            htmlFor='ta-err'
            error='Please include at least 10 characters.'
          >
            <Textarea
              id='ta-err'
              rows={2}
              value='Spam'
              invalid
            />
          </Field>
        </div>
      </div>
    )
  }
]
