import { Avatar } from '#sense'
import * as css from './style.css'

export interface UserCardUser {
  id: string
  name: string
  handle?: string
  role?: string | null
  avatar: string
  banner?: string
  bio?: string
  mood?: string
  location?: string
  joined?: string
  presence?: string
}

export interface UserCardProps {
  user: UserCardUser
  profileHref?: string
}

export function UserCard({ user, profileHref }: UserCardProps) {
  const href = profileHref ?? `/u/${encodeURIComponent(user.id)}`
  const description = user.bio || user.mood || ''
  const metaParts: string[] = []
  if (user.location) {
    metaParts.push(user.location)
  }
  if (user.joined) {
    metaParts.push(`Joined ${user.joined}`)
  }

  return (
    <div class={css.card}>
      <div
        class={css.banner}
        style={
          user.banner
            ? `background-image:url(${user.banner})`
            : undefined
        }
      />
      <div class={css.body}>
        <div class={css.top}>
          <Avatar
            src={user.avatar}
            alt={user.name}
            lg
            class={css.portrait}
          />
          <div class={css.id}>
            <strong>{user.name}</strong>
            <span>
              {[user.handle, user.role].filter(Boolean).join(' · ')}
            </span>
          </div>
        </div>

        {description ? <p class={css.bio}>{description}</p> : null}

        {metaParts.length > 0 ? (
          <div class={css.meta}>
            {metaParts.map((part, idx) => (
              <>
                {idx > 0 ? <span aria-hidden='true'>·</span> : null}
                <span>{part}</span>
              </>
            ))}
          </div>
        ) : null}

        <div class={css.foot}>
          {user.presence ? (
            <span class={css.statusDot}>{user.presence}</span>
          ) : (
            <span>Member</span>
          )}
          <a
            href={href}
            class={css.profileLink}
          >
            View profile
          </a>
        </div>
      </div>
    </div>
  )
}

export interface UserAvatarButtonProps {
  user: UserCardUser
  size?: number
  class?: string
  profileHref?: string
}

let cardCounter = 0

export function UserAvatarButton({
  user,
  size = 34,
  class: className,
  profileHref
}: UserAvatarButtonProps) {
  cardCounter = (cardCounter + 1) % 1_000_000
  const popoverId = `uc-${user.id}-${cardCounter}`

  return (
    <>
      <button
        type='button'
        class={css.trigger}
        style={`anchor-name:--${popoverId}`}
        popovertarget={popoverId}
        aria-label={`View ${user.name}`}
      >
        <Avatar
          src={user.avatar}
          alt={user.name}
          xs={size <= 24}
          sm={size > 24 && size <= 32}
          md={size > 32 && size <= 40}
          lg={size > 40}
          class={className}
        />
      </button>
      <div
        id={popoverId}
        popover='auto'
        class={css.popover}
        style={`position-anchor:--${popoverId}`}
      >
        <UserCard
          user={user}
          profileHref={profileHref}
        />
      </div>
    </>
  )
}

export default UserCard
