import { Avatar } from '../Avatar/index.tsx'
import { Text } from '../Text/index.tsx'
import { AvatarBadge } from './index.tsx'

export const meta = {
  id: 'avatar-badge',
  title: 'AvatarBadge',
  group: 'Identity',
  status: 'stable',
  pattern: 'Presence',
  summary:
    'Positioned presence indicator dot anchored to an Avatar corner using boolean state props.',
  tokens: ['--done', '--warn', '--del', '--ink-3', '--panel-bg'],
  a11y: ['Uses role="img" with label when presence is meaningful'],
  keyboard: []
}

export const stories = [
  {
    id: 'states',
    title: 'Presence States',
    render: () => (
      <div data-s='row-lg'>
        <div data-s='stack-sm'>
          <Avatar
            md
            alt='Ada Lovelace'
            badge={
              <AvatarBadge
                online
                label='Online'
              />
            }
          />
          <Text
            muted
            xs
          >
            Online
          </Text>
        </div>
        <div data-s='stack-sm'>
          <Avatar
            md
            alt='Grace Hopper'
            badge={
              <AvatarBadge
                away
                label='Away'
              />
            }
          />
          <Text
            muted
            xs
          >
            Away
          </Text>
        </div>
        <div data-s='stack-sm'>
          <Avatar
            md
            alt='Alan Turing'
            badge={
              <AvatarBadge
                busy
                label='Busy'
              />
            }
          />
          <Text
            muted
            xs
          >
            Busy
          </Text>
        </div>
        <div data-s='stack-sm'>
          <Avatar
            md
            alt='Linus Torvalds'
            badge={
              <AvatarBadge
                offline
                label='Offline'
              />
            }
          />
          <Text
            muted
            xs
          >
            Offline
          </Text>
        </div>
      </div>
    )
  }
]
