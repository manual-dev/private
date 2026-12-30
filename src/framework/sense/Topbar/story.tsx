import { Button } from '../Button/index.tsx'
import { IconButton } from '../IconButton/index.tsx'
import { Text } from '../Text/index.tsx'
import { Topbar } from './index.tsx'

export const meta = {
  id: 'topbar',
  title: 'Topbar',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Header',
  summary:
    'Three-slot header strip with start, center, and end regions matching WindowHeader proportions.',
  tokens: ['--bar-bg', '--line-hair', '--ink', '--space-3'],
  a11y: [
    'Keep actions focused and ensure mobile touch targets stay 44px'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Bordered Header Bar',
    render: () => (
      <div data-s='wide'>
        <Topbar
          bordered
          start={
            <Text
              sm
              semibold
            >
              Members
            </Text>
          }
          center={
            <Text
              muted
              xs
            >
              1,284 total
            </Text>
          }
          end={
            <div data-s='row-sm'>
              <IconButton
                icon='magnifying-glass'
                ariaLabel='Search members'
                ghost
                sm
              />
              <Button
                primary
                sm
              >
                Invite
              </Button>
            </div>
          }
        />
      </div>
    )
  }
]
