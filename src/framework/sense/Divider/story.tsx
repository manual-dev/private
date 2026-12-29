import { Divider } from './index.tsx'

export const meta = {
  id: 'divider',
  title: 'Divider',
  group: 'Layout',
  status: 'stable',
  pattern: 'Separator',
  summary: 'Semantic <hr> hairline rule in faint, hair, and strong ink tones.',
  tokens: ['--line-hair', '--line-faint', '--line-strong'],
  a11y: ['Uses native <hr> with aria-orientation for vertical rules'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Tones',
    render: () => (
      <div style='display:grid;gap:12px'>
        <Divider tone='faint' />
        <Divider tone='hair' />
        <Divider tone='strong' />
      </div>
    )
  }
]
