import { Popover } from './index.tsx'
import { Avatar } from '../Avatar/index.tsx'
import { Badge } from '../Badge/index.tsx'
import { Button } from '../Button/index.tsx'
import { Text } from '../Text/index.tsx'

export const meta = {
  id: 'popover',
  title: 'Popover',
  group: 'Overlays',
  pattern: 'Native Popover API + CSS Anchor Positioning',
  status: 'stable',
  summary:
    'Top-layer anchored overlay using implicit popovertarget anchoring, automatic flip fallbacks, and discrete enter/exit transitions.',
  tokens: [
    '--panel-solid',
    '--line-strong',
    '--elev-3',
    '--r-card',
    '--z-popover'
  ],
  keyboard: [
    {
      key: 'Enter / Space',
      action: 'Toggle popover from trigger button'
    },
    {
      key: 'Esc',
      action: 'Light-dismiss popover and return focus to trigger'
    }
  ],
  a11y: [
    'Native popover="auto" handles top-layer stacking, outside-click dismissal, and Escape handling.'
  ]
}

export const stories = [
  {
    id: 'placements',
    title: 'Native Anchor Placements',
    render: () => (
      <div data-s='row-wrap'>
        <Popover
          id='story-pop-bs'
          triggerLabel='Bottom Start'
        >
          <div data-s='stack-sm'>
            <strong data-s='title'>Anchored bottom-start</strong>
            <p data-s='copy'>
              Positioned natively via CSS Anchor Positioning with zero
              JS coordinate math.
            </p>
          </div>
        </Popover>

        <Popover
          id='story-pop-be'
          end
          triggerLabel='Bottom End'
        >
          <div data-s='stack-sm'>
            <strong data-s='title'>Anchored bottom-end</strong>
            <p data-s='copy'>
              Aligns its inline-end edge with the trigger and flips
              automatically near viewport edges.
            </p>
          </div>
        </Popover>

        <Popover
          id='story-pop-ts'
          top
          triggerLabel='Top Start'
        >
          <div data-s='stack-sm'>
            <strong data-s='title'>Anchored top-start</strong>
            <p data-s='copy'>
              Opens above the trigger with automatic flip-block
              fallback if space is tight.
            </p>
          </div>
        </Popover>

        <Popover
          id='story-pop-te'
          top
          end
          triggerLabel='Top End'
        >
          <div data-s='stack-sm'>
            <strong data-s='title'>Anchored top-end</strong>
            <p data-s='copy'>
              Opens above and aligns inline-end for bottom toolbar
              controls.
            </p>
          </div>
        </Popover>
      </div>
    )
  },
  {
    id: 'profile',
    title: 'Rich Profile Card (Flush)',
    render: () => (
      <Popover
        id='story-pop-profile'
        flush
        triggerLabel='View Member Popover'
      >
        <div data-s='pop-card'>
          <div data-s='pop-head'>
            <Avatar
              alt='Ada Lovelace'
              md
            />
            <div data-s='stack-sm'>
              <strong data-s='title'>Ada Lovelace</strong>
              <Text
                as='span'
                xs
                muted
              >
                @ada · Principal Engineer
              </Text>
            </div>
          </div>
          <div data-s='row-sm'>
            <Badge done>Online</Badge>
            <Badge accent>Maintainer</Badge>
          </div>
          <p data-s='copy'>
            Working on the native top-layer overlay primitives and CSS
            Anchor Positioning.
          </p>
          <div data-s='row'>
            <Button
              primary
              sm
            >
              Message
            </Button>
            <Button
              ghost
              sm
            >
              Profile
            </Button>
          </div>
        </div>
      </Popover>
    )
  }
]
