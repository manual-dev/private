import { SectionHead } from './index.tsx'

export const meta = {
  id: 'section-head',
  title: 'SectionHead',
  group: 'Layout',
  status: 'stable',
  pattern: 'Heading',
  summary:
    'Flush-left, iconless section heading with hairline rule and optional trailing action.',
  tokens: [
    '--ink',
    '--ink-2',
    '--line-hair',
    '--text-md',
    '--text-sm'
  ],
  a11y: [
    'Supports semantic h2/h3/h4 heading level and titleId for aria-labelledby'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'With Description',
    render: () => (
      <SectionHead
        title='Workspace Access'
        description='Control who can register and browse public boards.'
      />
    )
  }
]
