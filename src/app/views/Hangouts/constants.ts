import type {
  EmojiCategory,
  HangoutPreset,
  PresenceMood
} from './types.ts'

export const CURRENT_USER_ID = 'nina'

export const PRESENCE_MOODS: PresenceMood[] = [
  'Listening',
  'Deep work',
  'Tea break',
  'Watching'
]

export const QUICK_REACTIONS = ['👏', '❤️', '😂', '✨', '🔥', '🍿', '☕', '🎧']

export type VibeFilter = 'all' | 'Live' | 'Music' | 'Cinema' | 'Nature' | 'Saved'

export const VIBE_FILTERS: Array<{ id: VibeFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'Live', label: 'Live' },
  { id: 'Music', label: 'Music' },
  { id: 'Cinema', label: 'Cinema' },
  { id: 'Nature', label: 'Nature' },
  { id: 'Saved', label: 'Saved' }
]

export const YT_PRESETS: HangoutPreset[] = [
  {
    label: 'Lofi Girl — Study Radio',
    id: 'jfKfPfyJRdk',
    duration: 'Live',
    thumb:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'Synthwave Radio',
    id: 'MVPTGNGiI-4',
    duration: 'Live',
    thumb:
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'Sleep Beats — Ambient',
    id: 'DWcJFNfaw9c',
    duration: 'Live',
    thumb:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'NASA ISS 4K Reel',
    id: 'ouv1Un1F36A',
    duration: '42:18',
    thumb:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'Shibuya → Shinjuku 4K',
    id: 'bBjLvtI_25I',
    duration: '58:04',
    thumb:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'Cosmos Laundromat',
    id: 'fZDPckGn8Jk',
    duration: '12:10',
    thumb:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=640&q=75'
  }
]

export const EMOJI_CATS: Record<EmojiCategory, string[]> = {
  React: ['👏', '❤️', '😂', '✨', '🔥', '🍿', '🥹', '🎧', '🙌', '😍', '🤯', '💯', '🫶', '👀', '😎', '🎉', '🫡', '💫'],
  Cozy: ['☕', '🍵', '🌙', '🌧️', '🕯️', '📚', '🎶', '🎹', '🛋️', '🌃', '🌌', '⭐', '🌿', '🪐', '🍜', '🥐', '🎬', '📻'],
  Symbols: ['✅', '❓', '💡', '⚡', '🔔', '📌', '🚀', '🌍', '🌊', '🏔️', '🎨', '⏳', '🏁', '💬', '👋', '👍', '🙏', '🤝']
}
