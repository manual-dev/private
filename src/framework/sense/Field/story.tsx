import { Field } from './index.tsx'

export const meta = {
  id: 'field',
  title: 'Field',
  group: 'Forms',
  status: 'stable',
  pattern: 'Form Field',
  summary: 'Label, hint, validation error, and live save-state wrapper for form controls.',
  tokens: ['--ink', '--ink-2', '--done', '--del', '--accent'],
  a11y: ['Generates deterministic hint/error IDs and role="alert" / role="status" announcements'],
  keyboard: []
}

export const stories = [
  {
    id: 'states',
    title: 'States',
    render: () => (
      <div style='display:grid;gap:14px;max-width:420px'>
        <Field label='Workspace title' htmlFor='demo-title' hint='Shown in the sidebar and page title.' state='saved'>
          <input id='demo-title' type='text' value='Northwind' style='padding:8px 10px;border:1px solid var(--line);border-radius:9px;background:var(--input-well);color:var(--ink)' />
        </Field>
        <Field label='Subdomain' htmlFor='demo-sub' error='Only lowercase letters, numbers, and hyphens are allowed.'>
          <input id='demo-sub' type='text' value='Bad!' aria-invalid='true' style='padding:8px 10px;border:1px solid var(--del);border-radius:9px;background:var(--input-well);color:var(--ink)' />
        </Field>
      </div>
    )
  }
]
