import { Disclosure } from './index.tsx'

export const meta = {
  id: 'disclosure',
  title: 'Disclosure',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Disclosure',
  summary: 'Native <details>/<summary> collapsible working without JS.',
  tokens: ['--line-hair', '--ink', '--ink-2', '--ink-3', '--del'],
  a11y: ['Full native keyboard and SSR support via <details>'],
  keyboard: [{ key: 'Enter / Space', action: 'Expand or collapse section' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default & Danger',
    render: () => (
      <div style='display:grid;gap:12px;max-width:480px'>
        <Disclosure summary='Advanced options' meta='3 settings'>
          <p style='margin:0'>Additional configuration fields render here.</p>
        </Disclosure>
        <Disclosure summary='Danger zone' danger>
          <p style='margin:0'>Destructive actions stay collapsed until opened intentionally.</p>
        </Disclosure>
      </div>
    )
  }
]
