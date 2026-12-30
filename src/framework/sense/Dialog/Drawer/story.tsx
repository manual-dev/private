import * as browser from './browser.ts'
import { Drawer } from './index.tsx'
import { Button } from '../../Button/index.tsx'
import { Checkbox } from '../../Checkbox/index.tsx'
import { Select } from '../../Select/index.tsx'
import { Text } from '../../Text/index.tsx'

export const meta = {
  id: 'drawer',
  title: 'Drawer',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Native <dialog> Side Drawer',
  summary:
    'Side-sliding native <dialog> panel co-located under Dialog and anchored logically to start or end with discrete transitions.',
  tokens: [
    '--z-drawer',
    '--panel-solid',
    '--line-strong',
    '--elev-4',
    '--scrim-bg'
  ],
  a11y: [
    'Logical start/end anchoring flips automatically in RTL',
    'Restores focus to trigger on dismiss'
  ],
  keyboard: [
    { key: 'Escape', action: 'Close drawer and restore focus' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'End & Start Drawers',
    render: () => (
      <div data-s='row'>
        <Button
          ghost
          data-dialog-target='story-drawer-end'
          onclick={browser.openDrawer}
        >
          Open end drawer (Filters)
        </Button>
        <Button
          subtle
          data-dialog-target='story-drawer-start'
          onclick={browser.openDrawer}
        >
          Open start drawer (Nav)
        </Button>
        <Drawer
          id='story-drawer-end'
          labelledBy='story-drawer-end-title'
          title='Filters'
          end
        >
          <div data-s='stack'>
            <Text
              sm
              muted
            >
              Anchored to inline-end so it flips cleanly to the
              opposite edge in RTL mode.
            </Text>
            <Checkbox
              id='dr-f-1'
              label='Stable components only'
              checked
            />
            <Checkbox
              id='dr-f-2'
              label='Includes browser JS'
            />
            <Checkbox
              id='dr-f-3'
              label='Has co-located subparts'
            />
            <Select
              ariaLabel='Sort order'
              value='name'
              options={[
                { value: 'name', label: 'Sort by name' },
                { value: 'group', label: 'Sort by group' }
              ]}
            />
            <div data-s='row'>
              <Button
                primary
                sm
                onclick={browser.closeDrawer}
              >
                Apply filters
              </Button>
              <Button
                ghost
                sm
                onclick={browser.closeDrawer}
              >
                Reset
              </Button>
            </div>
          </div>
        </Drawer>
        <Drawer
          id='story-drawer-start'
          labelledBy='story-drawer-start-title'
          title='Navigation'
          start
        >
          <div data-s='stack'>
            <Text
              sm
              muted
            >
              Anchored to inline-start for secondary drawers and
              mobile navigation.
            </Text>
            <Button
              ghost
              fullWidth
              href='/sense'
              onclick={browser.closeDrawer}
            >
              Catalog
            </Button>
            <Button
              ghost
              fullWidth
              href='/sense/tokens'
              onclick={browser.closeDrawer}
            >
              Tokens & Layers
            </Button>
            <Button
              ghost
              fullWidth
              href='/sense/matrix'
              onclick={browser.closeDrawer}
            >
              Theme Matrix
            </Button>
          </div>
        </Drawer>
      </div>
    )
  }
]
