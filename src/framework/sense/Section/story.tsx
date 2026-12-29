import { Section } from './index.tsx'

export const meta = {
  id: 'section',
  title: 'Section',
  group: 'Layout',
  status: 'stable',
  pattern: 'Region',
  summary: 'Semantic <section> open-canvas block with consistent vertical rhythm.',
  tokens: ['--space-2', '--space-3', '--space-4', '--space-5', '--space-6'],
  a11y: ['Pair with aria-labelledby pointing to a SectionHead heading'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default Section',
    render: () => <Section gap={3}><p>First block</p><p>Second block</p></Section>
  }
]
