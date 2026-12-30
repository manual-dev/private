import { Tag } from './index.tsx'

export const meta = {
  id: 'tag',
  title: 'Tag',
  group: 'Status',
  status: 'stable',
  pattern: 'Tag',
  summary:
    'Static category label using bare boolean tone props for topics, roles, and flags.',
  tokens: [
    '--accent-soft',
    '--done-soft',
    '--warn-soft',
    '--del-soft',
    '--row-tint'
  ],
  a11y: ['Keep tag labels short (1-2 words)'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Semantic Tones',
    render: () => (
      <div data-s='row-wrap'>
        <Tag neutral>General</Tag>
        <Tag accent>Design</Tag>
        <Tag done>Approved</Tag>
        <Tag warn>Beta</Tag>
        <Tag del>Deprecated</Tag>
      </div>
    )
  }
]
