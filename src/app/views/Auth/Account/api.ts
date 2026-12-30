import { sql, transaction } from '#database'
import { upload } from '#uploads'
import { getWorkspaceConfig } from '../../../lib/workspace.ts'
import {
  destroySession,
  getCurrentUser,
  revokeOtherSessions,
  updateUserPassword
} from '../../../lib/auth.ts'

import path from 'node:path'

import type { ActionContext } from '../../../../framework/jsx.ts'

const VALID_PRESENCE = new Set([
  'Active',
  'Deep focus',
  'In a huddle',
  'Away'
])

export type AccountSection =
  | 'profile'
  | 'privacy'
  | 'appearance'
  | 'notifications'
  | 'security'
  | 'data'

export const MAX_NOTE_LENGTH = 120

export const ACCOUNT_SECTIONS: ReadonlyArray<{
  id: AccountSection
  label: string
  description: string
  icon: string
}> = [
  {
    id: 'profile',
    label: 'Profile & card',
    description:
      'Edit how your opt-out compact member card appears across spaces.',
    icon: 'pencil-simple'
  },
  {
    id: 'privacy',
    label: 'Privacy',
    description:
      'Control directory visibility, event guest lists, and quiet defaults.',
    icon: 'eye-slash'
  },
  {
    id: 'appearance',
    label: 'Appearance',
    description:
      'Reading typography, spacing density, and workspace theme shortcut.',
    icon: 'palette'
  },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'Low-noise alerts, digest cadence, and quiet hours.',
    icon: 'bell'
  },
  {
    id: 'security',
    label: 'Security & sessions',
    description: 'Email, password, and signed-in devices.',
    icon: 'sliders-horizontal'
  },
  {
    id: 'data',
    label: 'Data & storage',
    description:
      'Inspect your account contributions and export a JSON copy.',
    icon: 'download-simple'
  }
]

export const TIMEZONES: readonly string[] = [
  'UTC',
  'America/Los_Angeles',
  'America/New_York',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Copenhagen',
  'Europe/Lisbon',
  'Asia/Tbilisi',
  'Asia/Tokyo'
]

export const PRESENCE_OPTIONS: readonly string[] = [
  'Active',
  'Deep focus',
  'In a huddle',
  'Away'
]

export async function updateProfileAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()

  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login' }
    })
  }

  const name = typeof data.name === 'string' ? data.name.trim() : ''
  const bio = typeof data.bio === 'string' ? data.bio.trim() : ''
  const location =
    typeof data.location === 'string' ? data.location.trim() : ''
  const tz = typeof data.tz === 'string' ? data.tz.trim() : user.tz
  const website =
    typeof data.website === 'string' ? data.website.trim() : ''
  const mood = typeof data.mood === 'string' ? data.mood.trim() : ''
  const rawPresence =
    typeof data.presence === 'string'
      ? data.presence.trim()
      : user.presence
  const presence = VALID_PRESENCE.has(rawPresence)
    ? rawPresence
    : user.presence

  if (!name) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/account?error=Name+cannot+be+empty.' }
    })
  }

  await sql`
    UPDATE users
    SET
      name = ${name},
      bio = ${bio},
      location = ${location},
      city = ${location},
      tz = ${tz || 'UTC'},
      website = ${website || null},
      mood = ${mood},
      presence = ${presence}
    WHERE id = ${user.id}
  `

  return new Response(null, {
    status: 303,
    headers: { Location: '/account?saved=profile' }
  })
}

export async function changePasswordAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()

  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login' }
    })
  }

  const currentPassword =
    typeof data.currentPassword === 'string'
      ? data.currentPassword
      : ''
  const newPassword =
    typeof data.newPassword === 'string' ? data.newPassword : ''
  const confirmPassword =
    typeof data.confirmPassword === 'string'
      ? data.confirmPassword
      : ''

  if (newPassword !== confirmPassword) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: '/account?error=New+passwords+do+not+match.'
      }
    })
  }

  const result = await updateUserPassword(
    user.id,
    currentPassword,
    newPassword
  )

  if ('error' in result) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: `/account?error=${encodeURIComponent(result.error)}`
      }
    })
  }

  return new Response(null, {
    status: 303,
    headers: { Location: '/account?saved=password' }
  })
}

export async function revokeOtherSessionsAction(): Promise<Response> {
  const user = await getCurrentUser()

  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login' }
    })
  }

  await revokeOtherSessions(user.id)

  return new Response(null, {
    status: 303,
    headers: { Location: '/account?saved=sessions' }
  })
}

