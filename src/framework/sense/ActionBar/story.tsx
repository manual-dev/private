import { ActionBar } from './index.tsx'

export const meta = {
  id: 'action-bar',
  title: 'ActionBar',
  group: 'Actions',
  status: 'stable',
  pattern: 'Toolbar',
  summary: 'Quiet horizontal action bar splitting start and end controls.',
  tokens: ['--space-2', '--space-3', '--line-hair'],
  a11y: ['Sets role="toolbar" when ariaLabel is provided'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <ActionBar
        bordered
        start={<span style='color:var(--ink-2);font-size:12.5px'>3 selected</span>}
        end={<button type='button'>Archive</button>}
      />
    )
  }
]
