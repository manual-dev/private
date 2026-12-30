import { Caption } from './index.tsx'

export const meta = {
  id: 'caption',
  title: 'Caption',
  group: 'Typography',
  status: 'stable',
  pattern: 'Text',
  summary: 'Compact 11.5px helper or figure caption.',
  tokens: [
    '--text-xs',
    '--ink-2',
    '--ink-3',
    '--warn',
    '--del',
    '--done'
  ],
  a11y: ['Supports figcaption for semantic figure descriptions'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Caption>Updated 4 minutes ago · 3 changes pending</Caption>
    )
  }
]
