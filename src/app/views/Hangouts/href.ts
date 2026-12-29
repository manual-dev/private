export type HangoutsLayoutMode = 'side' | 'below' | 'cinema'
export type HangoutsStageTab = 'overview' | 'queue' | 'polls' | 'moments'
export type HangoutsChatTab = 'chat' | 'people' | 'queue'

export interface HangoutsQueryState {
  vibe: string
  layout: HangoutsLayoutMode
  tab: HangoutsStageTab
  panel: HangoutsChatTab
}

const VALID_VIBES = new Set([
  'all',
  'Live',
  'Music',
  'Cinema',
  'Nature',
  'Saved'
])

const VALID_LAYOUTS = new Set<string>(['side', 'below', 'cinema'])
const VALID_TABS = new Set<string>(['overview', 'queue', 'polls', 'moments'])
const VALID_PANELS = new Set<string>(['chat', 'people', 'queue'])

export function parseHangoutsQuery(urlString: string): HangoutsQueryState {
  const sp = new URL(urlString).searchParams
  const rawVibe = sp.get('vibe') ?? 'all'
  const rawLayout = sp.get('layout') ?? 'side'
  const rawTab = sp.get('tab') ?? 'overview'
  const rawPanel = sp.get('panel') ?? 'chat'

  return {
    vibe: VALID_VIBES.has(rawVibe) ? rawVibe : 'all',
    layout: VALID_LAYOUTS.has(rawLayout)
      ? (rawLayout as HangoutsLayoutMode)
      : 'side',
    tab: VALID_TABS.has(rawTab)
      ? (rawTab as HangoutsStageTab)
      : 'overview',
    panel: VALID_PANELS.has(rawPanel)
      ? (rawPanel as HangoutsChatTab)
      : 'chat'
  }
}

export function buildHangoutsHref(
  roomId: string | null,
  query: HangoutsQueryState,
  overrides: Partial<HangoutsQueryState> = {}
): string {
  const params = new URLSearchParams()
  const vibe = overrides.vibe ?? query.vibe
  const layout = overrides.layout ?? query.layout
  const tab = overrides.tab ?? query.tab
  const panel = overrides.panel ?? query.panel

  if (vibe && vibe !== 'all') {
    params.set('vibe', vibe)
  }
  if (layout && layout !== 'side') {
    params.set('layout', layout)
  }
  if (tab && tab !== 'overview') {
    params.set('tab', tab)
  }
  if (panel && panel !== 'chat') {
    params.set('panel', panel)
  }

  const qs = params.toString()
  const base = roomId ? `/hangouts/${encodeURIComponent(roomId)}` : '/hangouts'
  return qs ? `${base}?${qs}` : base
}
