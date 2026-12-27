type VibeFilter = 'all' | 'Live' | 'Music' | 'Cinema' | 'Nature' | 'Saved'

export const VIBE_FILTERS: Array<{ id: VibeFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'Live', label: 'Live' },
  { id: 'Music', label: 'Music' },
  { id: 'Cinema', label: 'Cinema' },
  { id: 'Nature', label: 'Nature' },
  { id: 'Saved', label: 'Saved' }
]
