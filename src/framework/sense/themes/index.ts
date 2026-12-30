export type ThemeMode = 'dark' | 'light'

export interface ThemeDef {
  id: string
  label: string
  mode: ThemeMode
  origin: string
  panel: string
  accent: string
  contrast: string
}

export const DEFAULT_THEME_ID = 'espresso'
export const THEME_COOKIE = 'dforum-theme'
export const THEME_FAVS_COOKIE = 'dforum-theme-favs'
export const THEME_GLOW_COOKIE = 'dforum-glow'
export const DEFAULT_FAVS = [
  'espresso',
  'oled',
  'white',
  'broadsheet'
]

export const THEME_TOKEN_NAMES = [
  '--bg',
  '--panel-bg',
  '--panel-solid',
  '--pane-tint',
  '--surface',
  '--surface-foot',
  '--row-hover',
  '--chip',
  '--input-well',
  '--line',
  '--line-soft',
  '--line-strong',
  '--rim',
  '--shadow-panel',
  '--ink',
  '--ink-2',
  '--ink-3',
  '--accent',
  '--accent-soft',
  '--accent-ring',
  '--btn-bg',
  '--btn-fg',
  '--btn-rim',
  '--done',
  '--done-soft',
  '--warn',
  '--warn-soft',
  '--del',
  '--del-soft',
  '--live',
  '--code-bg',
  '--code-bar',
  '--code-ink',
  '--code-muted',
  '--scroll-thumb',
  '--scroll-thumb-hover',
  '--ambient'
] as const

