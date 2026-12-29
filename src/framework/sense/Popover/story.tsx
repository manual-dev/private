import { Popover } from './index.tsx'

export const meta = {
  id: 'popover',
  title: 'Popover',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Popover',
  summary: 'Native popover="auto" floating panel with light dismiss and Escape handling.',
  tokens: ['--panel-solid', '--line-strong', '--elev-3', '--z-popover'],
  a11y: ['Uses native Popover API with automatic Escape and outside-click dismiss'],
  keyboard: [{ key: 'Escape', action: 'Close open popover' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Popover id='story-popover' triggerLabel='Open popover'>
        <p style='margin:0;font-size:13px;color:var(--ink)'>Native popover surface with theme elevation.</p>
      </Popover>
    )
  }
]
