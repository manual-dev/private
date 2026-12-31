import { RecordId, db } from '#db'
import { upload } from '#uploads'
import {
  destroySession,
  getCurrentUser,
  revokeOtherSessions,
  updateUserPassword
} from '../../../lib/auth.ts'
import { getWorkspaceConfig } from '../../../lib/workspace.ts'
import { isSafeUrl } from '../../Admin/shared/audit.ts'

import path from 'node:path'

import type { ActionContext } from '../../../../framework/jsx.ts'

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

function redirect(url: string): Response {
  return new Response(null, {
    status: 303,
    headers: { Location: url }
  })
}

export async function updateProfileAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()
  if (!user) return redirect('/login')

  const name = typeof data.name === 'string' ? data.name.trim() : ''
  const bio = typeof data.bio === 'string' ? data.bio.trim() : ''
  const location =
    typeof data.location === 'string' ? data.location.trim() : ''
  const tz = typeof data.tz === 'string' ? data.tz.trim() : user.tz
  const website =
    typeof data.website === 'string' ? data.website.trim() : ''
  const mood = typeof data.mood === 'string' ? data.mood.trim() : ''
  const presence =
    typeof data.presence === 'string' && PRESENCE_OPTIONS.includes(data.presence.trim())
      ? data.presence.trim()
      : user.presence

  if (!name) {
    return redirect('/account?error=Name+cannot+be+empty.')
  }
  if (website && !isSafeUrl(website)) {
    return redirect('/account?error=Website+URL+must+use+http+or+https.')
  }

  const meRec = new RecordId('user', user.id)
  try {
    await db
      .update('user')
      .where((u) => u.id.eq(meRec))
      .merge({
        name,
        bio,
        location,
        tz: tz || 'UTC',
        website: website || undefined,
        mood,
        presence
      })
  } catch {
    return redirect('/account?error=Please+check+your+profile+fields.')
  }

  return redirect('/account?saved=profile')
}

export async function changePasswordAction({
  data
}: ActionContext): Promise<Response> {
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
    return redirect('/account?error=New+passwords+do+not+match.')
  }

  const result = await updateUserPassword(currentPassword, newPassword)
  if ('error' in result) {
    return redirect(`/account?error=${encodeURIComponent(result.error)}`)
  }

  return redirect('/account?saved=password')
}

export async function revokeOtherSessionsAction(): Promise<Response> {
  await revokeOtherSessions()
  return redirect('/account?saved=sessions')
}

export async function savePrivacyAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()
  if (!user) return redirect('/login')
  const meRec = new RecordId('user', user.id)
  await db
    .update('user')
    .where((u) => u.id.eq(meRec))
    .merge({
      show_in_directory: Boolean(data.showInDirectory),
      show_city: Boolean(data.showCity),
      auto_veil_spoilers: Boolean(data.autoVeilSpoilers),
      read_receipts: Boolean(data.readReceipts)
    })

  return redirect('/account?saved=privacy')
}

export async function saveNotificationsAction({
  data
}: ActionContext): Promise<Response> {
  const user = await getCurrentUser()
  if (!user) return redirect('/login')
  const meRec = new RecordId('user', user.id)
  await db
    .update('user')
    .where((u) => u.id.eq(meRec))
    .merge({
      notify_mentions: Boolean(data.mentions),
      notify_events: Boolean(data.events),
      notify_wiki: Boolean(data.wiki)
    })

  return redirect('/account?saved=notifications')
}

export async function uploadAvatarAction({
  data
}: ActionContext): Promise<Response> {
  const { config } = await getWorkspaceConfig()
  if (!config.allow_custom_avatars) {
    return redirect(
      '/account?error=Custom+avatar+uploads+are+currently+disabled.'
    )
  }

  const raw = Array.isArray(data.avatar) ? data.avatar[0] : data.avatar
  if (!(raw instanceof File) || raw.size <= 0) {
    return redirect('/account?error=Please+choose+an+image+file.')
  }

  const saved = await upload(raw)
  if (!saved || !saved.mimeType.startsWith('image/')) {
    return redirect('/account?error=Unsupported+or+invalid+image+file.')
  }

  const user = await getCurrentUser()
  if (!user) return redirect('/login')
  const meRec = new RecordId('user', user.id)
  try {
    await db.batch(
      db.create('upload', saved.key).content({
        owner: meRec,
        url: saved.url,
        filename: path.basename(raw.name || 'avatar'),
        mime: saved.mimeType,
        size: saved.size,
        created_at: new Date()
      }),
      db
        .update('user')
        .where((u) => u.id.eq(meRec))
        .merge({ avatar: saved.url, illustrated: false })
    )
  } catch {
    return redirect('/account?error=Could+not+save+avatar.')
  }

  return redirect('/account?saved=avatar')
}

export async function uploadBannerAction({
  data
}: ActionContext): Promise<Response> {
  const { config } = await getWorkspaceConfig()
  if (!config.allow_profile_banners) {
    return redirect(
      '/account?error=Profile+banner+uploads+are+currently+disabled.'
    )
  }

  const raw = Array.isArray(data.banner) ? data.banner[0] : data.banner
  if (!(raw instanceof File) || raw.size <= 0) {
    return redirect('/account?error=Please+choose+a+banner+image.')
  }

  const saved = await upload(raw)
  if (!saved || !saved.mimeType.startsWith('image/')) {
    return redirect(
      '/account?error=Unsupported+or+invalid+banner+image.'
    )
  }

  const user = await getCurrentUser()
  if (!user) return redirect('/login')
  const meRec = new RecordId('user', user.id)
  try {
    await db.batch(
      db.create('upload', saved.key).content({
        owner: meRec,
        url: saved.url,
        filename: path.basename(raw.name || 'banner'),
        mime: saved.mimeType,
        size: saved.size,
        created_at: new Date()
      }),
      db
        .update('user')
        .where((u) => u.id.eq(meRec))
        .merge({ banner: saved.url })
    )
  } catch {
    return redirect('/account?error=Could+not+save+banner.')
  }

  return redirect('/account?saved=banner')
}

export async function logoutAction(): Promise<Response> {
  await destroySession()
  return redirect('/login')
}