export const THEMES: ThemeDef[] = [
  {
    id: 'espresso',
    label: 'Espresso',
    mode: 'dark',
    origin: 'baseline',
    panel: '#15110e',
    accent: '#e59c4c',
    contrast: 'AAA · 16.4:1'
  },
  {
    id: 'oled',
    label: 'OLED Black',
    mode: 'dark',
    origin: 'baseline',
    panel: '#000000',
    accent: '#ffffff',
    contrast: 'AAA · 21.0:1'
  },
  {
    id: 'indigo',
    label: 'Indigo',
    mode: 'dark',
    origin: 'blog',
    panel: '#0c1120',
    accent: '#e6b86a',
    contrast: 'AAA · 16.8:1'
  },
  {
    id: 'noir',
    label: 'Noir',
    mode: 'dark',
    origin: 'blog',
    panel: '#121215',
    accent: '#ef5a3c',
    contrast: 'AAA · 17.0:1'
  },
  {
    id: 'dusk',
    label: 'Dusk',
    mode: 'dark',
    origin: 'blog',
    panel: '#13111e',
    accent: '#a193ff',
    contrast: 'AAA · 16.4:1'
  },
  {
    id: 'fjord',
    label: 'Fjord',
    mode: 'dark',
    origin: 'blog',
    panel: '#0d171d',
    accent: '#f0a83e',
    contrast: 'AAA · 16.0:1'
  },
  {
    id: 'pine',
    label: 'Pine',
    mode: 'dark',
    origin: 'events',
    panel: '#0f1a16',
    accent: '#d9a45b',
    contrast: 'AAA · 15.6:1'
  },
  {
    id: 'oxblood',
    label: 'Oxblood',
    mode: 'dark',
    origin: 'events',
    panel: '#191013',
    accent: '#e87a6a',
    contrast: 'AAA · 16.2:1'
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    mode: 'dark',
    origin: 'events',
    panel: '#0e1626',
    accent: '#63acff',
    contrast: 'AAA · 16.2:1'
  },
  {
    id: 'graphite',
    label: 'Graphite',
    mode: 'dark',
    origin: 'events',
    panel: '#17181c',
    accent: '#c8d64b',
    contrast: 'AAA · 16.0:1'
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    mode: 'dark',
    origin: 'wiki',
    panel: '#13181a',
    accent: '#4ce0c6',
    contrast: 'AAA · 16.1:1'
  },
  {
    id: 'saffron',
    label: 'Saffron',
    mode: 'dark',
    origin: 'wiki',
    panel: '#1d180c',
    accent: '#f0be2e',
    contrast: 'AAA · 15.6:1'
  },
  {
    id: 'plum',
    label: 'Plum',
    mode: 'dark',
    origin: 'wiki',
    panel: '#1c1222',
    accent: '#f080b8',
    contrast: 'AAA · 15.7:1'
  },
  {
    id: 'abyss',
    label: 'Abyss',
    mode: 'dark',
    origin: 'wiki',
    panel: '#0b1d22',
    accent: '#ff7d61',
    contrast: 'AAA · 15.6:1'
  },
  {
    id: 'marquee',
    label: 'Marquee',
    mode: 'dark',
    origin: 'hangouts',
    panel: '#140f11',
    accent: '#ff4d6d',
    contrast: 'AAA · 16.7:1'
  },
  {
    id: 'moss',
    label: 'Moss',
    mode: 'dark',
    origin: 'hangouts',
    panel: '#151a12',
    accent: '#9be564',
    contrast: 'AAA · 15.8:1'
  },
  {
    id: 'vapor',
    label: 'Vapor',
    mode: 'dark',
    origin: 'hangouts',
    panel: '#130f26',
    accent: '#38e8ff',
    contrast: 'AAA · 16.2:1'
  },
  {
    id: 'titanium',
    label: 'Titanium',
    mode: 'dark',
    origin: 'hangouts',
    panel: '#15181c',
    accent: '#9ec5ff',
    contrast: 'AAA · 15.8:1'
  },
  {
    id: 'arcade',
    label: 'Arcade',
    mode: 'dark',
    origin: 'pages',
    panel: '#131322',
    accent: '#ff9f1c',
    contrast: 'AAA · 16.5:1'
  },
  {
    id: 'cassette',
    label: 'Cassette',
    mode: 'dark',
    origin: 'pages',
    panel: '#1c161c',
    accent: '#62e3c8',
    contrast: 'AAA · 15.5:1'
  },
  {
    id: 'velvet',
    label: 'Velvet',
    mode: 'dark',
    origin: 'pages',
    panel: '#0e1a17',
    accent: '#ff6b8b',
    contrast: 'AAA · 16.0:1'
  },
  {
    id: 'bronze',
    label: 'Bronze',
    mode: 'dark',
    origin: 'pages',
    panel: '#121a20',
    accent: '#e0a96d',
    contrast: 'AAA · 15.6:1'
  },
  {
    id: 'phosphor',
    label: 'Phosphor',
    mode: 'dark',
    origin: 'pages',
    panel: '#0d170f',
    accent: '#4ef27d',
    contrast: 'AAA · 17.1:1'
  },
  {
    id: 'synth',
    label: 'Synth',
    mode: 'dark',
    origin: 'pages',
    panel: '#161229',
    accent: '#ff55b8',
    contrast: 'AAA · 16.4:1'
  },
  {
    id: 'copper',
    label: 'Copper',
    mode: 'dark',
    origin: 'pages',
    panel: '#1b1510',
    accent: '#f0906c',
    contrast: 'AAA · 15.9:1'
  },
  {
    id: 'slate',
    label: 'Slate',
    mode: 'dark',
    origin: 'pages',
    panel: '#131a24',
    accent: '#ffd166',
    contrast: 'AAA · 15.7:1'
  },
  {
    id: 'playfield',
    label: 'Playfield',
    mode: 'dark',
    origin: 'store',
    panel: '#0d1322',
    accent: '#3d8bff',
    contrast: 'AAA · 16.9:1'
  },
  {
    id: 'overdrive',
    label: 'Overdrive',
    mode: 'dark',
    origin: 'store',
    panel: '#111511',
    accent: '#2ee86c',
    contrast: 'AAA · 17.2:1'
  },
  {
    id: 'valkyrie',
    label: 'Valkyrie',
    mode: 'dark',
    origin: 'store',
    panel: '#171019',
    accent: '#ff8c2b',
    contrast: 'AAA · 16.6:1'
  },
  {
    id: 'tactical',
    label: 'Tactical',
    mode: 'dark',
    origin: 'store',
    panel: '#14191f',
    accent: '#45d9e8',
    contrast: 'AAA · 16.1:1'
  },
  {
    id: 'evening',
    label: 'Evening',
    mode: 'dark',
    origin: 'news',
    panel: '#131920',
    accent: '#e3b35c',
    contrast: 'AAA · 15.7:1'
  },
  {
    id: 'pink-slate',
    label: 'Pink Slate',
    mode: 'dark',
    origin: 'news',
    panel: '#1e161a',
    accent: '#f0a494',
    contrast: 'AAA · 15.6:1'
  },
  {
    id: 'dispatch',
    label: 'Dispatch Red',
    mode: 'dark',
    origin: 'news',
    panel: '#141416',
    accent: '#e64545',
    contrast: 'AAA · 16.9:1'
  },
  {
    id: 'inkwell',
    label: 'Inkwell',
    mode: 'dark',
    origin: 'news',
    panel: '#0f1b28',
    accent: '#80bfff',
    contrast: 'AAA · 15.9:1'
  },
  {
    id: 'white',
    label: 'Pure White',
    mode: 'light',
    origin: 'baseline',
    panel: '#ffffff',
    accent: '#0c0c0e',
    contrast: 'AAA · 19.5:1'
  },
  {
    id: 'newsprint',
    label: 'Newsprint',
    mode: 'light',
    origin: 'blog',
    panel: '#f7f6f2',
    accent: '#26408b',
    contrast: 'AAA · 16.4:1'
  },
  {
    id: 'lilac',
    label: 'Lilac',
    mode: 'light',
    origin: 'blog',
    panel: '#faf9fd',
    accent: '#6446e6',
    contrast: 'AAA · 16.5:1'
  },
  {
    id: 'butter',
    label: 'Butter',
    mode: 'light',
    origin: 'blog',
    panel: '#fcfaf1',
    accent: '#0f6e6b',
    contrast: 'AAA · 16.6:1'
  },
  {
    id: 'vellum',
    label: 'Vellum',
    mode: 'light',
    origin: 'events',
    panel: '#f8f4ec',
    accent: '#b84a2d',
    contrast: 'AAA · 15.8:1'
  },
  {
    id: 'glacier',
    label: 'Glacier',
    mode: 'light',
    origin: 'events',
    panel: '#f5f8fa',
    accent: '#0d6e8a',
    contrast: 'AAA · 15.5:1'
  },
  {
    id: 'matcha',
    label: 'Matcha',
    mode: 'light',
    origin: 'events',
    panel: '#f5f7f2',
    accent: '#2a6f4e',
    contrast: 'AAA · 15.5:1'
  },
  {
    id: 'peach',
    label: 'Peach',
    mode: 'light',
    origin: 'wiki',
    panel: '#fcf5f0',
    accent: '#b5384b',
    contrast: 'AAA · 16.1:1'
  },
  {
    id: 'sky',
    label: 'Sky',
    mode: 'light',
    origin: 'wiki',
    panel: '#f4f8fc',
    accent: '#1a5fd0',
    contrast: 'AAA · 15.9:1'
  },
  {
    id: 'chalk',
    label: 'Chalk',
    mode: 'light',
    origin: 'wiki',
    panel: '#f5f5f6',
    accent: '#cf3b1e',
    contrast: 'AAA · 16.6:1'
  },
  {
    id: 'mint',
    label: 'Mint',
    mode: 'light',
    origin: 'hangouts',
    panel: '#f1faf7',
    accent: '#0a7e6e',
    contrast: 'AAA · 15.3:1'
  },
  {
    id: 'rosewater',
    label: 'Rosewater',
    mode: 'light',
    origin: 'hangouts',
    panel: '#fdf5f8',
    accent: '#b82e6b',
    contrast: 'AAA · 16.4:1'
  },
  {
    id: 'fig',
    label: 'Fig',
    mode: 'light',
    origin: 'hangouts',
    panel: '#faf7f2',
    accent: '#762c6e',
    contrast: 'AAA · 16.2:1'
  },
  {
    id: 'apricot',
    label: 'Apricot',
    mode: 'light',
    origin: 'pages',
    panel: '#fff8f0',
    accent: '#2451c7',
    contrast: 'AAA · 16.4:1'
  },
  {
    id: 'periwinkle',
    label: 'Periwinkle',
    mode: 'light',
    origin: 'pages',
    panel: '#f5f6fc',
    accent: '#b8255f',
    contrast: 'AAA · 16.0:1'
  },
  {
    id: 'pistachio',
    label: 'Pistachio',
    mode: 'light',
    origin: 'pages',
    panel: '#f4faf3',
    accent: '#8f2d4f',
    contrast: 'AAA · 15.6:1'
  },
  {
    id: 'manila',
    label: 'Manila',
    mode: 'light',
    origin: 'pages',
    panel: '#f9f3e3',
    accent: '#0b6e78',
    contrast: 'AAA · 15.4:1'
  },
  {
    id: 'cotton',
    label: 'Cotton',
    mode: 'light',
    origin: 'pages',
    panel: '#fafbfe',
    accent: '#d93848',
    contrast: 'AAA · 17.0:1'
  },
  {
    id: 'iris',
    label: 'Iris',
    mode: 'light',
    origin: 'pages',
    panel: '#f7f5fc',
    accent: '#1a7052',
    contrast: 'AAA · 16.2:1'
  },
  {
    id: 'cloud',
    label: 'Cloud',
    mode: 'light',
    origin: 'store',
    panel: '#f7f9fc',
    accent: '#d9264c',
    contrast: 'AAA · 16.7:1'
  },
  {
    id: 'sandstone',
    label: 'Sandstone',
    mode: 'light',
    origin: 'store',
    panel: '#faf6ef',
    accent: '#1c52b5',
    contrast: 'AAA · 16.2:1'
  },
  {
    id: 'sage',
    label: 'Sage',
    mode: 'light',
    origin: 'store',
    panel: '#f3f8f6',
    accent: '#b83c24',
    contrast: 'AAA · 15.6:1'
  },
  {
    id: 'ft-salmon',
    label: 'FT Salmon',
    mode: 'light',
    origin: 'news',
    panel: '#fceee3',
    accent: '#0d5c63',
    contrast: 'AAA · 16.3:1'
  },
  {
    id: 'broadsheet',
    label: 'Broadsheet',
    mode: 'light',
    origin: 'news',
    panel: '#fcfbf7',
    accent: '#9e242b',
    contrast: 'AAA · 18.1:1'
  },
  {
    id: 'oxford',
    label: 'Oxford',
    mode: 'light',
    origin: 'news',
    panel: '#f8f9fb',
    accent: '#0f4c81',
    contrast: 'AAA · 16.9:1'
  }
]

