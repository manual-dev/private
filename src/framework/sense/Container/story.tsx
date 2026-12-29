import { Container } from './index.tsx'

export const meta = {
  id: 'container',
  title: 'Container',
  group: 'Layout',
  status: 'stable',
  pattern: 'Structural',
  summary: 'CSS Container Queries inline-size containment host.',
  tokens: [],
  a11y: ['Enables component-level responsive reflow inside split panes'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => <Container>Container query host</Container>
  }
]
