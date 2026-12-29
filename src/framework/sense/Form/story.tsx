import { Button } from '../Button/index.tsx'
import { Input } from '../Input/index.tsx'
import { Form } from './index.tsx'

export const meta = {
  id: 'form',
  title: 'Form',
  group: 'Forms',
  status: 'stable',
  pattern: 'Form',
  summary: 'Grid-rhythm form wrapper around #ui Form with built-in alert and action slots.',
  tokens: ['--space-3', '--space-4', '--space-5', '--del-soft', '--del'],
  a11y: ['Renders form-level errors with role="alert"', 'Preserves SSR POST and CSRF integration'],
  keyboard: [{ key: 'Enter', action: 'Submit form from single-line inputs' }]
}

export const stories = [
  {
    id: 'default',
    title: 'With Error Slot',
    render: () => (
      <Form
        error='Please review the highlighted fields below.'
        actions={<Button type='submit' variant='primary' size='sm'>Save changes</Button>}
      >
        <div style='display:grid;gap:6px;max-width:340px'>
          <label for='story-form-name' style='color:var(--ink);font-size:13px;font-weight:500'>
            Display name
          </label>
          <Input id='story-form-name' name='name' placeholder='Ada Lovelace' invalid />
        </div>
      </Form>
    )
  }
]
