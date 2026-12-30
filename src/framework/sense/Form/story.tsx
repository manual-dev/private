import { Button } from '../Button/index.tsx'
import { Field } from '../Field/index.tsx'
import { Input } from '../Input/index.tsx'
import { Form } from './index.tsx'

export const meta = {
  id: 'form',
  title: 'Form',
  group: 'Forms',
  status: 'stable',
  pattern: 'Form',
  summary:
    'Grid-rhythm form wrapper around #ui Form with built-in alert and action slots.',
  tokens: [
    '--space-3',
    '--space-4',
    '--space-5',
    '--del-soft',
    '--del'
  ],
  a11y: [
    'Renders form-level errors with role="alert"',
    'Preserves SSR POST and CSRF integration'
  ],
  keyboard: [
    { key: 'Enter', action: 'Submit form from single-line inputs' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'With Error Slot',
    render: () => (
      <div data-s='mid'>
        <Form
          error='Please review the highlighted fields below.'
          actions={
            <div data-s='row-sm'>
              <Button
                ghost
                sm
              >
                Cancel
              </Button>
              <Button
                type='submit'
                primary
                sm
              >
                Save changes
              </Button>
            </div>
          }
        >
          <Field
            label='Display name'
            htmlFor='story-form-name'
            error='Display name is required.'
          >
            <Input
              id='story-form-name'
              name='name'
              placeholder='Ada Lovelace'
              invalid
            />
          </Field>
          <Field
            label='Email address'
            htmlFor='story-form-email'
            hint='Used for account recovery.'
          >
            <Input
              id='story-form-email'
              name='email'
              type='email'
              placeholder='ada@example.com'
            />
          </Field>
        </Form>
      </div>
    )
  }
]
