import { SkipLink } from './index.tsx'

export const meta = {
  id: 'skip-link',
  title: 'SkipLink',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Link',
  summary:
    'Focus-revealed keyboard bypass link jumping straight to the main landmark.',
  tokens: ['--btn-bg', '--btn-fg', '--z-toast', '--elev-3'],
  a11y: ['Satisfies WCAG 2.4.1 Bypass Blocks'],
  keyboard: [
    { key: 'Tab', action: 'Reveals skip link at top-start corner' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Focus to Reveal',
    render: () => (
      <p>
        Press Tab on this page to reveal the skip link.{' '}
        <SkipLink href='#sense-stage' />
      </p>
    )
  }
]
