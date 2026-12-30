import { AvatarBadge } from '../AvatarBadge/index.tsx'
import { Avatar } from './index.tsx'

export const meta = {
  id: 'avatar',
  title: 'Avatar',
  group: 'Identity',
  status: 'stable',
  pattern: 'Image / Fallback',
  summary:
    'User avatar wrapping #ui Avatar with deterministic initials fallback, boolean sizes, and presence badge slot.',
  tokens: [
    '--surface',
    '--line-strong',
    '--accent-soft',
    '--accent-ink'
  ],
  a11y: [
    'Derives accessible role="img" and aria-label from alt on fallback initials'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'sizes',
    title: 'Sizes',
    render: () => (
      <div data-s='row-lg'>
        <Avatar
          xs
          alt='Ada Lovelace'
        />
        <Avatar
          sm
          alt='Ada Lovelace'
        />
        <Avatar
          md
          alt='Ada Lovelace'
        />
        <Avatar
          lg
          alt='Ada Lovelace'
        />
        <Avatar
          xl
          alt='Ada Lovelace'
        />
      </div>
    )
  },
  {
    id: 'variants',
    title: 'Rounded & Presence Badges',
    render: () => (
      <div data-s='row-lg'>
        <Avatar
          lg
          alt='Grace Hopper'
          badge={
            <AvatarBadge
              online
              label='Online'
            />
          }
        />
        <Avatar
          lg
          alt='Alan Turing'
          badge={
            <AvatarBadge
              away
              label='Away'
            />
          }
        />
        <Avatar
          lg
          alt='Margaret Hamilton'
          rounded
          badge={
            <AvatarBadge
              busy
              label='Busy'
            />
          }
        />
        <Avatar
          lg
          alt='Katherine Johnson'
          rounded
          badge={
            <AvatarBadge
              offline
              label='Offline'
            />
          }
        />
      </div>
    )
  }
]