export async function savePrivacyAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()

  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login' }
    })
  }

  const showInDirectory = data.showInDirectory ? 1 : 0
  const showCity = data.showCity ? 1 : 0
  const autoVeilSpoilers = data.autoVeilSpoilers ? 1 : 0
  const readReceipts = data.readReceipts ? 1 : 0

  await sql`
    UPDATE users
    SET
      show_in_directory = ${showInDirectory},
      show_city = ${showCity},
      auto_veil_spoilers = ${autoVeilSpoilers},
      read_receipts = ${readReceipts}
    WHERE id = ${user.id}
  `

  return new Response(null, {
    status: 303,
    headers: { Location: '/account?saved=privacy' }
  })
}

export async function saveNotificationsAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()

  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login' }
    })
  }

  const mentions = data.mentions ? 1 : 0
  const events = data.events ? 1 : 0
  const wiki = data.wiki ? 1 : 0

  await sql`
    UPDATE users
    SET
      notify_mentions = ${mentions},
      notify_events = ${events},
      notify_wiki = ${wiki}
    WHERE id = ${user.id}
  `

  return new Response(null, {
    status: 303,
    headers: { Location: '/account?saved=notifications' }
  })
}

export async function uploadAvatarAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()

  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login' }
    })
  }

  const { config } = await getWorkspaceConfig()
  if (!config.allow_custom_avatars) {
    return new Response(null, {
      status: 303,
      headers: {
        Location:
          '/account?error=Custom+avatar+uploads+are+currently+disabled.'
      }
    })
  }

  const raw = Array.isArray(data.avatar)
    ? data.avatar[0]
    : data.avatar
  if (!(raw instanceof File) || raw.size <= 0) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: '/account?error=Please+choose+an+image+file.'
      }
    })
  }

  const saved = await upload(raw)
  if (!saved || !saved.mimeType.startsWith('image/')) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: '/account?error=Unsupported+or+invalid+image+file.'
      }
    })
  }

  const [, err] = await transaction(async () => {
    await sql`
      INSERT INTO uploads (key, filename, mime_type, size, width, height)
      VALUES (
        ${saved.key},
        ${path.basename(raw.name || 'avatar')},
        ${saved.mimeType},
        ${saved.size},
        ${saved.width ?? null},
        ${saved.height ?? null}
      )
      ON CONFLICT(key) DO NOTHING
    `
    await sql`
      UPDATE users
      SET avatar = ${saved.url}, illustrated = 0
      WHERE id = ${user.id}
    `
  })

  if (err) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/account?error=Could+not+save+avatar.' }
    })
  }

  return new Response(null, {
    status: 303,
    headers: { Location: '/account?saved=avatar' }
  })
}

export async function uploadBannerAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()

  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login' }
    })
  }

  const { config } = await getWorkspaceConfig()
  if (!config.allow_profile_banners) {
    return new Response(null, {
      status: 303,
      headers: {
        Location:
          '/account?error=Profile+banner+uploads+are+currently+disabled.'
      }
    })
  }

  const raw = Array.isArray(data.banner)
    ? data.banner[0]
    : data.banner
  if (!(raw instanceof File) || raw.size <= 0) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: '/account?error=Please+choose+a+banner+image.'
      }
    })
  }

  const saved = await upload(raw)
  if (!saved || !saved.mimeType.startsWith('image/')) {
    return new Response(null, {
      status: 303,
      headers: {
        Location:
          '/account?error=Unsupported+or+invalid+banner+image.'
      }
    })
  }

  const [, err] = await transaction(async () => {
    await sql`
      INSERT INTO uploads (key, filename, mime_type, size, width, height)
      VALUES (
        ${saved.key},
        ${path.basename(raw.name || 'banner')},
        ${saved.mimeType},
        ${saved.size},
        ${saved.width ?? null},
        ${saved.height ?? null}
      )
      ON CONFLICT(key) DO NOTHING
    `
    await sql`
      UPDATE users
      SET banner = ${saved.url}
      WHERE id = ${user.id}
    `
  })

  if (err) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/account?error=Could+not+save+banner.' }
    })
  }

  return new Response(null, {
    status: 303,
    headers: { Location: '/account?saved=banner' }
  })
}

export async function logoutAction(): Promise<Response> {
  await destroySession()

  return new Response(null, {
    status: 303,
    headers: { Location: '/login' }
  })
}
