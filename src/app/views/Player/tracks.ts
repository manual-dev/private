export interface PlayerTrack {
  title: string
  artist: string
  url: string
  cover: string
}

export interface PlayerPlayDetail {
  track?: number
  url?: string
  title?: string
  artist?: string
  cover?: string
}

export const DEFAULT_TRACKS: readonly PlayerTrack[] = [
  {
    title: 'Forgive Me',
    artist: 'Eva & Manu',
    url: 'https://archive.org/download/jamendo-092817/01.mp3',
    cover:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    title: 'Forever Blue',
    artist: 'Fabrizio Paterlini & March Rosetta',
    url: 'https://archive.org/download/TheBestCreativeCommonsMusicMoments2010/fabrizio_paterlini_and_march_rosetta_-_forever_blue.mp3',
    cover:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    title: 'Pop',
    artist: 'Pisu',
    url: 'https://archive.org/download/TheBestCreativeCommonsMusicMoments2010/pisu_-_pop.mp3',
    cover:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=200&h=200&q=80'
  }
]

export function wrapTrackIndex(idx: number): number {
  const len = DEFAULT_TRACKS.length
  return ((Math.trunc(idx) % len) + len) % len
}

export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) {
    return '--:--'
  }

  const total = Math.floor(sec)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}
