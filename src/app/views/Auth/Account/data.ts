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
    description:
      'Email, password, and signed-in devices.',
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
