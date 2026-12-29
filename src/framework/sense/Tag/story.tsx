import { Tag } from './index.tsx'

export const meta = {
  id: 'tag',
  title: 'Tag',
  group: 'Data',
  status: 'stable',
  pattern: 'Text',
  summary: 'Restrained non-interactive label pill for roles, categories, and exceptions.',
  tokens: ['--row-tint', '--line-hair', '--accent-soft', '--done-soft', '--del-soft', '--warn'],
  a11y: ['Use sparingly so exceptions remain visually salient'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Tones',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content'>
        <Tag>Member</Tag>
        <Tag tone='accent'>Admin</Tag>
        <Tag tone='done'>Verified</Tag>
        <Tag tone='warn'>Pending</Tag>
        <Tag tone='del'>Suspended</Tag>
      </div>
    )
  }
]
