import { Tooltip } from './index.tsx'
import { Button } from '../Button/index.tsx'

export const meta = {
  id: 'tooltip',
  title: 'Tooltip',
  group: 'Overlays',
  pattern: 'Top-layer Popover Manual + Anchor Positioning',
  status: 'stable',
  summary:
    'Non-clipping tooltip rendered in the browser top layer via popover="manual" and CSS Anchor Positioning.',
  tokens: [
    '--panel-solid',
    '--line-strong',
    '--ink',
    '--elev-3',
    '--z-tooltip'
  ],
  keyboard: [
    {
      key: 'Focus',
      action: 'Show anchored tooltip on keyboard focus'
    },
    { key: 'Esc', action: 'Dismiss tooltip immediately' }
  ],
  a11y: [
    'Links trigger to tooltip via aria-describedby.',
    'Escapes overflow: hidden containers without JS coordinate math.'
  ]
}

export const stories = [
  {
    id: 'placements',
    title: 'Four Anchor Placements',
    render: () => (
      <div data-s='row-wrap'>
        <Tooltip
          id='story-tip-top'
          content='Anchored above the trigger'
        >
          <Button
            ghost
            sm
          >
            Top (default)
          </Button>
        </Tooltip>
        <Tooltip
          id='story-tip-bottom'
          bottom
          content='Anchored below the trigger'
        >
          <Button
            ghost
            sm
          >
            Bottom
          </Button>
        </Tooltip>
        <Tooltip
          id='story-tip-start'
          start
          content='Anchored inline-start'
        >
          <Button
            ghost
            sm
          >
            Start
          </Button>
        </Tooltip>
        <Tooltip
          id='story-tip-end'
          end
          content='Anchored inline-end'
        >
          <Button
            ghost
            sm
          >
            End
          </Button>
        </Tooltip>
      </div>
    )
  },
  {
    id: 'unclipped',
    title: 'Escapes overflow: hidden Containers',
    render: () => (
      <div data-s='clip-box'>
        <Tooltip
          id='story-tip-clip-1'
          content='Top-layer tooltip never clips inside overflow: hidden!'
        >
          <Button
            primary
            sm
          >
            Hover inside clip box
          </Button>
        </Tooltip>
        <Tooltip
          id='story-tip-clip-2'
          bottom
          content='Flips cleanly against viewport edges too.'
        >
          <Button
            ghost
            sm
          >
            Focus me too
          </Button>
        </Tooltip>
      </div>
    )
  }
]
