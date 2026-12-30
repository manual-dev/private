import { Accordion } from './index.tsx'

export const meta = {
  id: 'accordion',
  title: 'Accordion',
  group: 'Disclosure',
  status: 'stable',
  pattern: 'Accordion',
  summary:
    'Mutually exclusive disclosure stack built on native <details name> with zero client JS.',
  tokens: ['--line-hair', '--ink', '--ink-2', '--accent'],
  a11y: [
    'Native <details name> links sections into an exclusive group',
    'Full keyboard Enter/Space toggle'
  ],
  keyboard: [
    { key: 'Enter / Space', action: 'Expand or collapse section' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Exclusive Group',
    render: () => (
      <div data-s='wide'>
        <Accordion>
          <details
            name='sense-acc-demo'
            data-s='acc-item'
            open
          >
            <summary data-s='acc-summary'>
              How do themes preserve contrast?
            </summary>
            <p data-s='acc-body'>
              Every theme defines all 37 semantic tokens and is
              automatically verified for WCAG 2.2 AA contrast across
              primary text, secondary text, and filled button pairs.
            </p>
          </details>
          <details
            name='sense-acc-demo'
            data-s='acc-item'
          >
            <summary data-s='acc-summary'>
              Why native details instead of JS state?
            </summary>
            <p data-s='acc-body'>
              Using the native HTML name attribute lets browsers
              coordinate exclusive expansion, in-page find matches,
              and screen reader announcements with zero hydration
              cost.
            </p>
          </details>
          <details
            name='sense-acc-demo'
            data-s='acc-item'
          >
            <summary data-s='acc-summary'>
              Can multiple groups live on one page?
            </summary>
            <p data-s='acc-body'>
              Yes. Give each Accordion its own distinct name attribute
              on child details elements so groups operate
              independently.
            </p>
          </details>
        </Accordion>
      </div>
    )
  }
]
