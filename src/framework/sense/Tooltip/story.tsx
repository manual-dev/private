import { Tooltip } from './index.tsx'

export const meta = {
  id: 'tooltip',
  title: 'Tooltip',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Tooltip',
  summary: 'Accessible floating hint wired with role="tooltip" and aria-describedby.',
  tokens: ['--panel-solid', '--line-strong', '--elev-3', '--z-tooltip'],
  a11y: ['Never hide essential instructions solely inside a tooltip'],
  keyboard: [{ key: 'Focus', action: 'Reveals tooltip on hover or keyboard focus' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='padding-block:28px'>
        <Tooltip id='story-tip' content='Copy permalink'>
          <button type='button'>Hover or focus me</button>
        </Tooltip>
      </div>
    )
  }
]
