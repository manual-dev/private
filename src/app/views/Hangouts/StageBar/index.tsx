import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface StageBarQuery {
  vibe: string
  q: string
  layout: 'side' | 'below' | 'cinema'
  tab: 'overview' | 'queue' | 'polls' | 'moments'
  panel: 'chat' | 'people' | 'queue'
  lights: 'on' | 'dim'
  admin: boolean
  compact: boolean
}

const LAYOUT_OPTIONS: Array<{
  id: StageBarQuery['layout']
  label: string
}> = [
  { id: 'side', label: 'Side' },
  { id: 'below', label: 'Below' },
  { id: 'cinema', label: 'Cinema' }
]

function buildHref(
  roomId: string,
  query: StageBarQuery,
  overrides: Partial<StageBarQuery> = {}
): string {
  const params = new URLSearchParams()
  const vibe = overrides.vibe ?? query.vibe
  const q = overrides.q ?? query.q
  const layout = overrides.layout ?? query.layout
  const tab = overrides.tab ?? query.tab
  const panel = overrides.panel ?? query.panel
  const lights = overrides.lights ?? query.lights
  const admin = overrides.admin ?? query.admin
  const compact = overrides.compact ?? query.compact
  if (vibe && vibe !== 'all') {
    params.set('vibe', vibe)
  }
  if (q) {
    params.set('q', q)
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
  if (lights === 'dim') {
    params.set('lights', 'dim')
  }
  if (admin) {
    params.set('admin', 'true')
  }
  if (compact) {
    params.set('compact', 'true')
  }
  const qs = params.toString()
  const base = `/hangouts/${encodeURIComponent(roomId)}`
  return qs ? `${base}?${qs}` : base
}

export function StageBar({
  initialRoom,
  query
}: {
  initialRoom: {
    id: string
    name: string
    vibe: string
    status: 'live' | 'replay'
    startedLabel: string
  }
  query: StageBarQuery
}) {
  const actions = (
    <>
      <nav
        class={css.layoutTabs}
        id='hg-layout-tabs'
        aria-label='Stage layout'
      >
        {LAYOUT_OPTIONS.map((opt) => {
          const active = query.layout === opt.id
          return (
            <a
              key={opt.id}
              href={buildHref(initialRoom.id, query, {
                layout: opt.id
              })}
              class={css.ltBtn}
              data-set-layout={opt.id}
              data-active={active ? 'true' : undefined}
              aria-current={active ? 'page' : undefined}
            >
              {opt.label}
            </a>
          )
        })}
      </nav>

      <button
        type='button'
        class={css.actionGhost}
        data-admin-cta='true'
        id='hg-open-yt-modal-btn'
        title='Change stream link'
        onclick={browser.openStreamUrlModal}
      >
        <Icon
          name='link'
          size={14}
        />
        <span>Set stream</span>
      </button>

      <a
        href={buildHref(initialRoom.id, query, {
          lights: query.lights === 'dim' ? 'on' : 'dim'
        })}
        class={css.actionIcon}
        id='hg-lights-btn'
        aria-pressed={query.lights === 'dim' ? 'true' : 'false'}
        title='Dim lights (L)'
        aria-label='Dim room lights'
      >
        <Icon
          name='moon-stars'
          size={16}
        />
      </a>

      <button
        type='button'
        class={css.actionIcon}
        id='hg-prefs-trigger'
        aria-expanded='false'
        aria-controls='hg-prefs-popover'
        title='Room preferences and privacy'
        aria-label='Preferences and privacy'
        onclick={browser.togglePrefsPopover}
      >
        <Icon
          name='sliders-horizontal'
          size={16}
        />
      </button>
    </>
  )

  return (
    <WindowHeader actions={actions}>
      <div class={css.stageHeading}>
        <div class={css.shEyebrow}>
          <span
            class={css.shStatus}
            id='hg-stage-status-text'
            data-kind='live'
          >
            Live
          </span>
          <span aria-hidden='true'>·</span>
          <span id='hg-stage-vibe'>
            {initialRoom.status === 'live' &&
            initialRoom.vibe === 'Live'
              ? 'Stream'
              : initialRoom.vibe}
          </span>
          <span aria-hidden='true'>·</span>
          <span id='hg-stage-started'>
            {initialRoom.startedLabel}
          </span>
        </div>
        <h1
          class={css.shTitle}
          id='hg-stage-room-title'
        >
          {initialRoom.name}
        </h1>
      </div>
    </WindowHeader>
  )
}
