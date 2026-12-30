import * as browser from './browser.ts'
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader
} from './index.tsx'
import { Button } from '../Button/index.tsx'
import { Field } from '../Field/index.tsx'
import { Input } from '../Input/index.tsx'
import { Select } from '../Select/index.tsx'
import { Switch } from '../Switch/index.tsx'
import { Text } from '../Text/index.tsx'

export const meta = {
  id: 'dialog',
  title: 'Dialog',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Native <dialog> + closedby="any"',
  summary:
    'Top-layer modal dialog with smooth allow-discrete enter/exit transitions, backdrop blur, and co-located Header, Body, Footer, Sheet, Drawer, and AlertDialog parts.',
  tokens: [
    '--panel-solid',
    '--line-strong',
    '--line-hair',
    '--elev-4',
    '--scrim-bg',
    '--z-dialog'
  ],
  a11y: [
    'Requires labelledBy linking to DialogHeader titleId',
    'Uses native showModal() top-layer & inert background',
    'Uses closedby="any" for native Escape & outside-click dismissal'
  ],
  keyboard: [
    { key: 'Escape', action: 'Close dialog and restore focus' },
    { key: 'Tab', action: 'Cycle focus within modal' }
  ]
}

export const stories = [
  {
    id: 'interactive',
    title: 'Sizes & Form Dialog',
    render: () => (
      <div data-s='row-wrap'>
        <Button
          primary
          data-dialog-target='story-dialog-form'
          onclick={browser.openDialogFromTrigger}
        >
          Open form dialog (md)
        </Button>
        <Button
          ghost
          data-dialog-target='story-dialog-sm'
          onclick={browser.openDialogFromTrigger}
        >
          Open compact (sm)
        </Button>
        <Button
          subtle
          data-dialog-target='story-dialog-lg'
          onclick={browser.openDialogFromTrigger}
        >
          Open wide (lg)
        </Button>

        <Dialog
          id='story-dialog-form'
          md
          fullscreenSm
          labelledBy='story-dialog-form-title'
        >
          <DialogHeader
            titleId='story-dialog-form-title'
            title='Create channel'
            description='Start a focused conversation space for your team.'
          />
          <DialogBody>
            <div data-s='stack'>
              <Field
                label='Channel name'
                htmlFor='story-ch-name'
                hint='Lowercase letters, numbers, and hyphens only.'
                required
              >
                <Input
                  id='story-ch-name'
                  placeholder='design-systems'
                />
              </Field>
              <Field
                label='Visibility'
                htmlFor='story-ch-vis'
              >
                <Select
                  id='story-ch-vis'
                  value='public'
                  options={[
                    {
                      value: 'public',
                      label: 'Public — anyone can join'
                    },
                    {
                      value: 'private',
                      label: 'Private — invite only'
                    }
                  ]}
                />
              </Field>
              <Switch
                id='story-ch-pin'
                label='Pin to sidebar for new members'
                checked
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button
              ghost
              onclick={browser.handleDialogCloseButton}
            >
              Cancel
            </Button>
            <Button
              primary
              onclick={browser.handleDialogCloseButton}
            >
              Create channel
            </Button>
          </DialogFooter>
        </Dialog>

        <Dialog
          id='story-dialog-sm'
          sm
          labelledBy='story-dialog-sm-title'
        >
          <DialogHeader
            titleId='story-dialog-sm-title'
            title='Rename workspace'
          />
          <DialogBody>
            <Field
              label='Workspace name'
              htmlFor='story-ws-name'
            >
              <Input
                id='story-ws-name'
                value='Northwind Studio'
              />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button
              ghost
              sm
              onclick={browser.handleDialogCloseButton}
            >
              Cancel
            </Button>
            <Button
              primary
              sm
              onclick={browser.handleDialogCloseButton}
            >
              Save
            </Button>
          </DialogFooter>
        </Dialog>

        <Dialog
          id='story-dialog-lg'
          lg
          labelledBy='story-dialog-lg-title'
        >
          <DialogHeader
            titleId='story-dialog-lg-title'
            title='Release notes preview'
            description='Wide modal suited for previews, tables, and multi-column forms.'
          />
          <DialogBody>
            <div data-s='stack'>
              <Text
                sm
                muted
              >
                Overlays now run entirely on native top-layer APIs:
                Popover API with implicit CSS Anchor Positioning for
                menus, popovers, and tooltips, and native
                &lt;dialog&gt; with closedby=&quot;any&quot; and
                discrete transitions for modals, sheets, and drawers.
              </Text>
              <div data-s='panel-box'>
                Zero manual getBoundingClientRect() coordinate math.
              </div>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button
              ghost
              onclick={browser.handleDialogCloseButton}
            >
              Close
            </Button>
          </DialogFooter>
        </Dialog>
      </div>
    )
  }
]