const themeById = new Map(THEMES.map((t) => [t.id, t]))

export const DARK_THEMES = THEMES.filter((t) => t.mode === 'dark')
export const LIGHT_THEMES = THEMES.filter((t) => t.mode === 'light')

export function isThemeId(id: unknown): id is string {
  return typeof id === 'string' && themeById.has(id)
}

export function findTheme(id: string | null | undefined): ThemeDef {
  return (id ? themeById.get(id) : undefined) ?? THEMES[0]
}

export function themeStylesheetHref(id: string): string {
  return `/static/sense/themes/${findTheme(id).id}.css`
}

export function readThemePreferences(cookieHeader = ''): {
  active: ThemeDef
  favorites: ThemeDef[]
  glow: boolean
} {
  const cookies = cookieHeader
    ? new Bun.CookieMap(cookieHeader)
    : undefined
  const active = findTheme(cookies?.get(THEME_COOKIE))
  const rawFavs = cookies?.get(THEME_FAVS_COOKIE)
  const favIds =
    rawFavs == null
      ? DEFAULT_FAVS
      : rawFavs
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean)
  const favorites = [...new Set(favIds)]
    .map((id) => themeById.get(id))
    .filter((t): t is ThemeDef => t !== undefined)
  const glow = cookies?.get(THEME_GLOW_COOKIE) !== 'false'

  return { active, favorites, glow }
}
