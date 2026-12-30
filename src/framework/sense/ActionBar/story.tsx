import { Button } from '../Button/index.tsx'
import { Text } from '../Text/index.tsx'
import { ActionBar } from './index.tsx'

export const meta = {
  id: 'action-bar',
  title: 'ActionBar',
  group: 'Actions',
  status: 'stable',
  pattern: 'Toolbar',
  summary:
    'Horizontal split action bar with start and end slots for form footers, editors, and toolbars.',
  tokens: ['--line-hair', '--space-2', '--space-3'],
  a11y: ['Applies role="toolbar" when ariaLabel is provided'],
  keyboard: [
    { key: 'Tab', action: 'Move focus between toolbar actions' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Editor Footer',
    render: () => (
      <div data-s='wide'>
        <ActionBar
          bordered
          ariaLabel='Draft actions'
          start={
            <Text
              muted
              xs
            >
              Autosaved 12 seconds ago
            </Text>
          }
          end={
            <div data-s='row-sm'>
              <Button
                ghost
                sm
              >
                Discard
              </Button>
              <Button
                primary
                sm
              >
                Publish post
              </Button>
            </div>
          }
        />
      </div>
    )
  },
  {
    id: 'bulk',
    title: 'Bulk Selection Bar',
    render: () => (
      <div data-s='wide'>
        <ActionBar
          bordered
          ariaLabel='Bulk selection actions'
          start={
            <Text
              sm
              semibold
            >
              3 threads selected
            </Text>
          }
          end={
            <div data-s='row-sm'>
              <Button
                subtle
                sm
              >
                Archive
              </Button>
              <Button
                danger
                sm
              >
                Delete
              </Button>
            </div>
          }
        />
      </div>
    )
  }
]
