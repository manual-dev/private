import { Accordion } from './index.tsx'

export const meta = {
  id: 'accordion',
  title: 'Accordion',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Accordion',
  summary: 'Hairline-collapsed stack of native <details> disclosures (use name for exclusive groups).',
  tokens: ['--line-hair'],
  a11y: ['Supports native HTML name attribute for mutually exclusive sections'],
  keyboard: [{ key: 'Enter / Space', action: 'Toggle focused panel' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Exclusive Group',
    render: () => (
      <Accordion>
        <details name='story-acc' open style='padding:10px 0;border-block:1px solid var(--line-hair);color:var(--ink)'>
          <summary style='cursor:pointer;font-weight:500'>First section</summary>
          <p style='margin:8px 0 0;color:var(--ink-2);font-size:13px'>Content for section one.</p>
        </details>
        <details name='story-acc' style='padding:10px 0;border-block-end:1px solid var(--line-hair);color:var(--ink)'>
          <summary style='cursor:pointer;font-weight:500'>Second section</summary>
          <p style='margin:8px 0 0;color:var(--ink-2);font-size:13px'>Content for section two.</p>
        </details>
      </Accordion>
    )
  }
]
