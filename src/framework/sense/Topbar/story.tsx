import { Topbar } from './index.tsx'

export const meta = {
  id: 'topbar',
  title: 'Topbar',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Banner / Header',
  summary: 'Sticky 52px header bar dividing start, center, and end slots.',
  tokens: ['--bar-h', '--bar-bg', '--line-hair', '--z-sticky'],
  a11y: ['Renders semantic <header> element'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Topbar
        sticky={false}
        start={<strong style='color:var(--ink);font-size:14px'>Members</strong>}
        end={<button type='button'>Invite</button>}
      />
    )
  }
]
