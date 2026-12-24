const LEAFLET_CSS =
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css'
const LEAFLET_JS =
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'
const QRCODE_JS =
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'

const TODAY_REF = new Date('2026-12-20T02:51:00Z')
const APP_BOOT_MS = Date.now()
const HOUR_PX = 56

const CUSTOM_KEY = 'tempo_events_custom_v1'
const PREFS_KEY = 'tempo_events_prefs_v1'
const RSVPS_KEY = 'tempo_events_rsvps_v1'
const SAVED_KEY = 'tempo_events_saved_v1'

const HTML_ESCAPE_RE = /[&<>"']/g
const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}
const BACKSLASH_RE = /\\/g
const NEWLINE_RE = /\n/g
const COMMA_RE = /,/g
const SEMICOLON_RE = /;/g
const ICS_DASH_COLON_RE = /[-:]/g
const ICS_MS_RE = /\.\d{3}Z$/

type EventFormat = 'virtual' | 'physical' | 'hybrid'
type CalendarView = 'month' | 'week' | 'agenda' | 'map'
type CtxTab = 'event' | 'going' | 'filters'
type RsvpStatus = 'going' | 'maybe' | 'waitlist' | 'none'
type HourFmt = '12' | '24'

interface Member {
  id: string
  name: string
  handle: string
  role: string
  city: string
  tz: string
  bio: string
  mutual: number
  avatar: string
  illus?: boolean
}

interface QaItem {
  id: string
  by: string
  text: string
  votes: number
  anon: boolean
}

interface RunSlot {
  offsetMin: number
  label: string
}

interface TempoEvent {
  id: string
  title: string
  format: EventFormat
  topic: string
  start: string
  durationMin: number
  hostId: string
  city?: string
  venue?: string
  address?: string
  transit?: string
  lat?: number | null
  lng?: number | null
  venueTz?: string
  platform?: string
  streamUrl?: string
  capacity: number
  goingCount: number
  privateCount: number
  listedGuests: string[]
  price: string
  access: string[]
  image: string
  desc: string
  runOfShow: RunSlot[]
  qa: QaItem[]
}

interface EventPrefs {
  tz: string
  weekStart: number
  hourFmt: HourFmt
  showCard: boolean
  showCity: boolean
  anonQa: boolean
}

interface RsvpRecord {
  status: RsvpStatus
  plusOne: number
  showCard: boolean
  note: string
  reminder: boolean
}

interface DateParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  key: string
  weekday: string
}

interface OverlapItem {
  ev: TempoEvent
  startMin: number
  endMin: number
  col?: number
}

interface PlacedItem extends OverlapItem {
  col: number
  cols: number
}

interface LeafletLayer {
  addTo: (map: LeafletMap) => LeafletLayer
  bindPopup: (html: string) => LeafletLayer
  on: (event: string, cb: () => void) => LeafletLayer
}

interface LeafletMap {
  setView: (coords: [number, number], zoom: number) => LeafletMap
  flyTo: (coords: [number, number], zoom: number, opts?: { duration?: number }) => void
  fitBounds: (bounds: unknown, opts?: { maxZoom?: number }) => void
  removeLayer: (layer: LeafletLayer) => void
  invalidateSize: () => void
  remove: () => void
}

interface LeafletFeatureGroup {
  getBounds: () => { pad: (v: number) => unknown }
}

interface LeafletLike {
  map: (el: Element, opts?: Record<string, unknown>) => LeafletMap
  tileLayer: (url: string, opts?: Record<string, unknown>) => LeafletLayer
  divIcon: (opts: Record<string, unknown>) => unknown
  marker: (coords: [number, number], opts?: Record<string, unknown>) => LeafletLayer
  featureGroup: (layers: LeafletLayer[]) => LeafletFeatureGroup
}

interface QrCodeCtor {
  new (el: Element, opts: Record<string, unknown>): unknown
  CorrectLevel: { M: number }
}

interface EventsGlobals {
  L?: LeafletLike
  QRCode?: QrCodeCtor
}

interface Command {
  label: string
  meta: string
  run: () => void
}

interface EventsEls {
  viewTabsEl: HTMLElement | null
  viewGlider: HTMLElement | null
  periodLabel: HTMLElement | null
  tzSelect: HTMLSelectElement | null
  zenBtn: HTMLButtonElement | null
  filterRibbon: HTMLElement | null
  filterRibbonLabel: HTMLElement | null
  viewMonth: HTMLElement | null
  viewWeek: HTMLElement | null
  viewAgenda: HTMLElement | null
  viewMap: HTMLElement | null
  monthWeekdays: HTMLElement | null
  monthGrid: HTMLElement | null
  monthStatLine: HTMLElement | null
  weekHeadRow: HTMLElement | null
  weekScroll: HTMLElement | null
  weekHoursCol: HTMLElement | null
  weekDaysCols: HTMLElement | null
  weekNowLine: HTMLElement | null
  nextHero: HTMLElement | null
  agendaGroups: HTMLElement | null
  agendaEmpty: HTMLElement | null
  mapCountEl: HTMLElement | null
  worldMapEl: HTMLElement | null
  worldMapFallback: HTMLElement | null
  contextPane: HTMLElement | null
  ctxPanelEvent: HTMLElement | null
  ctxPanelGoing: HTMLElement | null
  ctxPanelFilters: HTMLElement | null
  goingCountBadge: HTMLElement | null
  conflictBanner: HTMLElement | null
  conflictText: HTMLElement | null
  goingSections: HTMLElement | null
  searchInput: HTMLInputElement | null
  fltFree: HTMLInputElement | null
  fltHidePast: HTMLInputElement | null
  fltHideFull: HTMLInputElement | null
  prefShowCard: HTMLInputElement | null
  prefShowCity: HTMLInputElement | null
  prefAnonQa: HTMLInputElement | null
  memberCardPop: HTMLElement | null
  drawerScrim: HTMLElement | null
  lightbox: HTMLElement | null
  lbImg: HTMLImageElement | null
  lbCap: HTMLElement | null
  eventModal: HTMLElement | null
  eventForm: HTMLFormElement | null
  neTitle: HTMLInputElement | null
  neDate: HTMLInputElement | null
  neTime: HTMLInputElement | null
  neDuration: HTMLSelectElement | null
  neVirtualFields: HTMLElement | null
  nePhysicalFields: HTMLElement | null
  nePlatform: HTMLSelectElement | null
  neStreamUrl: HTMLInputElement | null
  neCity: HTMLSelectElement | null
  neVenue: HTMLInputElement | null
  neTopic: HTMLSelectElement | null
  neCapacity: HTMLInputElement | null
  nePrice: HTMLInputElement | null
  neDesc: HTMLTextAreaElement | null
  neTzNote: HTMLElement | null
  passModal: HTMLElement | null
  passFormat: HTMLElement | null
  passHeading: HTMLElement | null
  passMeta: HTMLElement | null
  passCode: HTMLElement | null
  qrShell: HTMLElement | null
  roomModal: HTMLElement | null
  roomHeading: HTMLElement | null
  roomStage: HTMLElement | null
  roomStatePill: HTMLElement | null
  roomMicBtn: HTMLButtonElement | null
  roomCamBtn: HTMLButtonElement | null
  roomAudioOnly: HTMLButtonElement | null
  roomCaptionsBtn: HTMLButtonElement | null
  palette: HTMLElement | null
  palInput: HTMLInputElement | null
  palList: HTMLElement | null
}

interface EventsState {
  view: CalendarView
  cursorYear: number
  cursorMonth: number
  weekAnchorKey: string
  selectedDayKey: string
  activeEventId: string
  format: 'all' | EventFormat
  topic: string
  search: string
  freeOnly: boolean
  hidePast: boolean
  hideFull: boolean
  cityFilter: string
  ctxTab: CtxTab
  neFormat: EventFormat
  roomEventId: string
  passEventId: string
  votedQa: Set<string>
  savedIds: Set<string>
  customEvents: TempoEvent[]
  events: TempoEvent[]
  prefs: EventPrefs
  rsvps: Record<string, RsvpRecord>
  weekScrolledOnce: boolean
  roomMic: boolean
  roomCam: boolean
  roomAudioOnly: boolean
  roomCaptions: boolean
  palIdx: number
  worldMap: LeafletMap | null
  worldMarkers: LeafletLayer[]
  miniMap: LeafletMap | null
  miniMapEventId: string | null
  countdownTimer: ReturnType<typeof setInterval> | null
}

interface EventsCtx {
  root: HTMLElement
  els: EventsEls
  state: EventsState
  ac: AbortController
  ro: ResizeObserver | null
}

const MEMBERS: Record<string, Member> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    city: 'Lisbon',
    tz: 'Europe/Lisbon',
    bio: 'Working on low-fatigue reading interfaces and calm color systems.',
    mutual: 6,
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    city: 'Berlin',
    tz: 'Europe/Berlin',
    bio: 'Browser layout performance, local-first sync, and crisp tooling.',
    mutual: 4,
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    city: 'Tokyo',
    tz: 'Asia/Tokyo',
    bio: 'Variable typography, optical balance, and night photography.',
    mutual: 5,
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    city: 'London',
    tz: 'Europe/London',
    bio: 'Print architecture, accessibility audits, and quiet coffee walks.',
    mutual: 3,
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    city: 'New York',
    tz: 'America/New_York',
    bio: 'Independent zines, CSS grid geometry, and camera gear.',
    mutual: 2,
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    city: 'Tbilisi',
    tz: 'Asia/Tbilisi',
    bio: 'Curating Tempo community gatherings and listening rooms.',
    mutual: 9,
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

const PHOTOS = {
  room: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1200&q=82',
  desk: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82',
  lake: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=82',
  night:
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=82',
  arch: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82',
  stage:
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=82',
  meetup:
    'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=82',
  mic: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1200&q=82',
  workshop:
    'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=82',
  studio:
    'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=82',
  notes:
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=82',
  coffee:
    'https://images.unsplash.com/photo-1453928582365-b6ad33cbcf64?auto=format&fit=crop&w=1200&q=82'
}

const CITY_COORDS: Record<
  string,
  { lat: number; lng: number; tz: string; zoom: number }
> = {
  Tbilisi: { lat: 41.7097, lng: 44.8037, tz: 'Asia/Tbilisi', zoom: 13 },
  London: { lat: 51.5228, lng: -0.1045, tz: 'Europe/London', zoom: 13 },
  'New York': { lat: 40.7033, lng: -73.9881, tz: 'America/New_York', zoom: 13 },
  Berlin: { lat: 52.5015, lng: 13.4184, tz: 'Europe/Berlin', zoom: 13 },
  Lisbon: { lat: 38.7161, lng: -9.1489, tz: 'Europe/Lisbon', zoom: 13 },
  Tokyo: { lat: 35.6938, lng: 139.7034, tz: 'Asia/Tokyo', zoom: 13 }
}

const SEED_EVENTS: TempoEvent[] = [
  {
    id: 'ev-1',
    title: 'Quiet UI Salon: Dark Surfaces & Night Reading',
    format: 'hybrid',
    topic: 'design',
    start: '2026-12-20T14:00:00Z',
    durationMin: 120,
    hostId: 'maya',
    city: 'Tbilisi',
    venue: 'Fabrika Courtyard Hall',
    address: 'E. Ninoshvili St 8, Tbilisi 0102',
    transit: '5 min walk from Marjanishvili Metro',
    lat: 41.7097,
    lng: 44.8037,
    venueTz: 'Asia/Tbilisi',
    platform: 'Tempo Live Room',
    streamUrl: 'https://meet.tempo.local/quiet-ui-salon',
    capacity: 60,
    goingCount: 48,
    privateCount: 11,
    listedGuests: ['maya', 'daniel', 'claire'],
    price: 'Free',
    access: ['step-free', 'captions', 'quiet-corner'],
    image: PHOTOS.room,
    desc: 'An unhurried evening comparing low-fatigue reading themes on OLED laptops and matte displays. In-person tea table in Tbilisi plus a live captioned stream.',
    runOfShow: [
      { offsetMin: 0, label: 'Doors, tea, and table setup' },
      { offsetMin: 25, label: 'Opening talk: retiring noisy chrome' },
      { offsetMin: 70, label: 'Side-by-side display lab & Q&A' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Daniel Okafor',
        text: 'Will we compare OLED black vs espresso at 30% brightness?',
        votes: 9,
        anon: false
      },
      {
        id: 'q2',
        by: 'Anonymous attendee',
        text: 'Is step-free ramp access via the courtyard entrance?',
        votes: 5,
        anon: true
      }
    ]
  },
  {
    id: 'ev-2',
    title: 'Live Office Hours: 120Hz Compositor Debugging',
    format: 'virtual',
    topic: 'engineering',
    start: '2026-12-20T15:30:00Z',
    durationMin: 60,
    hostId: 'daniel',
    platform: 'Tempo Live Room',
    streamUrl: 'https://meet.tempo.local/compositor-hours',
    capacity: 40,
    goingCount: 27,
    privateCount: 6,
    listedGuests: ['daniel', 'tomas'],
    price: 'Free',
    access: ['captions'],
    image: PHOTOS.desk,
    desc: 'Drop in with Chrome DevTools traces or stubborn CSS layout animations. Screen sharing is optional and audio-only participants are always welcome.',
    runOfShow: [
      { offsetMin: 0, label: 'Collect traces from chat' },
      { offsetMin: 10, label: 'Live profiling & transform fixes' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Tomas Lind',
        text: 'Can we look at grid-template-columns animation alternatives?',
        votes: 7,
        anon: false
      }
    ]
  },
  {
    id: 'ev-3',
    title: 'Morning Coffee & Sketchwalk',
    format: 'physical',
    topic: 'craft',
    start: '2026-12-21T09:00:00Z',
    durationMin: 120,
    hostId: 'claire',
    city: 'London',
    venue: 'Clerkenwell Green Bench',
    address: 'Clerkenwell Green, London EC1R 0EB',
    transit: 'Farringdon Station (Elizabeth Line)',
    lat: 51.5228,
    lng: -0.1045,
    venueTz: 'Europe/London',
    capacity: 22,
    goingCount: 16,
    privateCount: 4,
    listedGuests: ['claire', 'maya'],
    price: 'Free',
    access: ['step-free', 'quiet-corner'],
    image: PHOTOS.coffee,
    desc: 'Bring a pocket notebook, pen, or film camera for a slow two-hour loop sketching winter shadows and signage around Clerkenwell.',
    runOfShow: [
      { offsetMin: 0, label: 'Meet by the fountain with coffee' },
      { offsetMin: 15, label: 'Slow loop through St John Street' },
      { offsetMin: 100, label: 'Optional table flip-through' }
    ],
    qa: []
  },
  {
    id: 'ev-4',
    title: 'Typography Critique & Variable Fonts Workshop',
    format: 'virtual',
    topic: 'typography',
    start: '2026-12-22T17:00:00Z',
    durationMin: 90,
    hostId: 'hana',
    platform: 'Jitsi Meet',
    streamUrl: 'https://meet.tempo.local/variable-type',
    capacity: 30,
    goingCount: 30,
    privateCount: 9,
    listedGuests: ['hana', 'maya', 'claire'],
    price: 'Free',
    access: ['captions'],
    image: PHOTOS.workshop,
    desc: 'Hands-on optical sizing critique focusing on serif prose, tabular numerals for calendars, and crisp small-label contrast.',
    runOfShow: [
      { offsetMin: 0, label: 'Intro to optical size axes' },
      { offsetMin: 30, label: 'Live critiques of reader screens' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Anonymous attendee',
        text: 'Will notes be shared for anyone stuck on the waitlist?',
        votes: 14,
        anon: true
      }
    ]
  },
  {
    id: 'ev-5',
    title: 'Winter Light Architecture Walk',
    format: 'physical',
    topic: 'architecture',
    start: '2026-12-22T10:00:00Z',
    durationMin: 120,
    hostId: 'claire',
    city: 'Tbilisi',
    venue: 'Sololaki Corner Terrace',
    address: 'Lado Asatiani St 24, Tbilisi',
    transit: '10 min walk from Freedom Square',
    lat: 41.6897,
    lng: 44.8005,
    venueTz: 'Asia/Tbilisi',
    capacity: 20,
    goingCount: 14,
    privateCount: 3,
    listedGuests: ['claire', 'nina'],
    price: 'Free',
    access: ['quiet-corner'],
    image: PHOTOS.arch,
    desc: 'Afternoon study of carved timber balconies, limestone facades, and low December sunlight across Old Tbilisi courtyards.',
    runOfShow: [
      { offsetMin: 0, label: 'Gather & hand out route cards' },
      { offsetMin: 90, label: 'Tea stop at Sololaki courtyard' }
    ],
    qa: []
  },
  {
    id: 'ev-6',
    title: 'Year-End Print & Zine Swap',
    format: 'physical',
    topic: 'community',
    start: '2026-12-23T22:00:00Z',
    durationMin: 150,
    hostId: 'tomas',
    city: 'New York',
    venue: 'DUMBO Reading Loft',
    address: '55 Water St, Brooklyn, NY 11201',
    transit: 'F Train to York Street',
    lat: 40.7033,
    lng: -73.9881,
    venueTz: 'America/New_York',
    capacity: 45,
    goingCount: 31,
    privateCount: 7,
    listedGuests: ['tomas', 'daniel'],
    price: 'Free',
    access: ['step-free', 'child-friendly'],
    image: PHOTOS.meetup,
    desc: 'Bring extra risograph prints, booklets, or favorite essays to trade. Long tables, warm cider, and zero name-tag networking pressure.',
    runOfShow: [
      { offsetMin: 0, label: 'Lay out tables & browse' },
      { offsetMin: 60, label: 'Five-minute maker show & tell' }
    ],
    qa: []
  },
  {
    id: 'ev-7',
    title: 'Ambient Listening Session: Winter Tape Loops',
    format: 'virtual',
    topic: 'audio',
    start: '2026-12-25T19:00:00Z',
    durationMin: 120,
    hostId: 'nina',
    platform: 'Tempo Audio Room',
    streamUrl: 'https://meet.tempo.local/winter-loops',
    capacity: 0,
    goingCount: 54,
    privateCount: 19,
    listedGuests: ['nina', 'hana', 'maya'],
    price: 'Free',
    access: ['captions', 'quiet-corner'],
    image: PHOTOS.mic,
    desc: 'Cameras off, low-bitrate friendly live audio stream featuring gentle piano loops, field recordings, and quiet text chat.',
    runOfShow: [
      { offsetMin: 0, label: 'Set 1 · Cassette rain & felted piano' },
      { offsetMin: 60, label: 'Set 2 · Open community picks' }
    ],
    qa: []
  },
  {
    id: 'ev-8',
    title: 'Small Web Systems Meetup: Local-first Apps',
    format: 'hybrid',
    topic: 'engineering',
    start: '2026-12-27T16:00:00Z',
    durationMin: 150,
    hostId: 'daniel',
    city: 'Berlin',
    venue: 'Kreuzberg Project Space',
    address: 'Oranienstraße 45, 10969 Berlin',
    transit: 'U8 Kottbusser Tor',
    lat: 52.5015,
    lng: 13.4184,
    venueTz: 'Europe/Berlin',
    capacity: 80,
    goingCount: 62,
    privateCount: 15,
    listedGuests: ['daniel', 'tomas', 'claire'],
    price: '€12 / Free online',
    access: ['step-free', 'captions'],
    image: PHOTOS.stage,
    desc: 'Two concise demos on offline sync engines and zero-telemetry user preferences, followed by an open hallway conversation.',
    runOfShow: [
      { offsetMin: 0, label: 'Check-in & espresso' },
      { offsetMin: 30, label: 'Talk 1: Browser storage without tears' },
      { offsetMin: 80, label: 'Talk 2: Privacy-first community cards' }
    ],
    qa: []
  },
  {
    id: 'ev-9',
    title: 'Color Contrast & Daylight Theme Clinic',
    format: 'virtual',
    topic: 'design',
    start: '2026-12-29T13:00:00Z',
    durationMin: 75,
    hostId: 'hana',
    platform: 'Tempo Live Room',
    streamUrl: 'https://meet.tempo.local/daylight-clinic',
    capacity: 45,
    goingCount: 29,
    privateCount: 8,
    listedGuests: ['hana', 'nina'],
    price: 'Free',
    access: ['captions'],
    image: PHOTOS.studio,
    desc: 'Testing warm paper themes like Vellum and Matcha directly outdoors on laptop displays so muted text never disappears in sunlight.',
    runOfShow: [
      { offsetMin: 0, label: 'Quick luminance calibration' },
      { offsetMin: 20, label: 'Theme reviews & token tweaks' }
    ],
    qa: []
  },
  {
    id: 'ev-10',
    title: 'Midnight Ramen & Photo Walk',
    format: 'physical',
    topic: 'craft',
    start: '2026-12-30T11:00:00Z',
    durationMin: 150,
    hostId: 'hana',
    city: 'Tokyo',
    venue: 'Shinjuku East Plaza',
    address: '3-38-1 Shinjuku, Tokyo 160-0022',
    transit: 'JR Shinjuku East Exit',
    lat: 35.6938,
    lng: 139.7034,
    venueTz: 'Asia/Tokyo',
    capacity: 16,
    goingCount: 13,
    privateCount: 5,
    listedGuests: ['hana', 'tomas'],
    price: 'Free (pay own meal)',
    access: ['quiet-corner'],
    image: PHOTOS.night,
    desc: 'Late-evening street color walk hunting neon reflections against wet asphalt, finishing at a small standing ramen counter.',
    runOfShow: [
      { offsetMin: 0, label: 'Meet under the East Exit awning' },
      { offsetMin: 95, label: 'Ramen stop & card reviews' }
    ],
    qa: []
  },
  {
    id: 'ev-11',
    title: '2027 Tempo Community Roadmap Townhall',
    format: 'hybrid',
    topic: 'community',
    start: '2027-01-02T15:00:00Z',
    durationMin: 120,
    hostId: 'maya',
    city: 'Lisbon',
    venue: 'Príncipe Real Library Annex',
    address: 'Praça do Príncipe Real 14, Lisbon',
    transit: 'Metro Rato (Yellow Line)',
    lat: 38.7161,
    lng: -9.1489,
    venueTz: 'Europe/Lisbon',
    capacity: 150,
    goingCount: 94,
    privateCount: 28,
    listedGuests: ['maya', 'nina', 'daniel', 'claire'],
    price: 'Free',
    access: ['step-free', 'captions', 'quiet-corner', 'child-friendly'],
    image: PHOTOS.lake,
    desc: 'Open planning conversation across forum, chat, journal, and events. Anonymous questions accepted ahead of time with live written summary.',
    runOfShow: [
      { offsetMin: 0, label: '2026 recap & lessons learned' },
      { offsetMin: 35, label: 'Privacy model: compact cards vs profiles' },
      { offsetMin: 75, label: 'Open Q&A and next milestones' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Anonymous attendee',
        text: 'Can we make member directory opt-out the permanent default?',
        votes: 21,
        anon: true
      }
    ]
  },
  {
    id: 'ev-12',
    title: 'Post-mortem: Retiring Static Noise Overlays',
    format: 'virtual',
    topic: 'design',
    start: '2026-12-14T16:00:00Z',
    durationMin: 60,
    hostId: 'maya',
    platform: 'Tempo Live Room',
    streamUrl: 'https://meet.tempo.local/noise-postmortem',
    capacity: 60,
    goingCount: 41,
    privateCount: 12,
    listedGuests: ['maya', 'hana'],
    price: 'Free',
    access: ['captions'],
    image: PHOTOS.notes,
    desc: 'Past session reviewing why removing SVG film grain textures immediately improved text crispness and battery life across every theme.',
    runOfShow: [
      { offsetMin: 0, label: 'Before/after readability tests' },
      { offsetMin: 35, label: 'GPU layer notes & Q&A' }
    ],
    qa: []
  }
]

const scriptCache = new Map<string, Promise<void>>()
let navBound = false

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(
    HTML_ESCAPE_RE,
    (ch) => HTML_ESCAPE_MAP[ch] ?? ch
  )
}

function loadScriptOnce(src: string): Promise<void> {
  const cached = scriptCache.get(src)
  if (cached) {
    return cached
  }
  const promise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${src}"]`
    )
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve()
        return
      }
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('script')), {
        once: true
      })
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => {
      script.dataset.loaded = 'true'
      resolve()
    }
    script.onerror = () => reject(new Error('script'))
    document.head.appendChild(script)
  })
  scriptCache.set(src, promise)
  return promise
}

function ensureCssOnce(href: string): void {
  if (document.querySelector(`link[href="${href}"]`)) {
    return
  }
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = href
  document.head.appendChild(link)
}

function ensureLeaflet(): Promise<LeafletLike> {
  const globals = window as unknown as EventsGlobals
  if (globals.L) {
    return Promise.resolve(globals.L)
  }
  ensureCssOnce(LEAFLET_CSS)
  return loadScriptOnce(LEAFLET_JS).then(() => {
    if (!globals.L) {
      throw new Error('Leaflet unavailable')
    }
    return globals.L
  })
}

function ensureQr(): Promise<QrCodeCtor> {
  const globals = window as unknown as EventsGlobals
  if (globals.QRCode) {
    return Promise.resolve(globals.QRCode)
  }
  return loadScriptOnce(QRCODE_JS).then(() => {
    if (!globals.QRCode) {
      throw new Error('QRCode unavailable')
    }
    return globals.QRCode
  })
}

function getClockAnchor(): number {
  return TODAY_REF.getTime() + (Date.now() - APP_BOOT_MS)
}

function getParts(date: Date, tz: string): DateParts {
  const opts: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    weekday: 'short',
    hourCycle: 'h23'
  }
  if (tz && tz !== 'local') {
    opts.timeZone = tz
  }
  const fmt = new Intl.DateTimeFormat('en-US', opts)
  const map: Record<string, string> = {}
  for (const part of fmt.formatToParts(date)) {
    map[part.type] = part.value
  }
  const year = Number(map.year)
  const month = Number(map.month)
  const day = Number(map.day)
  const hour = Number(map.hour) % 24
  const minute = Number(map.minute)
  const key = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  return { year, month, day, hour, minute, key, weekday: map.weekday ?? '' }
}

function tzShortLabel(date: Date, tz: string): string {
  try {
    const opts: Intl.DateTimeFormatOptions = { timeZoneName: 'shortOffset' }
    if (tz && tz !== 'local') {
      opts.timeZone = tz
    }
    const parts = new Intl.DateTimeFormat('en-US', opts).formatToParts(date)
    const hit = parts.find((p) => p.type === 'timeZoneName')
    return hit ? hit.value : 'LOC'
  } catch {
    // WHY: Invalid timeZone names in older browsers or bad stored prefs should fall back gracefully.
    return 'LOC'
  }
}

function dateFromLocalInput(dateStr: string, timeStr: string, tz: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  const [hh, mm] = timeStr.split(':').map(Number)
  if (!tz || tz === 'local') {
    return new Date(y, m - 1, d, hh, mm, 0)
  }
  const guessUtc = Date.UTC(y, m - 1, d, hh, mm, 0)
  const p = getParts(new Date(guessUtc), tz)
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0)
  return new Date(guessUtc - (asUtc - guessUtc))
}

function formatTimeOnly(date: Date, tz: string, hourFmt: HourFmt): string {
  const opts: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: hourFmt === '12'
  }
  if (tz && tz !== 'local') {
    opts.timeZone = tz
  }
  return new Intl.DateTimeFormat('en-US', opts).format(date)
}

function formatDayHeading(
  key: string,
  todayKey: string,
  tomorrowKey: string
): string {
  const [y, m, d] = key.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  const lbl = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(dt)
  if (key === todayKey) {
    return `Today · ${lbl}`
  }
  if (key === tomorrowKey) {
    return `Tomorrow · ${lbl}`
  }
  return lbl
}

function addDaysKey(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + delta, 12, 0, 0))
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
}

function icsEscape(s: string | undefined): string {
  return String(s || '')
    .replace(BACKSLASH_RE, '\\\\')
    .replace(NEWLINE_RE, '\\n')
    .replace(COMMA_RE, '\\,')
    .replace(SEMICOLON_RE, '\\;')
}

function icsStamp(d: Date): string {
  return d.toISOString().replace(ICS_DASH_COLON_RE, '').replace(ICS_MS_RE, 'Z')
}

function buildIcs(evList: TempoEvent[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tempo Events//EN',
    'CALSCALE:GREGORIAN'
  ]
  for (const ev of evList) {
    const start = new Date(ev.start)
    const end = new Date(start.getTime() + ev.durationMin * 60000)
    const loc =
      ev.format === 'virtual'
        ? ev.streamUrl || ev.platform || 'Online'
        : `${ev.venue ?? ''}, ${ev.address ?? ''}`
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@tempo.local`,
      `DTSTAMP:${icsStamp(new Date())}`,
      `DTSTART:${icsStamp(start)}`,
      `DTEND:${icsStamp(end)}`,
      `SUMMARY:${icsEscape(ev.title)}`,
      `DESCRIPTION:${icsEscape(ev.desc)}`,
      `LOCATION:${icsEscape(loc)}`,
      'END:VEVENT'
    )
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

function downloadFile(filename: string, text: string, type?: string): void {
  const blob = new Blob([text], {
    type: type || 'text/calendar;charset=utf-8'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function formatLabel(fmt: EventFormat): string {
  if (fmt === 'physical') {
    return 'In-person'
  }
  if (fmt === 'hybrid') {
    return 'Hybrid'
  }
  return 'Virtual'
}

function fmtCountdown(
  ev: TempoEvent,
  nowMs: number
): { text: string; kind: 'past' | 'live' | 'soon' | 'future' } {
  const s = new Date(ev.start).getTime()
  const e = s + ev.durationMin * 60000
  if (nowMs >= e) {
    return { text: 'Ended', kind: 'past' }
  }
  if (nowMs >= s && nowMs < e) {
    return { text: 'LIVE NOW', kind: 'live' }
  }
  const diff = s - nowMs
  const mins = Math.floor(diff / 60000)
  if (mins < 60) {
    const secs = Math.floor((diff % 60000) / 1000)
    return {
      text: `In ${mins}m ${String(secs).padStart(2, '0')}s`,
      kind: 'soon'
    }
  }
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) {
    const remM = mins % 60
    const secs = Math.floor((diff % 60000) / 1000)
    return {
      text: `In ${String(hrs).padStart(2, '0')}:${String(remM).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      kind: 'soon'
    }
  }
  const days = Math.ceil(hrs / 24)
  return { text: `In ${days}d`, kind: 'future' }
}

function layoutOverlaps(items: OverlapItem[]): PlacedItem[] {
  const sorted = [...items].sort(
    (a, b) => a.startMin - b.startMin || b.endMin - a.endMin
  )
  const clusters: { items: OverlapItem[]; maxEnd: number }[] = []
  for (const it of sorted) {
    let placed: { items: OverlapItem[]; maxEnd: number } | null = null
    for (const cl of clusters) {
      if (it.startMin < cl.maxEnd) {
        placed = cl
        break
      }
    }
    if (!placed) {
      clusters.push({ items: [it], maxEnd: it.endMin })
    } else {
      placed.items.push(it)
      if (it.endMin > placed.maxEnd) {
        placed.maxEnd = it.endMin
      }
    }
  }

  const out: PlacedItem[] = []
  for (const cl of clusters) {
    const cols: number[] = []
    for (const it of cl.items) {
      let idx = cols.findIndex((end) => end <= it.startMin)
      if (idx === -1) {
        idx = cols.length
        cols.push(it.endMin)
      } else {
        cols[idx] = it.endMin
      }
      it.col = idx
    }
    const total = Math.max(1, cols.length)
    for (const it of cl.items) {
      out.push({ ...it, col: it.col ?? 0, cols: total })
    }
  }
  return out
}

function passCodeFor(evId: string): string {
  let sum = 0
  for (let i = 0; i < evId.length; i++) {
    sum = (sum * 31 + evId.charCodeAt(i)) % 8999
  }
  return `TMP-${1000 + sum}`
}

function toast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function hydrateSeedEvents(): TempoEvent[] {
  return SEED_EVENTS.map((e) => ({
    ...e,
    qa: e.qa.map((q) => ({ ...q })),
    listedGuests: [...e.listedGuests],
    runOfShow: e.runOfShow.map((r) => ({ ...r })),
    access: [...e.access]
  }))
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      return fallback
    }
    return JSON.parse(raw) as T
  } catch {
    // WHY: Corrupted localStorage data should fall back cleanly to defaults.
    return fallback
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // WHY: Storage may be unavailable or full in restricted browser contexts.
  }
}

function destroyMiniMap(ctx: EventsCtx): void {
  if (!ctx.state.miniMap) {
    return
  }
  try {
    ctx.state.miniMap.remove()
  } catch {
    // WHY: Leaflet throws if the map container was already detached during navigation.
  }
  ctx.state.miniMap = null
  ctx.state.miniMapEventId = null
}

function destroyWorldMap(ctx: EventsCtx): void {
  if (!ctx.state.worldMap) {
    return
  }
  try {
    ctx.state.worldMap.remove()
  } catch {
    // WHY: Leaflet throws if the map container was already detached during navigation.
  }
  ctx.state.worldMap = null
  ctx.state.worldMarkers = []
}

function cleanupIfDetached(ctx: EventsCtx): boolean {
  if (document.body.contains(ctx.root)) {
    return false
  }
  ctx.ac.abort()
  ctx.ro?.disconnect()
  ctx.ro = null
  if (ctx.state.countdownTimer !== null) {
    clearInterval(ctx.state.countdownTimer)
    ctx.state.countdownTimer = null
  }
  destroyMiniMap(ctx)
  destroyWorldMap(ctx)
  return true
}

function getRsvp(ctx: EventsCtx, id: string): RsvpRecord {
  return (
    ctx.state.rsvps[id] ?? {
      status: 'none',
      plusOne: 0,
      showCard: ctx.state.prefs.showCard,
      note: '',
      reminder: false
    }
  )
}

function isEventFull(ev: TempoEvent): boolean {
  return ev.capacity > 0 && ev.goingCount >= ev.capacity
}

function isEventPast(ev: TempoEvent): boolean {
  return (
    new Date(ev.start).getTime() + ev.durationMin * 60000 < getClockAnchor()
  )
}

function filteredEvents(ctx: EventsCtx): TempoEvent[] {
  const q = ctx.state.search.trim().toLowerCase()
  return ctx.state.events
    .filter((ev) => {
      if (ctx.state.format !== 'all' && ev.format !== ctx.state.format) {
        return false
      }
      if (ctx.state.topic && ev.topic !== ctx.state.topic) {
        return false
      }
      if (
        ctx.state.freeOnly &&
        ev.price &&
        !ev.price.toLowerCase().includes('free')
      ) {
        return false
      }
      if (ctx.state.hidePast && isEventPast(ev)) {
        return false
      }
      if (ctx.state.hideFull && isEventFull(ev)) {
        return false
      }
      if (q) {
        const host = MEMBERS[ev.hostId]?.name || ''
        const hay =
          `${ev.title} ${ev.city || ''} ${ev.venue || ''} ${ev.topic} ${host} ${ev.platform || ''}`.toLowerCase()
        if (!hay.includes(q)) {
          return false
        }
      }
      return true
    })
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
}

function getWeekStartKey(ctx: EventsCtx, anchorKey: string): string {
  const [y, m, d] = anchorKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  const diff = (dt.getUTCDay() - ctx.state.prefs.weekStart + 7) % 7
  return addDaysKey(anchorKey, -diff)
}

function syncPrivacyUI(ctx: EventsCtx): void {
  const { prefShowCard, prefShowCity, prefAnonQa, tzSelect } = ctx.els
  if (prefShowCard) {
    prefShowCard.checked = ctx.state.prefs.showCard
  }
  if (prefShowCity) {
    prefShowCity.checked = ctx.state.prefs.showCity
  }
  if (prefAnonQa) {
    prefAnonQa.checked = ctx.state.prefs.anonQa
  }
  if (tzSelect) {
    tzSelect.value = ctx.state.prefs.tz
  }
  ctx.root.querySelectorAll<HTMLElement>('[data-week-start]').forEach((b) => {
    if (Number(b.dataset.weekStart) === ctx.state.prefs.weekStart) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  ctx.root.querySelectorAll<HTMLElement>('[data-hour-fmt]').forEach((b) => {
    if (b.dataset.hourFmt === ctx.state.prefs.hourFmt) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
}

function updateFilterRibbon(ctx: EventsCtx): void {
  const { filterRibbon, filterRibbonLabel } = ctx.els
  const active: string[] = []
  if (ctx.state.format !== 'all') {
    active.push(formatLabel(ctx.state.format))
  }
  if (ctx.state.topic) {
    active.push(`#${ctx.state.topic}`)
  }
  if (ctx.state.search.trim()) {
    active.push(`"${ctx.state.search.trim()}"`)
  }
  if (ctx.state.freeOnly) {
    active.push('Free only')
  }
  if (ctx.state.hidePast) {
    active.push('Upcoming only')
  }
  if (ctx.state.hideFull) {
    active.push('Open seats')
  }
  if (filterRibbon && filterRibbonLabel) {
    filterRibbon.hidden = active.length === 0
    filterRibbonLabel.textContent = active.join(' · ')
  }
  ctx.root.querySelectorAll<HTMLElement>('[data-set-format]').forEach((b) => {
    if (b.dataset.setFormat === ctx.state.format) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  ctx.root.querySelectorAll<HTMLElement>('[data-filter-topic]').forEach((b) => {
    if (b.dataset.filterTopic === ctx.state.topic) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
}

function moveViewGlider(ctx: EventsCtx): void {
  const { viewGlider, viewTabsEl } = ctx.els
  if (!viewGlider || !viewTabsEl) {
    return
  }
  const active = viewTabsEl.querySelector<HTMLElement>(
    '.vt-btn[data-active="true"]'
  )
  if (!active || active.offsetWidth === 0) {
    return
  }
  viewGlider.style.width = `${active.offsetWidth}px`
  viewGlider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
}

function updatePeriodLabel(ctx: EventsCtx): void {
  const { periodLabel } = ctx.els
  if (!periodLabel) {
    return
  }
  if (ctx.state.view === 'month') {
    const dt = new Date(Date.UTC(ctx.state.cursorYear, ctx.state.cursorMonth, 15))
    periodLabel.textContent = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(dt)
    return
  }
  if (ctx.state.view === 'week') {
    const sKey = getWeekStartKey(ctx, ctx.state.weekAnchorKey)
    const eKey = addDaysKey(sKey, 6)
    const a = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(`${sKey}T12:00:00Z`))
    const b = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(`${eKey}T12:00:00Z`))
    periodLabel.textContent = `${a} – ${b}`
    return
  }
  periodLabel.textContent =
    ctx.state.view === 'agenda' ? 'Schedule' : 'Venue Map'
}

function renderMonth(ctx: EventsCtx): void {
  const { monthWeekdays, monthGrid, monthStatLine } = ctx.els
  if (!monthWeekdays || !monthGrid) {
    return
  }
  const list = filteredEvents(ctx)
  const todayKey = getParts(new Date(getClockAnchor()), ctx.state.prefs.tz).key
  const wkNames =
    ctx.state.prefs.weekStart === 1
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  monthWeekdays.innerHTML = wkNames
    .map(
      (n) =>
        `<span class="${n === 'Sat' || n === 'Sun' ? 'is-wknd' : ''}">${n}</span>`
    )
    .join('')

  const first = new Date(
    Date.UTC(ctx.state.cursorYear, ctx.state.cursorMonth, 1, 12, 0, 0)
  )
  const lead = (first.getUTCDay() - ctx.state.prefs.weekStart + 7) % 7
  const daysInMonth = new Date(
    Date.UTC(ctx.state.cursorYear, ctx.state.cursorMonth + 1, 0)
  ).getUTCDate()
  const cells = lead + daysInMonth > 35 ? 42 : 35

  const byDay: Record<string, TempoEvent[]> = {}
  for (const ev of list) {
    const k = getParts(new Date(ev.start), ctx.state.prefs.tz).key
    if (!byDay[k]) {
      byDay[k] = []
    }
    byDay[k].push(ev)
  }

  let monthCount = 0
  const frag = document.createDocumentFragment()
  for (let i = 0; i < cells; i++) {
    const dt = new Date(
      Date.UTC(ctx.state.cursorYear, ctx.state.cursorMonth, 1 - lead + i, 12, 0, 0)
    )
    const y = dt.getUTCFullYear()
    const m = dt.getUTCMonth()
    const d = dt.getUTCDate()
    const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const outside = m !== ctx.state.cursorMonth
    const dayEvents = byDay[key] ?? []
    if (!outside) {
      monthCount += dayEvents.length
    }

    const cell = document.createElement('div')
    cell.className = 'day-cell'
    if (outside) {
      cell.classList.add('is-outside')
    }
    if (key === todayKey) {
      cell.classList.add('is-today')
    }
    if (key === ctx.state.selectedDayKey) {
      cell.classList.add('is-selected')
    }
    cell.dataset.dayKey = key
    cell.setAttribute('role', 'gridcell')

    const maxChips = 3
    const shown = dayEvents.slice(0, maxChips)
    const overflow = dayEvents.length - shown.length

    const chipsHtml = shown
      .map((ev) => {
        const st = getRsvp(ctx, ev.id).status
        const past = isEventPast(ev)
        const active = ev.id === ctx.state.activeEventId
        const timeStr = formatTimeOnly(
          new Date(ev.start),
          ctx.state.prefs.tz,
          ctx.state.prefs.hourFmt
        )
        return `<button type="button" class="cal-chip is-${ev.format}${past ? ' is-past' : ''}${active ? ' is-active' : ''}" data-select-event="${ev.id}" title="${escapeHtml(ev.title)}"><span class="cc-time">${escapeHtml(timeStr)}</span><span class="cc-title">${escapeHtml(ev.title)}</span>${st === 'going' ? '<span class="cc-rsvp" aria-label="Going"></span>' : ''}</button>`
      })
      .join('')

    const dayLabel =
      d === 1 && outside
        ? `${d} ${dt.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })}`
        : String(d)
    cell.innerHTML = `<div class="dc-head"><span class="dc-num">${dayLabel}</span><button type="button" class="dc-add" data-add-day="${key}" title="Schedule on ${key}" aria-label="Schedule event on ${key}">+</button></div><div class="dc-events">${chipsHtml}${overflow > 0 ? `<button type="button" class="dc-more" data-open-day="${key}">+${overflow} more</button>` : ''}</div>`
    frag.appendChild(cell)
  }
  monthGrid.innerHTML = ''
  monthGrid.appendChild(frag)
  if (monthStatLine) {
    monthStatLine.textContent = `${monthCount} ${monthCount === 1 ? 'event' : 'events'} this month · Hover any day to schedule`
  }
}

function formatHourLabel(hour: number, hourFmt: HourFmt): string {
  if (hourFmt === '12') {
    const h12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
    return `${h12}${hour < 12 ? 'a' : 'p'}`
  }
  return `${String(hour).padStart(2, '0')}:00`
}

function renderWeek(ctx: EventsCtx): void {
  const { weekHeadRow, weekHoursCol, weekDaysCols, weekNowLine, weekScroll } =
    ctx.els
  if (!weekHeadRow || !weekHoursCol || !weekDaysCols) {
    return
  }
  const list = filteredEvents(ctx)
  const nowDt = new Date(getClockAnchor())
  const todayKey = getParts(nowDt, ctx.state.prefs.tz).key
  const startKey = getWeekStartKey(ctx, ctx.state.weekAnchorKey)
  const days = Array.from({ length: 7 }, (_, i) => addDaysKey(startKey, i))

  weekHeadRow.innerHTML =
    `<div class="wh-tz">${escapeHtml(tzShortLabel(nowDt, ctx.state.prefs.tz))}</div>` +
    days
      .map((k) => {
        const [y, m, d] = k.split('-').map(Number)
        const wName = new Intl.DateTimeFormat('en-US', {
          weekday: 'short',
          timeZone: 'UTC'
        }).format(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)))
        return `<div class="wh-day${k === todayKey ? ' is-today' : ''}"><span>${wName}</span><strong>${d}</strong></div>`
      })
      .join('')

  if (!weekHoursCol.childElementCount) {
    weekHoursCol.innerHTML = Array.from(
      { length: 24 },
      (_, h) =>
        `<div class="hour-lbl">${formatHourLabel(h, ctx.state.prefs.hourFmt)}</div>`
    ).join('')
  } else {
    weekHoursCol.querySelectorAll('.hour-lbl').forEach((el, h) => {
      el.textContent = formatHourLabel(h, ctx.state.prefs.hourFmt)
    })
  }

  const byDay: Record<string, OverlapItem[]> = {}
  for (const k of days) {
    byDay[k] = []
  }
  for (const ev of list) {
    const s = new Date(ev.start)
    const sp = getParts(s, ctx.state.prefs.tz)
    if (byDay[sp.key]) {
      const startMin = sp.hour * 60 + sp.minute
      const endMin = Math.min(1440, startMin + ev.durationMin)
      byDay[sp.key].push({ ev, startMin, endMin })
    }
    const e = new Date(s.getTime() + ev.durationMin * 60000 - 1000)
    const ep = getParts(e, ctx.state.prefs.tz)
    if (ep.key !== sp.key && byDay[ep.key]) {
      const endMin = Math.max(20, ep.hour * 60 + ep.minute)
      byDay[ep.key].push({ ev, startMin: 0, endMin })
    }
  }

  const frag = document.createDocumentFragment()
  for (const k of days) {
    const col = document.createElement('div')
    col.className = `wk-col${k === todayKey ? ' is-today' : ''}`
    const slots = Array.from(
      { length: 24 },
      (_, h) =>
        `<button type="button" class="wk-slot" data-add-slot="${k}|${String(h).padStart(2, '0')}:00" aria-label="Schedule ${k} at ${String(h).padStart(2, '0')}:00"></button>`
    ).join('')
    const placed = layoutOverlaps(byDay[k])
    const evHtml = placed
      .map((item) => {
        const top = (item.startMin / 60) * HOUR_PX
        const height = Math.max(
          28,
          ((item.endMin - item.startMin) / 60) * HOUR_PX - 2
        )
        const widthPct = 100 / item.cols
        const leftPct = item.col * widthPct
        const tStr = formatTimeOnly(
          new Date(item.ev.start),
          ctx.state.prefs.tz,
          ctx.state.prefs.hourFmt
        )
        const active = item.ev.id === ctx.state.activeEventId
        const past = isEventPast(item.ev)
        return `<button type="button" class="wk-event is-${item.ev.format}${active ? ' is-active' : ''}${past ? ' is-past' : ''}" data-select-event="${item.ev.id}" style="top:${top}px;height:${height}px;left:calc(${leftPct}% + 2px);width:calc(${widthPct}% - 4px)"><strong>${escapeHtml(item.ev.title)}</strong><span>${escapeHtml(tStr)}</span></button>`
      })
      .join('')
    col.innerHTML = slots + evHtml
    frag.appendChild(col)
  }
  weekDaysCols.innerHTML = ''
  weekDaysCols.appendChild(frag)

  const nowInWeek = days.includes(todayKey)
  if (weekNowLine) {
    weekNowLine.hidden = !nowInWeek
    if (nowInWeek) {
      const np = getParts(nowDt, ctx.state.prefs.tz)
      weekNowLine.style.top = `${((np.hour * 60 + np.minute) / 60) * HOUR_PX}px`
    }
  }

  if (!ctx.state.weekScrolledOnce && weekScroll) {
    ctx.state.weekScrolledOnce = true
    requestAnimationFrame(() => {
      weekScroll.scrollTop = HOUR_PX * 7.5
    })
  }
}

function renderAgenda(ctx: EventsCtx): void {
  const { nextHero, agendaGroups, agendaEmpty } = ctx.els
  if (!nextHero || !agendaGroups || !agendaEmpty) {
    return
  }
  const nowMs = getClockAnchor()
  const todayParts = getParts(new Date(nowMs), ctx.state.prefs.tz)
  const tomorrowKey = addDaysKey(todayParts.key, 1)
  const list = filteredEvents(ctx)

  const heroEv = list.find((ev) => !isEventPast(ev)) ?? null
  if (heroEv) {
    const cd = fmtCountdown(heroEv, nowMs)
    const startDt = new Date(heroEv.start)
    const loc =
      heroEv.format === 'virtual'
        ? heroEv.platform || 'Online'
        : `${heroEv.venue ?? ''} · ${heroEv.city ?? ''}`
    const rsvp = getRsvp(ctx, heroEv.id)
    nextHero.innerHTML = `
      <div class="nh-media"><img src="${heroEv.image}" alt="${escapeHtml(heroEv.title)}" /></div>
      <div class="nh-body">
        <div class="nh-top">
          <span class="fmt-pill is-${heroEv.format}"><i class="fmt-dot is-${heroEv.format}"></i>${formatLabel(heroEv.format)}</span>
          <span class="countdown-pill${cd.kind === 'live' ? ' is-live' : ''}" data-countdown-id="${heroEv.id}">${escapeHtml(cd.text)}</span>
        </div>
        <h3><button type="button" data-select-event="${heroEv.id}">${escapeHtml(heroEv.title)}</button></h3>
        <p>${escapeHtml(formatTimeOnly(startDt, ctx.state.prefs.tz, ctx.state.prefs.hourFmt))} · ${escapeHtml(loc)}</p>
        <div class="nh-foot">
          <button type="button" class="primary-pill" data-select-event="${heroEv.id}">View details</button>
          ${heroEv.format !== 'physical' ? `<button type="button" class="ghost-pill" data-open-room="${heroEv.id}">Pre-join room</button>` : ''}
          ${heroEv.format !== 'virtual' && rsvp.status === 'going' ? `<button type="button" class="ghost-pill" data-open-pass="${heroEv.id}">Open pass</button>` : ''}
        </div>
      </div>`
  } else {
    nextHero.innerHTML = ''
  }

  if (!list.length) {
    agendaGroups.innerHTML = ''
    agendaEmpty.hidden = false
    return
  }
  agendaEmpty.hidden = true

  const groups: Record<string, TempoEvent[]> = {}
  for (const ev of list) {
    const k = getParts(new Date(ev.start), ctx.state.prefs.tz).key
    if (!groups[k]) {
      groups[k] = []
    }
    groups[k].push(ev)
  }

  agendaGroups.innerHTML = Object.keys(groups)
    .sort()
    .map((dayKey) => {
      const heading = formatDayHeading(dayKey, todayParts.key, tomorrowKey)
      const cards = groups[dayKey]
        .map((ev) => {
          const s = new Date(ev.start)
          const e = new Date(s.getTime() + ev.durationMin * 60000)
          const st = getRsvp(ctx, ev.id).status
          const full = isEventFull(ev)
          const past = isEventPast(ev)
          const active = ev.id === ctx.state.activeEventId
          const cd = fmtCountdown(ev, nowMs)
          const host = MEMBERS[ev.hostId] ?? MEMBERS.maya
          const diffVenueTz =
            Boolean(ev.venueTz) &&
            tzShortLabel(s, ev.venueTz ?? '') !==
              tzShortLabel(s, ctx.state.prefs.tz)
          const origTime = diffVenueTz
            ? `${formatTimeOnly(s, ev.venueTz ?? '', ctx.state.prefs.hourFmt)} ${ev.city ?? ''}`
            : ''
          const locStr =
            ev.format === 'virtual'
              ? `${ev.platform ?? 'Online'} · Online`
              : ev.format === 'hybrid'
                ? `${ev.venue ?? ''}, ${ev.city ?? ''} + ${ev.platform ?? 'Online'}`
                : `${ev.venue ?? ''}, ${ev.city ?? ''}`
          const capTxt =
            ev.capacity === 0
              ? `${ev.goingCount} going`
              : full
                ? `Full · ${ev.goingCount}/${ev.capacity}`
                : `${ev.goingCount}/${ev.capacity} seats`
          const btnLabel =
            st === 'going'
              ? 'Going ✓'
              : st === 'maybe'
                ? 'Maybe'
                : st === 'waitlist'
                  ? 'Waitlisted'
                  : full
                    ? 'Waitlist'
                    : 'RSVP'
          return `
            <article class="ev-card${active ? ' is-active' : ''}${past ? ' is-past' : ''}">
              <div class="evc-time">
                <strong>${escapeHtml(formatTimeOnly(s, ctx.state.prefs.tz, ctx.state.prefs.hourFmt))}</strong>
                <span>to ${escapeHtml(formatTimeOnly(e, ctx.state.prefs.tz, ctx.state.prefs.hourFmt))}</span>
                ${origTime ? `<span class="evc-orig">${escapeHtml(origTime)}</span>` : ''}
              </div>
              <div class="evc-main">
                <div class="evc-badges">
                  <span class="fmt-pill is-${ev.format}"><i class="fmt-dot is-${ev.format}"></i>${formatLabel(ev.format)}</span>
                  <span class="countdown-pill${cd.kind === 'live' ? ' is-live' : cd.kind === 'past' ? ' is-past' : ''}" data-countdown-id="${ev.id}">${escapeHtml(cd.text)}</span>
                  <span class="cap-chip${full ? ' is-full' : ''}">${escapeHtml(capTxt)}</span>
                </div>
                <h4><button type="button" data-select-event="${ev.id}">${escapeHtml(ev.title)}</button></h4>
                <div class="evc-loc">${escapeHtml(locStr)}</div>
                <div class="evc-meta">
                  <button type="button" class="member-pill" data-open-member="${host.id}">
                    <img src="${host.avatar}" alt="" class="avatar xs${host.illus ? ' is-illus' : ''}" />
                    <span>${escapeHtml(host.name)}</span>
                  </button>
                  <span>#${escapeHtml(ev.topic)}</span>
                  <span>${escapeHtml(ev.price || 'Free')}</span>
                </div>
              </div>
              <div class="evc-side">
                <button type="button" class="evc-thumb" data-select-event="${ev.id}"><img src="${ev.image}" alt="" loading="lazy" /></button>
                <button type="button" class="rsvp-quick" data-quick-rsvp="${ev.id}" data-status="${st}">${btnLabel}</button>
              </div>
            </article>`
        })
        .join('')
      return `<section class="ag-group"><div class="ag-date-head${dayKey === todayParts.key ? ' is-today' : ''}">${escapeHtml(heading)}<span>${groups[dayKey].length}</span></div>${cards}</section>`
    })
    .join('')
}

function renderWorldMap(ctx: EventsCtx): void {
  const { mapCountEl, worldMapEl, worldMapFallback } = ctx.els
  const venues = filteredEvents(ctx).filter(
    (ev) =>
      ev.format !== 'virtual' &&
      typeof ev.lat === 'number' &&
      typeof ev.lng === 'number'
  )
  const scoped =
    ctx.state.cityFilter === 'all'
      ? venues
      : venues.filter((v) => v.city === ctx.state.cityFilter)
  if (mapCountEl) {
    mapCountEl.textContent = `${scoped.length} ${scoped.length === 1 ? 'venue' : 'venues'}`
  }
  ctx.root.querySelectorAll<HTMLElement>('[data-city]').forEach((b) => {
    if (b.dataset.city === ctx.state.cityFilter) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  if (!worldMapEl) {
    return
  }

  void ensureLeaflet()
    .then((L) => {
      if (cleanupIfDetached(ctx)) {
        return
      }
      if (worldMapFallback) {
        worldMapFallback.hidden = true
      }
      if (!ctx.state.worldMap) {
        const map = L.map(worldMapEl, { scrollWheelZoom: true }).setView(
          [39.5, 18],
          2
        )
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; OpenStreetMap'
        }).addTo(map)
        ctx.state.worldMap = map
      }
      const map = ctx.state.worldMap
      for (const m of ctx.state.worldMarkers) {
        map.removeLayer(m)
      }
      ctx.state.worldMarkers = []
      for (const ev of scoped) {
        if (typeof ev.lat !== 'number' || typeof ev.lng !== 'number') {
          continue
        }
        const icon = L.divIcon({
          className: '',
          html: `<div class="tempo-pin is-${ev.format}${ev.id === ctx.state.activeEventId ? ' is-active' : ''}"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
        const marker = L.marker([ev.lat, ev.lng], { icon }).addTo(map)
        marker.bindPopup(
          `<strong>${escapeHtml(ev.title)}</strong><br/>${escapeHtml(ev.venue)}, ${escapeHtml(ev.city)}`
        )
        marker.on('click', () => {
          ctx.state.activeEventId = ev.id
          switchCtxTab(ctx, 'event')
        })
        ctx.state.worldMarkers.push(marker)
      }
      setTimeout(() => {
        if (cleanupIfDetached(ctx) || !ctx.state.worldMap) {
          return
        }
        ctx.state.worldMap.invalidateSize()
        const cityMeta = CITY_COORDS[ctx.state.cityFilter]
        if (ctx.state.cityFilter !== 'all' && cityMeta) {
          ctx.state.worldMap.flyTo([cityMeta.lat, cityMeta.lng], cityMeta.zoom, {
            duration: 0.7
          })
        } else if (scoped.length === 1 && typeof scoped[0].lat === 'number' && typeof scoped[0].lng === 'number') {
          ctx.state.worldMap.setView([scoped[0].lat, scoped[0].lng], 12)
        } else if (scoped.length > 1) {
          const group = L.featureGroup(ctx.state.worldMarkers)
          ctx.state.worldMap.fitBounds(group.getBounds().pad(0.28), {
            maxZoom: 6
          })
        }
      }, 80)
    })
    .catch(() => {
      if (worldMapFallback) {
        worldMapFallback.hidden = false
        worldMapFallback.innerHTML =
          '<strong>Map tiles unavailable</strong><span>Use Agenda or Event Inspector for full street addresses and links.</span>'
      }
    })
}

function renderDaySummary(ctx: EventsCtx, dayKey: string): void {
  const { ctxPanelEvent } = ctx.els
  if (!ctxPanelEvent) {
    return
  }
  destroyMiniMap(ctx)
  const dayEvents = filteredEvents(ctx).filter(
    (ev) => getParts(new Date(ev.start), ctx.state.prefs.tz).key === dayKey
  )
  const todayKey = getParts(new Date(getClockAnchor()), ctx.state.prefs.tz).key
  const head = formatDayHeading(dayKey, todayKey, addDaysKey(todayKey, 1))
  ctxPanelEvent.innerHTML = `
    <div class="insp-head">
      <div class="ih-badges"><span class="fmt-pill is-hybrid">${dayEvents.length} scheduled</span></div>
      <h3>${escapeHtml(head)}</h3>
    </div>
    <div class="day-summary-list">
      ${
        dayEvents.length
          ? dayEvents
              .map(
                (ev) =>
                  `<button type="button" class="ds-btn" data-select-event="${ev.id}"><strong>${escapeHtml(ev.title)}</strong><span>${escapeHtml(formatTimeOnly(new Date(ev.start), ctx.state.prefs.tz, ctx.state.prefs.hourFmt))} · ${formatLabel(ev.format)}</span></button>`
              )
              .join('')
          : '<p class="empty-note">Nothing scheduled on this day yet.</p>'
      }
    </div>
    <button type="button" class="primary-pill" data-add-day="${dayKey}">Schedule event on this day</button>`
}

function renderInspector(ctx: EventsCtx): void {
  const { ctxPanelEvent, lightbox, lbImg, lbCap } = ctx.els
  if (!ctxPanelEvent) {
    return
  }
  const ev =
    ctx.state.events.find((e) => e.id === ctx.state.activeEventId) ??
    ctx.state.events[0]
  if (!ev) {
    return
  }

  destroyMiniMap(ctx)
  const rsvp = getRsvp(ctx, ev.id)
  const host = MEMBERS[ev.hostId] ?? MEMBERS.maya
  const start = new Date(ev.start)
  const end = new Date(start.getTime() + ev.durationMin * 60000)
  const cd = fmtCountdown(ev, getClockAnchor())
  const full = isEventFull(ev)
  const saved = ctx.state.savedIds.has(ev.id)
  const capPct =
    ev.capacity > 0 ? Math.min(100, Math.round((ev.goingCount / ev.capacity) * 100)) : 0
  const diffVenueTz =
    Boolean(ev.venueTz) &&
    tzShortLabel(start, ev.venueTz ?? '') !==
      tzShortLabel(start, ctx.state.prefs.tz)
  const yourDateStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: ctx.state.prefs.tz === 'local' ? undefined : ctx.state.prefs.tz
  }).format(start)

  const guests = ev.listedGuests.filter((id) => Boolean(MEMBERS[id]))
  const extraPrivate =
    ev.privateCount + (rsvp.status === 'going' && !rsvp.showCard ? 1 : 0)
  const showNina = rsvp.status === 'going' && rsvp.showCard

  const rsvpHtml =
    full && rsvp.status !== 'going'
      ? `
    <div class="waitlist-bar">
      <span>This event is at capacity.</span>
      <button type="button" class="rsvp-quick" data-rsvp-set="${rsvp.status === 'waitlist' ? 'none' : 'waitlist'}" data-status="${rsvp.status}">${rsvp.status === 'waitlist' ? 'On waitlist #3' : 'Join waitlist'}</button>
    </div>`
      : `
    <div class="rsvp-seg" role="group" aria-label="RSVP status">
      <button type="button" data-rsvp="going" data-rsvp-set="going" data-active="${rsvp.status === 'going'}">Going</button>
      <button type="button" data-rsvp="maybe" data-rsvp-set="maybe" data-active="${rsvp.status === 'maybe'}">Maybe</button>
      <button type="button" data-rsvp="none" data-rsvp-set="none" data-active="${rsvp.status === 'none'}">Can't go</button>
    </div>`

  const rsvpSub =
    rsvp.status === 'going' || rsvp.status === 'maybe'
      ? `
    <div class="rsvp-sub">
      <label class="pref-row">
        <span>Show my card in attendee list</span>
        <input type="checkbox" id="ev-insp-show-card" ${rsvp.showCard ? 'checked' : ''} />
      </label>
      ${
        ev.format !== 'virtual'
          ? `<div class="plus-one-row"><span>Bringing a guest (+1)</span><div class="stepper"><button type="button" id="ev-p1-dec" aria-label="Remove guest">−</button><span>${rsvp.plusOne || 0}</span><button type="button" id="ev-p1-inc" aria-label="Add guest">+</button></div></div>`
          : ''
      }
      <input type="text" class="note-input" id="ev-insp-note" value="${escapeHtml(rsvp.note || '')}" placeholder="Optional accessibility or dietary note…" aria-label="Attendee note" />
    </div>`
      : ''

  const locationCard =
    ev.format !== 'virtual'
      ? `
    <section class="insp-card">
      <div class="ic-head"><span>Location · ${escapeHtml(ev.city)}</span><button type="button" data-copy-addr="${escapeHtml(ev.address)}">Copy address</button></div>
      <p><strong>${escapeHtml(ev.venue)}</strong><br/>${escapeHtml(ev.address)}${ev.transit ? `<br/><span style="color:var(--ink-3)">${escapeHtml(ev.transit)}</span>` : ''}</p>
      <div class="mini-map-host" id="ev-insp-mini-map"></div>
      <div class="action-grid">
        <button type="button" data-fly-city="${escapeHtml(ev.city)}">Expand map</button>
        <a href="https://www.openstreetmap.org/?mlat=${ev.lat}&mlon=${ev.lng}#map=15/${ev.lat}/${ev.lng}" target="_blank" rel="noopener">Open OSM ↗</a>
      </div>
    </section>`
      : ''

  const virtualCard =
    ev.format !== 'physical'
      ? `
    <section class="insp-card">
      <div class="ic-head"><span>Online Room</span><button type="button" data-copy-link="${escapeHtml(ev.streamUrl)}">Copy link</button></div>
      <p><strong>${escapeHtml(ev.platform)}</strong><br/>Mic and camera default off when entering. Live captions supported.</p>
      <button type="button" class="primary-pill" style="justify-content:center" data-open-room="${ev.id}">Preview greenroom</button>
    </section>`
      : ''

  const qaHtml = ev.qa
    .map((q) => {
      const voted = ctx.state.votedQa.has(`${ev.id}:${q.id}`)
      return `
      <div class="qa-item">
        <button type="button" class="qa-up" data-vote-qa="${q.id}" aria-pressed="${voted}">▲<span>${q.votes + (voted ? 1 : 0)}</span></button>
        <div><div class="qa-txt">${escapeHtml(q.text)}</div><div class="qa-by">${escapeHtml(q.by)}</div></div>
      </div>`
    })
    .join('')

  ctxPanelEvent.innerHTML = `
    <button type="button" class="insp-hero" id="ev-insp-hero-btn" aria-label="Expand photo">
      <img src="${ev.image}" alt="${escapeHtml(ev.title)}" />
    </button>

    <div class="insp-head">
      <div class="ih-badges">
        <span class="fmt-pill is-${ev.format}"><i class="fmt-dot is-${ev.format}"></i>${formatLabel(ev.format)}</span>
        <span class="countdown-pill${cd.kind === 'live' ? ' is-live' : cd.kind === 'past' ? ' is-past' : ''}" data-countdown-id="${ev.id}">${escapeHtml(cd.text)}</span>
        <span class="cap-chip">${escapeHtml(ev.price || 'Free')}</span>
      </div>
      <h3>${escapeHtml(ev.title)}</h3>
      <div class="ih-time">${escapeHtml(yourDateStr)} · ${escapeHtml(formatTimeOnly(start, ctx.state.prefs.tz, ctx.state.prefs.hourFmt))}–${escapeHtml(formatTimeOnly(end, ctx.state.prefs.tz, ctx.state.prefs.hourFmt))} (${escapeHtml(tzShortLabel(start, ctx.state.prefs.tz))})</div>
      ${diffVenueTz ? `<div class="ih-orig">Venue local time: ${escapeHtml(formatTimeOnly(start, ev.venueTz ?? '', ctx.state.prefs.hourFmt))} (${escapeHtml(tzShortLabel(start, ev.venueTz ?? ''))})</div>` : ''}
    </div>

    <section class="rsvp-box">
      ${ev.capacity > 0 ? `<div class="cap-meter${full ? ' is-full' : ''}"><div class="cm-row"><span>${full ? 'Waitlist active' : `${ev.capacity - ev.goingCount} seats open`}</span><span>${ev.goingCount}/${ev.capacity}</span></div><div class="cm-track"><i style="width:${capPct}%"></i></div></div>` : ''}
      ${rsvpHtml}
      ${rsvpSub}
    </section>

    <div class="action-grid">
      ${
        ev.format !== 'virtual' && rsvp.status === 'going'
          ? `<button type="button" class="is-primary" data-open-pass="${ev.id}">QR Check-in Pass</button>`
          : '<button type="button" id="ev-insp-ics-btn">Add .ics</button>'
      }
      <button type="button" id="ev-insp-remind-btn" aria-pressed="${Boolean(rsvp.reminder)}">${rsvp.reminder ? 'Reminder on' : 'Remind me'}</button>
      <button type="button" id="ev-insp-save-btn" aria-pressed="${saved}">${saved ? 'Saved' : 'Save'}</button>
      <button type="button" id="ev-insp-copy-event">${ev.format !== 'virtual' && rsvp.status === 'going' ? 'Add .ics' : 'Copy link'}</button>
    </div>

    <section class="insp-card">
      <div class="ic-head"><span>About</span><span>#${escapeHtml(ev.topic)}</span></div>
      <p>${escapeHtml(ev.desc)}</p>
      ${ev.access.length ? `<div class="acc-chips">${ev.access.map((a) => `<span>${escapeHtml(a.replace('-', ' '))}</span>`).join('')}</div>` : ''}
    </section>

    ${locationCard}
    ${virtualCard}

    ${
      ev.runOfShow.length
        ? `<section class="insp-card"><div class="ic-head"><span>Run of show</span><span>${ev.durationMin} min</span></div><div class="run-list">${ev.runOfShow.map((slot) => `<div class="run-row"><time>${escapeHtml(formatTimeOnly(new Date(start.getTime() + slot.offsetMin * 60000), ctx.state.prefs.tz, ctx.state.prefs.hourFmt))}</time><span>${escapeHtml(slot.label)}</span></div>`).join('')}</div></section>`
        : ''
    }

    <section class="insp-card">
      <div class="ic-head"><span>Host &amp; attendees</span><span>Opt-out</span></div>
      <div class="guest-cluster">
        <button type="button" class="member-pill" data-open-member="${host.id}">
          <img src="${host.avatar}" alt="" class="avatar xs${host.illus ? ' is-illus' : ''}" />
          <span>${escapeHtml(host.name)} · Host</span>
        </button>
        ${guests
          .filter((id) => id !== host.id)
          .map((id) => {
            const m = MEMBERS[id]
            return `<button type="button" class="member-pill" data-open-member="${m.id}"><img src="${m.avatar}" alt="" class="avatar xs${m.illus ? ' is-illus' : ''}" /><span>${escapeHtml(m.name.split(' ')[0])}</span></button>`
          })
          .join('')}
        ${showNina ? `<button type="button" class="member-pill" data-open-member="nina"><img src="${MEMBERS.nina.avatar}" alt="" class="avatar xs" /><span>You</span></button>` : ''}
        <span class="priv-count-pill">+${extraPrivate} attending privately</span>
      </div>
    </section>

    <section class="insp-card">
      <div class="ic-head"><span>Questions (${ev.qa.length})</span></div>
      <form class="qa-form" id="ev-qa-form">
        <div class="qa-row">
          <input id="ev-qa-input" type="text" placeholder="Ask the host anything…" aria-label="Ask a question" />
          <button type="submit">Ask</button>
        </div>
        <label class="qa-anon"><input type="checkbox" id="ev-qa-anon-chk" ${ctx.state.prefs.anonQa ? 'checked' : ''} />Post anonymously</label>
      </form>
      ${qaHtml}
    </section>`

  ctxPanelEvent
    .querySelector('#ev-insp-hero-btn')
    ?.addEventListener('click', () => {
      if (!lightbox || !lbImg || !lbCap) {
        return
      }
      lbImg.src = ev.image
      lbCap.textContent = ev.title
      lightbox.hidden = false
    })

  ctxPanelEvent.querySelectorAll<HTMLElement>('[data-rsvp-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setRsvpStatus(ctx, ev.id, (btn.dataset.rsvpSet as RsvpStatus) || 'none')
    })
  })

  ctxPanelEvent
    .querySelector<HTMLInputElement>('#ev-insp-show-card')
    ?.addEventListener('change', (e) => {
      const target = e.currentTarget as HTMLInputElement
      const cur = getRsvp(ctx, ev.id)
      ctx.state.rsvps[ev.id] = { ...cur, showCard: target.checked }
      writeJsonStorage(RSVPS_KEY, ctx.state.rsvps)
      renderInspector(ctx)
      toast(
        target.checked
          ? 'Your card is listed for this event'
          : 'Attending privately'
      )
    })

  ctxPanelEvent.querySelector('#ev-p1-dec')?.addEventListener('click', () => {
    const cur = getRsvp(ctx, ev.id)
    ctx.state.rsvps[ev.id] = { ...cur, plusOne: Math.max(0, (cur.plusOne || 0) - 1) }
    writeJsonStorage(RSVPS_KEY, ctx.state.rsvps)
    renderInspector(ctx)
  })

  ctxPanelEvent.querySelector('#ev-p1-inc')?.addEventListener('click', () => {
    const cur = getRsvp(ctx, ev.id)
    ctx.state.rsvps[ev.id] = { ...cur, plusOne: Math.min(1, (cur.plusOne || 0) + 1) }
    writeJsonStorage(RSVPS_KEY, ctx.state.rsvps)
    renderInspector(ctx)
  })

  ctxPanelEvent
    .querySelector<HTMLInputElement>('#ev-insp-note')
    ?.addEventListener('change', (e) => {
      const target = e.currentTarget as HTMLInputElement
      const cur = getRsvp(ctx, ev.id)
      ctx.state.rsvps[ev.id] = { ...cur, note: target.value.trim() }
      writeJsonStorage(RSVPS_KEY, ctx.state.rsvps)
    })

  ctxPanelEvent
    .querySelector('#ev-insp-ics-btn')
    ?.addEventListener('click', () => {
      downloadFile(`${ev.id}.ics`, buildIcs([ev]))
      toast('Downloaded .ics invite')
    })

  ctxPanelEvent
    .querySelector('#ev-insp-copy-event')
    ?.addEventListener('click', () => {
      if (ev.format !== 'virtual' && rsvp.status === 'going') {
        downloadFile(`${ev.id}.ics`, buildIcs([ev]))
        toast('Downloaded .ics invite')
        return
      }
      void navigator.clipboard
        ?.writeText(`${location.origin}${location.pathname}#${ev.id}`)
        .catch(() => {
          // WHY: Clipboard writes can fail outside secure or user-permitted contexts.
        })
      toast('Event link copied')
    })

  ctxPanelEvent
    .querySelector('#ev-insp-remind-btn')
    ?.addEventListener('click', () => {
      const cur = getRsvp(ctx, ev.id)
      const nextRem = !cur.reminder
      ctx.state.rsvps[ev.id] = { ...cur, reminder: nextRem }
      writeJsonStorage(RSVPS_KEY, ctx.state.rsvps)
      renderInspector(ctx)
      toast(nextRem ? 'Reminder set (1 hour before)' : 'Reminder cleared')
    })

  ctxPanelEvent
    .querySelector('#ev-insp-save-btn')
    ?.addEventListener('click', () => {
      if (ctx.state.savedIds.has(ev.id)) {
        ctx.state.savedIds.delete(ev.id)
        toast('Removed from saved')
      } else {
        ctx.state.savedIds.add(ev.id)
        toast('Saved event')
      }
      writeJsonStorage(SAVED_KEY, [...ctx.state.savedIds])
      renderInspector(ctx)
      renderGoingTab(ctx)
    })

  ctxPanelEvent
    .querySelector('#ev-qa-form')
    ?.addEventListener('submit', (e) => {
      e.preventDefault()
      const inp = ctxPanelEvent.querySelector<HTMLInputElement>('#ev-qa-input')
      const anon = Boolean(
        ctxPanelEvent.querySelector<HTMLInputElement>('#ev-qa-anon-chk')
          ?.checked
      )
      const txt = (inp?.value || '').trim()
      if (!txt) {
        return
      }
      const newQ: QaItem = {
        id: `q-${Date.now()}`,
        by: anon ? 'Anonymous attendee' : 'Nina Alvarez',
        text: txt,
        votes: 1,
        anon
      }
      ev.qa.unshift(newQ)
      ctx.state.votedQa.add(`${ev.id}:${newQ.id}`)
      renderInspector(ctx)
      toast(anon ? 'Question posted anonymously' : 'Question posted')
    })

  if (
    ev.format !== 'virtual' &&
    typeof ev.lat === 'number' &&
    typeof ev.lng === 'number'
  ) {
    const miniHost = ctxPanelEvent.querySelector('#ev-insp-mini-map')
    if (miniHost) {
      const lat = ev.lat
      const lng = ev.lng
      void ensureLeaflet()
        .then((L) => {
          if (
            cleanupIfDetached(ctx) ||
            !document.body.contains(miniHost) ||
            ctx.state.activeEventId !== ev.id
          ) {
            return
          }
          destroyMiniMap(ctx)
          ctx.state.miniMapEventId = ev.id
          const mini = L.map(miniHost, {
            zoomControl: false,
            attributionControl: false,
            dragging: false,
            scrollWheelZoom: false
          }).setView([lat, lng], 14)
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18
          }).addTo(mini)
          const icon = L.divIcon({
            className: '',
            html: `<div class="tempo-pin is-${ev.format} is-active"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
          })
          L.marker([lat, lng], { icon }).addTo(mini)
          ctx.state.miniMap = mini
          setTimeout(() => {
            if (ctx.state.miniMap && ctx.state.miniMapEventId === ev.id) {
              ctx.state.miniMap.invalidateSize()
            }
          }, 60)
        })
        .catch(() => {
          // WHY: Mini-map is optional progressive enhancement when tile/script CDN is unreachable.
        })
    }
  }
}

function detectConflicts(goingEvents: TempoEvent[]): [TempoEvent, TempoEvent][] {
  const pairs: [TempoEvent, TempoEvent][] = []
  for (let i = 0; i < goingEvents.length; i++) {
    for (let j = i + 1; j < goingEvents.length; j++) {
      const a = goingEvents[i]
      const b = goingEvents[j]
      const aS = new Date(a.start).getTime()
      const aE = aS + a.durationMin * 60000
      const bS = new Date(b.start).getTime()
      const bE = bS + b.durationMin * 60000
      if (aS < bE && bS < aE) {
        pairs.push([a, b])
      }
    }
  }
  return pairs
}

function makeGoingSection(
  ctx: EventsCtx,
  label: string,
  arr: TempoEvent[]
): string {
  if (!arr.length) {
    return ''
  }
  return `
    <div class="going-group">
      <span class="ctx-label">${label} (${arr.length})</span>
      ${arr
        .map(
          (ev) =>
            `<button type="button" class="gg-item" data-select-event="${ev.id}"><strong>${escapeHtml(ev.title)}</strong><span>${escapeHtml(getParts(new Date(ev.start), ctx.state.prefs.tz).key)} · ${escapeHtml(formatTimeOnly(new Date(ev.start), ctx.state.prefs.tz, ctx.state.prefs.hourFmt))}</span></button>`
        )
        .join('')}
    </div>`
}

function renderGoingTab(ctx: EventsCtx): void {
  const { goingCountBadge, conflictBanner, conflictText, goingSections } =
    ctx.els
  const going = ctx.state.events.filter(
    (e) => getRsvp(ctx, e.id).status === 'going'
  )
  const maybe = ctx.state.events.filter(
    (e) => getRsvp(ctx, e.id).status === 'maybe'
  )
  const wait = ctx.state.events.filter(
    (e) => getRsvp(ctx, e.id).status === 'waitlist'
  )
  const saved = ctx.state.events.filter((e) => ctx.state.savedIds.has(e.id))

  if (goingCountBadge) {
    goingCountBadge.textContent = String(going.length)
  }

  const conflicts = detectConflicts(going)
  if (conflictBanner && conflictText) {
    conflictBanner.hidden = conflicts.length === 0
    if (conflicts.length) {
      const [a, b] = conflicts[0]
      conflictText.innerHTML = `<strong>Schedule overlap</strong>${escapeHtml(a.title)} overlaps with ${escapeHtml(b.title)}.`
    }
  }

  if (!goingSections) {
    return
  }
  const html =
    makeGoingSection(ctx, 'Going', going) +
    makeGoingSection(ctx, 'Maybe', maybe) +
    makeGoingSection(ctx, 'Waitlist', wait) +
    makeGoingSection(ctx, 'Saved', saved)
  goingSections.innerHTML =
    html || '<p class="empty-note">RSVP or save events to track them here.</p>'
}

function setRsvpStatus(
  ctx: EventsCtx,
  id: string,
  status: RsvpStatus
): void {
  const ev = ctx.state.events.find((e) => e.id === id)
  if (!ev) {
    return
  }
  const prev = getRsvp(ctx, id)
  if (prev.status === 'going' && status !== 'going') {
    ev.goingCount = Math.max(0, ev.goingCount - 1)
  }
  if (prev.status !== 'going' && status === 'going') {
    ev.goingCount += 1
  }
  ctx.state.rsvps[id] = {
    ...prev,
    status,
    showCard: prev.showCard ?? ctx.state.prefs.showCard
  }
  writeJsonStorage(RSVPS_KEY, ctx.state.rsvps)
  if (status === 'going') {
    toast("You're going")
  } else if (status === 'maybe') {
    toast('Marked as maybe')
  } else if (status === 'waitlist') {
    toast('Added to waitlist')
  } else {
    toast('RSVP cleared')
  }
  renderAll(ctx)
}

function switchCtxTab(ctx: EventsCtx, tab: CtxTab): void {
  const { ctxPanelEvent, ctxPanelGoing, ctxPanelFilters } = ctx.els
  ctx.state.ctxTab = tab
  ctx.root.querySelectorAll<HTMLElement>('[data-ctx-tab]').forEach((b) => {
    if (b.dataset.ctxTab === tab) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  if (ctxPanelEvent) {
    ctxPanelEvent.hidden = tab !== 'event'
  }
  if (ctxPanelGoing) {
    ctxPanelGoing.hidden = tab !== 'going'
  }
  if (ctxPanelFilters) {
    ctxPanelFilters.hidden = tab !== 'filters'
  }
  if (tab === 'going') {
    renderGoingTab(ctx)
  }
  if (tab === 'event') {
    renderInspector(ctx)
  }
}

function switchView(ctx: EventsCtx, view: CalendarView): void {
  const { viewMonth, viewWeek, viewAgenda, viewMap } = ctx.els
  ctx.state.view = view
  ctx.root.dataset.view = view
  if (viewMonth) {
    viewMonth.hidden = view !== 'month'
  }
  if (viewWeek) {
    viewWeek.hidden = view !== 'week'
  }
  if (viewAgenda) {
    viewAgenda.hidden = view !== 'agenda'
  }
  if (viewMap) {
    viewMap.hidden = view !== 'map'
  }
  ctx.root.querySelectorAll<HTMLElement>('[data-set-view]').forEach((b) => {
    if (b.dataset.setView === view) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  updatePeriodLabel(ctx)
  requestAnimationFrame(() => moveViewGlider(ctx))
  if (view === 'month') {
    renderMonth(ctx)
  } else if (view === 'week') {
    renderWeek(ctx)
  } else if (view === 'agenda') {
    renderAgenda(ctx)
  } else {
    renderWorldMap(ctx)
  }
}

function renderAll(ctx: EventsCtx): void {
  updateFilterRibbon(ctx)
  updatePeriodLabel(ctx)
  if (ctx.state.view === 'month') {
    renderMonth(ctx)
  } else if (ctx.state.view === 'week') {
    renderWeek(ctx)
  } else if (ctx.state.view === 'agenda') {
    renderAgenda(ctx)
  } else {
    renderWorldMap(ctx)
  }
  renderGoingTab(ctx)
  if (ctx.state.ctxTab === 'event') {
    renderInspector(ctx)
  }
}

function openDrawer(ctx: EventsCtx): void {
  if (ctx.els.contextPane) {
    ctx.els.contextPane.dataset.drawer = 'true'
  }
  if (ctx.els.drawerScrim) {
    ctx.els.drawerScrim.hidden = false
  }
}

function closeDrawer(ctx: EventsCtx): void {
  if (ctx.els.contextPane) {
    delete ctx.els.contextPane.dataset.drawer
  }
  if (ctx.els.drawerScrim) {
    ctx.els.drawerScrim.hidden = true
  }
}

function openEvent(ctx: EventsCtx, id: string): void {
  ctx.state.activeEventId = id
  const ev = ctx.state.events.find((e) => e.id === id)
  if (ev) {
    ctx.state.selectedDayKey = getParts(
      new Date(ev.start),
      ctx.state.prefs.tz
    ).key
  }
  switchCtxTab(ctx, 'event')
  if (ctx.state.view === 'month') {
    renderMonth(ctx)
  } else if (ctx.state.view === 'week') {
    renderWeek(ctx)
  } else if (ctx.state.view === 'agenda') {
    renderAgenda(ctx)
  } else {
    renderWorldMap(ctx)
  }
  if (window.innerWidth <= 1080) {
    openDrawer(ctx)
  }
}

function toggleZen(ctx: EventsCtx, force?: boolean): void {
  const next =
    typeof force === 'boolean' ? force : ctx.root.dataset.zen !== 'true'
  ctx.root.dataset.zen = String(next)
  ctx.els.zenBtn?.setAttribute('aria-pressed', String(next))
  setTimeout(() => {
    if (cleanupIfDetached(ctx)) {
      return
    }
    moveViewGlider(ctx)
    if (ctx.state.worldMap && ctx.state.view === 'map') {
      ctx.state.worldMap.invalidateSize()
    }
  }, 60)
  toast(next ? 'Canvas expanded (F to restore)' : 'Inspector restored')
}

function closeMemberPopover(ctx: EventsCtx): void {
  if (ctx.els.memberCardPop && !ctx.els.memberCardPop.hidden) {
    ctx.els.memberCardPop.hidden = true
  }
}

function openMemberCard(
  ctx: EventsCtx,
  memberId: string,
  anchorEl: HTMLElement
): void {
  const { memberCardPop } = ctx.els
  const m = MEMBERS[memberId]
  if (!m || !memberCardPop) {
    return
  }
  const showCity = memberId === 'nina' ? ctx.state.prefs.showCity : true
  memberCardPop.innerHTML = `
    <div class="mc-top">
      <img src="${m.avatar}" alt="" class="avatar${m.illus ? ' is-illus' : ''}" />
      <div><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.handle)} · ${escapeHtml(m.role)}</span></div>
    </div>
    <p class="mc-bio">${escapeHtml(m.bio)}</p>
    <div class="mc-meta">
      ${showCity ? `<span>${escapeHtml(m.city)}</span>` : '<span>City hidden</span>'}
      <span>· ${m.mutual} mutual events</span>
    </div>
    <div class="mc-foot">
      <span>Compact card · no profile</span>
      <button type="button" class="mini-pill-btn" data-copy-handle="${escapeHtml(m.handle)}">Copy handle</button>
    </div>`
  memberCardPop.hidden = false
  const r = anchorEl.getBoundingClientRect()
  const left = Math.min(window.innerWidth - 282, Math.max(12, r.left - 18))
  const top =
    r.bottom + 8 + 180 > window.innerHeight
      ? Math.max(12, r.top - 178)
      : r.bottom + 8
  memberCardPop.style.left = `${left}px`
  memberCardPop.style.top = `${top}px`
}

function openPassModal(ctx: EventsCtx, evId: string): void {
  const { passModal, passFormat, passHeading, passMeta, passCode, qrShell } =
    ctx.els
  const ev = ctx.state.events.find((e) => e.id === evId)
  if (!ev || !passModal || !passFormat || !passHeading || !passMeta || !passCode || !qrShell) {
    return
  }
  ctx.state.passEventId = evId
  const code = passCodeFor(evId)
  const rsvp = getRsvp(ctx, evId)
  const s = new Date(ev.start)
  passFormat.textContent = `${formatLabel(ev.format).toUpperCase()} PASS`
  passHeading.textContent = ev.title
  passMeta.innerHTML = `${escapeHtml(ev.venue)}, ${escapeHtml(ev.city)}<br/>${escapeHtml(formatTimeOnly(s, ev.venueTz || ctx.state.prefs.tz, ctx.state.prefs.hourFmt))} local · ${rsvp.plusOne ? '2 seats' : '1 seat'}${rsvp.note ? `<br/>Note: ${escapeHtml(rsvp.note)}` : ''}`
  passCode.textContent = code
  qrShell.innerHTML = ''
  passModal.hidden = false

  const payload = JSON.stringify({
    pass: code,
    event: ev.id,
    seats: 1 + (rsvp.plusOne || 0)
  })
  const cs = getComputedStyle(ctx.root)
  const fg = cs.getPropertyValue('--qr-fg').trim() || '#111111'
  const bg = cs.getPropertyValue('--qr-bg').trim() || '#ffffff'

  void ensureQr()
    .then((QR) => {
      if (cleanupIfDetached(ctx)) {
        return
      }
      qrShell.innerHTML = ''
      new QR(qrShell, {
        text: payload,
        width: 168,
        height: 168,
        colorDark: fg,
        colorLight: bg,
        correctLevel: QR.CorrectLevel.M
      })
    })
    .catch(() => {
      const c = document.createElement('canvas')
      c.width = 168
      c.height = 168
      const g = c.getContext('2d')
      if (!g) {
        return
      }
      g.fillStyle = bg
      g.fillRect(0, 0, 168, 168)
      g.fillStyle = fg
      for (let y = 0; y < 21; y++) {
        for (let x = 0; x < 21; x++) {
          const corner =
            (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13)
          if (
            corner ||
            (x * 7 + y * 13 + code.charCodeAt(x % code.length)) % 3 === 0
          ) {
            g.fillRect(x * 8, y * 8, 7, 7)
          }
        }
      }
      qrShell.appendChild(c)
    })
}

function syncRoomUI(ctx: EventsCtx): void {
  const {
    roomMicBtn,
    roomCamBtn,
    roomAudioOnly,
    roomCaptionsBtn,
    roomStage,
    roomStatePill
  } = ctx.els
  if (roomMicBtn) {
    roomMicBtn.setAttribute('aria-pressed', String(ctx.state.roomMic))
    roomMicBtn.textContent = `Mic: ${ctx.state.roomMic ? 'On' : 'Off'}`
  }
  if (roomCamBtn) {
    roomCamBtn.setAttribute('aria-pressed', String(ctx.state.roomCam))
    roomCamBtn.textContent = `Cam: ${ctx.state.roomCam ? 'On' : 'Off'}`
  }
  if (roomAudioOnly) {
    roomAudioOnly.setAttribute('aria-pressed', String(ctx.state.roomAudioOnly))
  }
  if (roomCaptionsBtn) {
    roomCaptionsBtn.setAttribute('aria-pressed', String(ctx.state.roomCaptions))
    roomCaptionsBtn.textContent = `Captions: ${ctx.state.roomCaptions ? 'On' : 'Off'}`
  }
  if (roomStage) {
    roomStage.classList.toggle(
      'is-cam-on',
      ctx.state.roomCam && !ctx.state.roomAudioOnly
    )
  }
  if (roomStatePill) {
    const camTxt = ctx.state.roomAudioOnly
      ? 'Audio-only'
      : ctx.state.roomCam
        ? 'Camera on'
        : 'Camera off'
    roomStatePill.textContent = `${ctx.state.roomMic ? 'Mic on' : 'Mic off'} · ${camTxt}`
  }
}

function openRoomModal(ctx: EventsCtx, evId: string): void {
  const { roomModal, roomHeading } = ctx.els
  const ev = ctx.state.events.find((e) => e.id === evId)
  if (!ev || !roomModal || !roomHeading) {
    return
  }
  ctx.state.roomEventId = evId
  ctx.state.roomMic = false
  ctx.state.roomCam = false
  ctx.state.roomAudioOnly = false
  ctx.state.roomCaptions = true
  roomHeading.textContent = ev.platform || 'Pre-join greenroom'
  syncRoomUI(ctx)
  roomModal.hidden = false
}

function setNewEventFormat(ctx: EventsCtx, fmt: EventFormat): void {
  const { eventForm, neVirtualFields, nePhysicalFields } = ctx.els
  ctx.state.neFormat = fmt
  eventForm?.querySelectorAll<HTMLElement>('[data-ne-format]').forEach((b) => {
    if (b.dataset.neFormat === fmt) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  if (neVirtualFields) {
    neVirtualFields.hidden = fmt === 'physical'
  }
  if (nePhysicalFields) {
    nePhysicalFields.hidden = fmt === 'virtual'
  }
}

function openNewEventModal(
  ctx: EventsCtx,
  prefillDate?: string,
  prefillTime?: string
): void {
  const {
    eventModal,
    neTitle,
    neDate,
    neTime,
    neDuration,
    neVenue,
    neStreamUrl,
    neCapacity,
    nePrice,
    neDesc,
    neTzNote
  } = ctx.els
  if (!eventModal || !neTitle || !neDate || !neTime) {
    return
  }
  closeMemberPopover(ctx)
  neTitle.value = ''
  neDate.value = prefillDate || ctx.state.selectedDayKey || '2026-12-20'
  neTime.value = prefillTime || '18:00'
  if (neDuration) {
    neDuration.value = '60'
  }
  if (neVenue) {
    neVenue.value = ''
  }
  if (neStreamUrl) {
    neStreamUrl.value = ''
  }
  if (neCapacity) {
    neCapacity.value = ''
  }
  if (nePrice) {
    nePrice.value = ''
  }
  if (neDesc) {
    neDesc.value = ''
  }
  if (neTzNote) {
    neTzNote.textContent = `Timezone: ${ctx.state.prefs.tz === 'local' ? 'Local clock' : ctx.state.prefs.tz}`
  }
  setNewEventFormat(ctx, 'virtual')
  eventModal.hidden = false
  neTitle.focus()
}

function resetFilters(ctx: EventsCtx): void {
  ctx.state.format = 'all'
  ctx.state.topic = ''
  ctx.state.search = ''
  ctx.state.freeOnly = false
  ctx.state.hidePast = false
  ctx.state.hideFull = false
  if (ctx.els.searchInput) {
    ctx.els.searchInput.value = ''
  }
  if (ctx.els.fltFree) {
    ctx.els.fltFree.checked = false
  }
  if (ctx.els.fltHidePast) {
    ctx.els.fltHidePast.checked = false
  }
  if (ctx.els.fltHideFull) {
    ctx.els.fltHideFull.checked = false
  }
  renderAll(ctx)
}

function getCommands(ctx: EventsCtx): Command[] {
  return [
    {
      label: 'View: Month calendar',
      meta: '1',
      run: () => switchView(ctx, 'month')
    },
    {
      label: 'View: Week timeline',
      meta: '2',
      run: () => switchView(ctx, 'week')
    },
    {
      label: 'View: Agenda list',
      meta: '3',
      run: () => switchView(ctx, 'agenda')
    },
    {
      label: 'View: Venue map',
      meta: '4',
      run: () => switchView(ctx, 'map')
    },
    {
      label: 'Jump to today',
      meta: 'G',
      run: () =>
        ctx.root
          .querySelector<HTMLButtonElement>('[data-action="go-today"]')
          ?.click()
    },
    {
      label: 'Host new event',
      meta: 'N',
      run: () => openNewEventModal(ctx)
    },
    {
      label: 'Export Going schedule (.ics)',
      meta: '.ics',
      run: () =>
        ctx.root.querySelector<HTMLButtonElement>('#ev-export-all-ics')?.click()
    },
    ...ctx.state.events.map((ev) => ({
      label: ev.title,
      meta: formatLabel(ev.format),
      run: () => openEvent(ctx, ev.id)
    })),
    ...[
      'local',
      'Asia/Tbilisi',
      'UTC',
      'Europe/London',
      'America/New_York',
      'Asia/Tokyo'
    ].map((tz) => ({
      label: `Timezone: ${tz}`,
      meta: 'TZ',
      run: () => {
        ctx.state.prefs.tz = tz
        writeJsonStorage(PREFS_KEY, ctx.state.prefs)
        syncPrivacyUI(ctx)
        renderAll(ctx)
        toast(`Timezone: ${tz}`)
      }
    })),
    {
      label: 'Appearance / Theme picker',
      meta: 'T',
      run: () => document.getElementById('tp-panel')?.togglePopover?.()
    },
    {
      label: 'Play / Pause music',
      meta: 'Space',
      run: () => document.dispatchEvent(new CustomEvent('player:toggle'))
    },
    {
      label: 'Next track',
      meta: 'Audio',
      run: () => document.dispatchEvent(new CustomEvent('player:next'))
    }
  ]
}

function renderPalette(ctx: EventsCtx): void {
  const { palInput, palList, palette } = ctx.els
  if (!palInput || !palList || !palette) {
    return
  }
  const q = palInput.value.trim().toLowerCase()
  const filtered = getCommands(ctx).filter(
    (c) =>
      !q ||
      c.label.toLowerCase().includes(q) ||
      c.meta.toLowerCase().includes(q)
  )
  ctx.state.palIdx = Math.min(ctx.state.palIdx, Math.max(0, filtered.length - 1))
  palList.innerHTML = ''
  filtered.forEach((cmd, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'pal-item'
    if (i === ctx.state.palIdx) {
      b.dataset.selected = 'true'
    }
    b.innerHTML = `<span>${escapeHtml(cmd.label)}</span><span>${escapeHtml(cmd.meta)}</span>`
    b.addEventListener('click', () => {
      palette.hidden = true
      cmd.run()
    })
    palList.appendChild(b)
  })
}

function openPalette(ctx: EventsCtx): void {
  const { palette, palInput } = ctx.els
  if (!palette || !palInput) {
    return
  }
  closeMemberPopover(ctx)
  palette.hidden = false
  palInput.value = ''
  ctx.state.palIdx = 0
  renderPalette(ctx)
  palInput.focus()
}

function handleRootClick(ctx: EventsCtx, e: MouseEvent): void {
  const target = e.target as Element | null
  if (!target) {
    return
  }

  const selEv = target.closest<HTMLElement>('[data-select-event]')
  if (selEv?.dataset.selectEvent) {
    openEvent(ctx, selEv.dataset.selectEvent)
    return
  }

  const openDay = target.closest<HTMLElement>('[data-open-day]')
  if (openDay?.dataset.openDay) {
    ctx.state.selectedDayKey = openDay.dataset.openDay
    switchCtxTab(ctx, 'event')
    renderDaySummary(ctx, openDay.dataset.openDay)
    if (window.innerWidth <= 1080) {
      openDrawer(ctx)
    }
    return
  }

  const addDay = target.closest<HTMLElement>('[data-add-day]')
  if (addDay?.dataset.addDay) {
    openNewEventModal(ctx, addDay.dataset.addDay, '18:00')
    return
  }

  const addSlot = target.closest<HTMLElement>('[data-add-slot]')
  if (addSlot?.dataset.addSlot) {
    const [d, t] = addSlot.dataset.addSlot.split('|')
    openNewEventModal(ctx, d, t)
    return
  }

  const quickRsvp = target.closest<HTMLElement>('[data-quick-rsvp]')
  if (quickRsvp?.dataset.quickRsvp) {
    const id = quickRsvp.dataset.quickRsvp
    const ev = ctx.state.events.find((x) => x.id === id)
    if (!ev) {
      return
    }
    const cur = getRsvp(ctx, id).status
    if (cur === 'going' || cur === 'waitlist') {
      setRsvpStatus(ctx, id, 'none')
    } else if (isEventFull(ev)) {
      setRsvpStatus(ctx, id, 'waitlist')
    } else {
      setRsvpStatus(ctx, id, 'going')
    }
    return
  }

  const memberBtn = target.closest<HTMLElement>('[data-open-member]')
  if (memberBtn?.dataset.openMember) {
    e.stopPropagation()
    openMemberCard(ctx, memberBtn.dataset.openMember, memberBtn)
    return
  }

  const copyHandle = target.closest<HTMLElement>('[data-copy-handle]')
  if (copyHandle?.dataset.copyHandle) {
    void navigator.clipboard
      ?.writeText(copyHandle.dataset.copyHandle)
      .catch(() => {
        // WHY: Clipboard writes can fail outside secure or user-permitted contexts.
      })
    toast(`Copied ${copyHandle.dataset.copyHandle}`)
    return
  }

  const copyAddr = target.closest<HTMLElement>('[data-copy-addr]')
  if (copyAddr?.dataset.copyAddr) {
    void navigator.clipboard
      ?.writeText(copyAddr.dataset.copyAddr)
      .catch(() => {
        // WHY: Clipboard writes can fail outside secure or user-permitted contexts.
      })
    toast('Address copied')
    return
  }

  const copyLink = target.closest<HTMLElement>('[data-copy-link]')
  if (copyLink?.dataset.copyLink) {
    void navigator.clipboard
      ?.writeText(copyLink.dataset.copyLink)
      .catch(() => {
        // WHY: Clipboard writes can fail outside secure or user-permitted contexts.
      })
    toast('Room link copied')
    return
  }

  const flyCity = target.closest<HTMLElement>('[data-fly-city]')
  if (flyCity?.dataset.flyCity) {
    ctx.state.cityFilter = flyCity.dataset.flyCity
    switchView(ctx, 'map')
    return
  }

  const passBtn = target.closest<HTMLElement>('[data-open-pass]')
  if (passBtn?.dataset.openPass) {
    openPassModal(ctx, passBtn.dataset.openPass)
    return
  }

  const roomBtn = target.closest<HTMLElement>('[data-open-room]')
  if (roomBtn?.dataset.openRoom) {
    openRoomModal(ctx, roomBtn.dataset.openRoom)
    return
  }

  const voteBtn = target.closest<HTMLElement>('[data-vote-qa]')
  if (voteBtn?.dataset.voteQa) {
    const key = `${ctx.state.activeEventId}:${voteBtn.dataset.voteQa}`
    if (ctx.state.votedQa.has(key)) {
      ctx.state.votedQa.delete(key)
    } else {
      ctx.state.votedQa.add(key)
    }
    renderInspector(ctx)
    return
  }

  const topicBtn = target.closest<HTMLElement>('[data-filter-topic]')
  if (topicBtn?.dataset.filterTopic) {
    ctx.state.topic =
      ctx.state.topic === topicBtn.dataset.filterTopic
        ? ''
        : topicBtn.dataset.filterTopic
    renderAll(ctx)
    return
  }

  const cityBtn = target.closest<HTMLElement>('[data-city]')
  if (cityBtn?.dataset.city) {
    ctx.state.cityFilter = cityBtn.dataset.city
    renderWorldMap(ctx)
    return
  }

  const dayCell = target.closest<HTMLElement>('.day-cell')
  if (dayCell?.dataset.dayKey && !target.closest('button')) {
    ctx.state.selectedDayKey = dayCell.dataset.dayKey
    renderMonth(ctx)
    switchCtxTab(ctx, 'event')
    renderDaySummary(ctx, dayCell.dataset.dayKey)
  }
}

function handleKeydown(ctx: EventsCtx, e: KeyboardEvent): void {
  if (cleanupIfDetached(ctx)) {
    return
  }
  const { lightbox, passModal, roomModal, palette, eventModal, memberCardPop, contextPane } =
    ctx.els
  const tag = (e.target as HTMLElement | null)?.tagName ?? ''
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (palette?.hidden) {
      openPalette(ctx)
    } else if (palette) {
      palette.hidden = true
    }
    return
  }
  if (e.key === 'Escape') {
    if (lightbox && !lightbox.hidden) {
      lightbox.hidden = true
      return
    }
    if (passModal && !passModal.hidden) {
      passModal.hidden = true
      return
    }
    if (roomModal && !roomModal.hidden) {
      roomModal.hidden = true
      return
    }
    if (palette && !palette.hidden) {
      palette.hidden = true
      return
    }
    if (eventModal && !eventModal.hidden) {
      eventModal.hidden = true
      return
    }
    if (memberCardPop && !memberCardPop.hidden) {
      closeMemberPopover(ctx)
      return
    }
    if (contextPane?.dataset.drawer === 'true') {
      closeDrawer(ctx)
      return
    }
    if (ctx.root.dataset.zen === 'true') {
      toggleZen(ctx, false)
    }
    return
  }
  if (
    typing ||
    (palette && !palette.hidden) ||
    (eventModal && !eventModal.hidden) ||
    (passModal && !passModal.hidden) ||
    (roomModal && !roomModal.hidden)
  ) {
    return
  }

  const k = e.key.toLowerCase()
  if (k === '1') {
    switchView(ctx, 'month')
  } else if (k === '2') {
    switchView(ctx, 'week')
  } else if (k === '3') {
    switchView(ctx, 'agenda')
  } else if (k === '4') {
    switchView(ctx, 'map')
  } else if (k === 'g') {
    ctx.root.querySelector<HTMLButtonElement>('[data-action="go-today"]')?.click()
  } else if (k === 'f') {
    e.preventDefault()
    toggleZen(ctx)
  } else if (k === 'n') {
    e.preventDefault()
    openNewEventModal(ctx)
  }
}

function handleEventFormSubmit(ctx: EventsCtx, e: SubmitEvent): void {
  e.preventDefault()
  const {
    eventForm,
    eventModal,
    neTitle,
    neDesc,
    neDate,
    neTime,
    neDuration,
    neCity,
    neVenue,
    neTopic,
    nePlatform,
    neStreamUrl,
    neCapacity,
    nePrice
  } = ctx.els
  if (!eventForm || !eventModal || !neTitle || !neDesc || !neDate || !neTime) {
    return
  }
  const title = neTitle.value.trim()
  const desc = neDesc.value.trim()
  if (!title || !desc || !neDate.value || !neTime.value) {
    return
  }

  const startDt = dateFromLocalInput(neDate.value, neTime.value, ctx.state.prefs.tz)
  const city = neCity?.value || 'Tbilisi'
  const coords = CITY_COORDS[city] ?? CITY_COORDS.Tbilisi
  const access = Array.from(
    eventForm.querySelectorAll<HTMLInputElement>('.acc-checks input:checked')
  ).map((c) => c.value)
  const newEv: TempoEvent = {
    id: `ev-c-${Date.now()}`,
    title,
    format: ctx.state.neFormat,
    topic: neTopic?.value || 'community',
    start: startDt.toISOString(),
    durationMin: Number(neDuration?.value) || 60,
    hostId: 'nina',
    city: ctx.state.neFormat === 'virtual' ? '' : city,
    venue:
      ctx.state.neFormat === 'virtual'
        ? ''
        : neVenue?.value.trim() || `${city} Studio`,
    address: ctx.state.neFormat === 'virtual' ? '' : `${city} Center`,
    transit: '',
    lat: ctx.state.neFormat === 'virtual' ? null : coords.lat,
    lng: ctx.state.neFormat === 'virtual' ? null : coords.lng,
    venueTz: ctx.state.neFormat === 'virtual' ? ctx.state.prefs.tz : coords.tz,
    platform:
      ctx.state.neFormat === 'physical'
        ? ''
        : nePlatform?.value || 'Tempo Live Room',
    streamUrl:
      ctx.state.neFormat === 'physical'
        ? ''
        : neStreamUrl?.value.trim() || 'https://meet.tempo.local/live',
    capacity: Math.max(0, Number(neCapacity?.value) || 0),
    goingCount: 1,
    privateCount: 0,
    listedGuests: ctx.state.prefs.showCard ? ['nina'] : [],
    price: nePrice?.value.trim() || 'Free',
    access,
    image: ctx.state.neFormat === 'virtual' ? PHOTOS.desk : PHOTOS.meetup,
    desc,
    runOfShow: [{ offsetMin: 0, label: 'Event begins' }],
    qa: []
  }

  ctx.state.events.push(newEv)
  ctx.state.customEvents.push(newEv)
  writeJsonStorage(CUSTOM_KEY, ctx.state.customEvents)
  ctx.state.rsvps[newEv.id] = {
    status: 'going',
    plusOne: 0,
    showCard: ctx.state.prefs.showCard,
    note: '',
    reminder: true
  }
  writeJsonStorage(RSVPS_KEY, ctx.state.rsvps)
  const parts = getParts(startDt, ctx.state.prefs.tz)
  ctx.state.cursorYear = parts.year
  ctx.state.cursorMonth = parts.month - 1
  ctx.state.weekAnchorKey = parts.key
  ctx.state.selectedDayKey = parts.key
  ctx.state.activeEventId = newEv.id
  eventModal.hidden = true
  switchCtxTab(ctx, 'event')
  renderAll(ctx)
  toast('Event published locally')
}

function bindEvents(ctx: EventsCtx): void {
  const { signal } = ctx.ac
  const {
    tzSelect,
    zenBtn,
    drawerScrim,
    searchInput,
    fltFree,
    fltHidePast,
    fltHideFull,
    prefShowCard,
    prefShowCity,
    prefAnonQa,
    memberCardPop,
    eventModal,
    eventForm,
    passModal,
    passCode,
    qrShell,
    roomModal,
    roomMicBtn,
    roomCamBtn,
    roomAudioOnly,
    roomCaptionsBtn,
    lightbox,
    palette,
    palInput,
    palList,
    contextPane
  } = ctx.els

  ctx.root.addEventListener('click', (e) => handleRootClick(ctx, e), { signal })

  ctx.root.querySelectorAll<HTMLElement>('[data-set-view]').forEach((b) => {
    b.addEventListener(
      'click',
      () => switchView(ctx, (b.dataset.setView as CalendarView) || 'month'),
      { signal }
    )
  })
  ctx.root.querySelectorAll<HTMLElement>('[data-set-format]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        ctx.state.format = (b.dataset.setFormat as 'all' | EventFormat) || 'all'
        renderAll(ctx)
      },
      { signal }
    )
  })
  ctx.root.querySelectorAll<HTMLElement>('[data-ctx-tab]').forEach((b) => {
    b.addEventListener(
      'click',
      () => switchCtxTab(ctx, (b.dataset.ctxTab as CtxTab) || 'event'),
      { signal }
    )
  })
  ctx.root.querySelectorAll('[data-action="open-ctx"]').forEach((b) => {
    b.addEventListener('click', () => openDrawer(ctx), { signal })
  })
  ctx.root
    .querySelector('#ev-close-ctx-btn')
    ?.addEventListener('click', () => closeDrawer(ctx), { signal })
  drawerScrim?.addEventListener('click', () => closeDrawer(ctx), { signal })
  zenBtn?.addEventListener('click', () => toggleZen(ctx), { signal })

  ctx.root.querySelectorAll('[data-action="go-today"]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        const tp = getParts(new Date(getClockAnchor()), ctx.state.prefs.tz)
        ctx.state.cursorYear = tp.year
        ctx.state.cursorMonth = tp.month - 1
        ctx.state.weekAnchorKey = tp.key
        ctx.state.selectedDayKey = tp.key
        renderAll(ctx)
        toast('Jumped to today')
      },
      { signal }
    )
  })

  ctx.root.querySelector('#ev-nav-prev')?.addEventListener(
    'click',
    () => {
      if (ctx.state.view === 'month') {
        ctx.state.cursorMonth -= 1
        if (ctx.state.cursorMonth < 0) {
          ctx.state.cursorMonth = 11
          ctx.state.cursorYear -= 1
        }
      } else if (ctx.state.view === 'week') {
        ctx.state.weekAnchorKey = addDaysKey(ctx.state.weekAnchorKey, -7)
      }
      renderAll(ctx)
    },
    { signal }
  )

  ctx.root.querySelector('#ev-nav-next')?.addEventListener(
    'click',
    () => {
      if (ctx.state.view === 'month') {
        ctx.state.cursorMonth += 1
        if (ctx.state.cursorMonth > 11) {
          ctx.state.cursorMonth = 0
          ctx.state.cursorYear += 1
        }
      } else if (ctx.state.view === 'week') {
        ctx.state.weekAnchorKey = addDaysKey(ctx.state.weekAnchorKey, 7)
      }
      renderAll(ctx)
    },
    { signal }
  )

  tzSelect?.addEventListener(
    'change',
    () => {
      ctx.state.prefs.tz = tzSelect.value
      writeJsonStorage(PREFS_KEY, ctx.state.prefs)
      renderAll(ctx)
      toast(
        `Timezone: ${ctx.state.prefs.tz === 'local' ? 'Local' : ctx.state.prefs.tz}`
      )
    },
    { signal }
  )

  searchInput?.addEventListener(
    'input',
    () => {
      ctx.state.search = searchInput.value
      renderAll(ctx)
    },
    { signal }
  )
  fltFree?.addEventListener(
    'change',
    () => {
      ctx.state.freeOnly = fltFree.checked
      renderAll(ctx)
    },
    { signal }
  )
  fltHidePast?.addEventListener(
    'change',
    () => {
      ctx.state.hidePast = fltHidePast.checked
      renderAll(ctx)
    },
    { signal }
  )
  fltHideFull?.addEventListener(
    'change',
    () => {
      ctx.state.hideFull = fltHideFull.checked
      renderAll(ctx)
    },
    { signal }
  )

  ctx.root.querySelectorAll<HTMLElement>('[data-week-start]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        ctx.state.prefs.weekStart = Number(b.dataset.weekStart)
        writeJsonStorage(PREFS_KEY, ctx.state.prefs)
        syncPrivacyUI(ctx)
        renderAll(ctx)
      },
      { signal }
    )
  })
  ctx.root.querySelectorAll<HTMLElement>('[data-hour-fmt]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        ctx.state.prefs.hourFmt = (b.dataset.hourFmt as HourFmt) || '24'
        writeJsonStorage(PREFS_KEY, ctx.state.prefs)
        syncPrivacyUI(ctx)
        renderAll(ctx)
      },
      { signal }
    )
  })

  ctx.root
    .querySelector('#ev-clear-filters-btn')
    ?.addEventListener('click', () => resetFilters(ctx), { signal })
  ctx.root
    .querySelector('#ev-reset-filters-btn')
    ?.addEventListener('click', () => resetFilters(ctx), { signal })

  ctx.root.querySelector('#ev-export-all-ics')?.addEventListener(
    'click',
    () => {
      const going = ctx.state.events.filter(
        (e) => getRsvp(ctx, e.id).status === 'going'
      )
      if (!going.length) {
        toast('No Going events yet')
        return
      }
      downloadFile('tempo-schedule.ics', buildIcs(going))
      toast(`Exported ${going.length} events (.ics)`)
    },
    { signal }
  )

  prefShowCard?.addEventListener(
    'change',
    () => {
      ctx.state.prefs.showCard = prefShowCard.checked
      writeJsonStorage(PREFS_KEY, ctx.state.prefs)
      syncPrivacyUI(ctx)
      toast(
        ctx.state.prefs.showCard
          ? 'Card visible by default'
          : 'Opted out of attendee lists'
      )
    },
    { signal }
  )
  prefShowCity?.addEventListener(
    'change',
    () => {
      ctx.state.prefs.showCity = prefShowCity.checked
      writeJsonStorage(PREFS_KEY, ctx.state.prefs)
    },
    { signal }
  )
  prefAnonQa?.addEventListener(
    'change',
    () => {
      ctx.state.prefs.anonQa = prefAnonQa.checked
      writeJsonStorage(PREFS_KEY, ctx.state.prefs)
      if (ctx.state.ctxTab === 'event') {
        renderInspector(ctx)
      }
    },
    { signal }
  )

  memberCardPop?.addEventListener('click', (e) => e.stopPropagation(), {
    signal
  })

  ctx.root.querySelectorAll('[data-action="new-event"]').forEach((b) => {
    b.addEventListener('click', () => openNewEventModal(ctx), { signal })
  })
  ctx.root.querySelectorAll('[data-action="close-event-modal"]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        if (eventModal) {
          eventModal.hidden = true
        }
      },
      { signal }
    )
  })
  eventModal?.addEventListener(
    'click',
    (e) => {
      if (e.target === eventModal) {
        eventModal.hidden = true
      }
    },
    { signal }
  )
  eventForm?.querySelectorAll<HTMLElement>('[data-ne-format]').forEach((b) => {
    b.addEventListener(
      'click',
      () => setNewEventFormat(ctx, (b.dataset.neFormat as EventFormat) || 'virtual'),
      { signal }
    )
  })
  eventForm?.addEventListener(
    'submit',
    (e) => handleEventFormSubmit(ctx, e),
    { signal }
  )

  ctx.root.querySelectorAll('[data-action="close-pass"]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        if (passModal) {
          passModal.hidden = true
        }
      },
      { signal }
    )
  })
  passModal?.addEventListener(
    'click',
    (e) => {
      if (e.target === passModal) {
        passModal.hidden = true
      }
    },
    { signal }
  )
  ctx.root.querySelector('#ev-copy-pass-code')?.addEventListener(
    'click',
    () => {
      void navigator.clipboard
        ?.writeText(passCode?.textContent || '')
        .catch(() => {
          // WHY: Clipboard writes can fail outside secure or user-permitted contexts.
        })
      toast('Pass code copied')
    },
    { signal }
  )
  ctx.root.querySelector('#ev-download-pass-png')?.addEventListener(
    'click',
    () => {
      const canvas = qrShell?.querySelector('canvas')
      const img = qrShell?.querySelector('img')
      const url = canvas ? canvas.toDataURL('image/png') : img ? img.src : ''
      if (!url) {
        toast('QR image unavailable')
        return
      }
      const a = document.createElement('a')
      a.href = url
      a.download = `${passCode?.textContent || 'tempo-pass'}.png`
      document.body.appendChild(a)
      a.click()
      a.remove()
      toast('Pass PNG saved')
    },
    { signal }
  )

  ctx.root.querySelectorAll('[data-action="close-room"]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        if (roomModal) {
          roomModal.hidden = true
        }
      },
      { signal }
    )
  })
  roomModal?.addEventListener(
    'click',
    (e) => {
      if (e.target === roomModal) {
        roomModal.hidden = true
      }
    },
    { signal }
  )
  roomMicBtn?.addEventListener(
    'click',
    () => {
      ctx.state.roomMic = !ctx.state.roomMic
      syncRoomUI(ctx)
    },
    { signal }
  )
  roomCamBtn?.addEventListener(
    'click',
    () => {
      ctx.state.roomCam = !ctx.state.roomCam
      syncRoomUI(ctx)
    },
    { signal }
  )
  roomAudioOnly?.addEventListener(
    'click',
    () => {
      ctx.state.roomAudioOnly = !ctx.state.roomAudioOnly
      if (ctx.state.roomAudioOnly) {
        ctx.state.roomCam = false
      }
      syncRoomUI(ctx)
    },
    { signal }
  )
  roomCaptionsBtn?.addEventListener(
    'click',
    () => {
      ctx.state.roomCaptions = !ctx.state.roomCaptions
      syncRoomUI(ctx)
    },
    { signal }
  )
  ctx.root.querySelector('#ev-room-copy-link')?.addEventListener(
    'click',
    () => {
      const ev = ctx.state.events.find((x) => x.id === ctx.state.roomEventId)
      void navigator.clipboard
        ?.writeText(ev?.streamUrl || 'https://meet.tempo.local')
        .catch(() => {
          // WHY: Clipboard writes can fail outside secure or user-permitted contexts.
        })
      toast('Room link copied')
    },
    { signal }
  )
  ctx.root.querySelector('#ev-room-enter-btn')?.addEventListener(
    'click',
    () => {
      if (roomModal) {
        roomModal.hidden = true
      }
      toast('Joined quietly (mic & cam respected)')
    },
    { signal }
  )

  ctx.root.querySelector('#ev-lb-close')?.addEventListener(
    'click',
    () => {
      if (lightbox) {
        lightbox.hidden = true
      }
    },
    { signal }
  )
  lightbox?.addEventListener(
    'click',
    (e) => {
      if (e.target === lightbox) {
        lightbox.hidden = true
      }
    },
    { signal }
  )

  palette?.addEventListener(
    'click',
    (e) => {
      if (e.target === palette) {
        palette.hidden = true
      }
    },
    { signal }
  )
  palInput?.addEventListener(
    'input',
    () => {
      ctx.state.palIdx = 0
      renderPalette(ctx)
    },
    { signal }
  )
  palInput?.addEventListener(
    'keydown',
    (e) => {
      const items = Array.from(
        palList?.querySelectorAll<HTMLButtonElement>('.pal-item') ?? []
      )
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        ctx.state.palIdx = (ctx.state.palIdx + 1) % Math.max(1, items.length)
        renderPalette(ctx)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        ctx.state.palIdx =
          (ctx.state.palIdx - 1 + Math.max(1, items.length)) %
          Math.max(1, items.length)
        renderPalette(ctx)
      } else if (e.key === 'Enter' && items[ctx.state.palIdx]) {
        e.preventDefault()
        items[ctx.state.palIdx].click()
      }
    },
    { signal }
  )

  document.addEventListener('click', () => closeMemberPopover(ctx), { signal })
  document.addEventListener('keydown', (e) => handleKeydown(ctx, e), { signal })
  document.addEventListener(
    'rail:search',
    (e) => {
      if (cleanupIfDetached(ctx)) {
        return
      }
      e.preventDefault()
      openPalette(ctx)
    },
    { signal }
  )

  window.addEventListener(
    'resize',
    () => {
      if (cleanupIfDetached(ctx)) {
        return
      }
      moveViewGlider(ctx)
      if (window.innerWidth > 1080 && contextPane?.dataset.drawer === 'true') {
        closeDrawer(ctx)
      }
      if (ctx.state.worldMap && ctx.state.view === 'map') {
        ctx.state.worldMap.invalidateSize()
      }
    },
    { passive: true, signal }
  )
}

function queryEls(root: HTMLElement): EventsEls {
  return {
    viewTabsEl: root.querySelector('#ev-view-tabs'),
    viewGlider: root.querySelector('#ev-view-glider'),
    periodLabel: root.querySelector('#ev-period-label'),
    tzSelect: root.querySelector('#ev-tz-select'),
    zenBtn: root.querySelector('#ev-zen-btn'),
    filterRibbon: root.querySelector('#ev-filter-ribbon'),
    filterRibbonLabel: root.querySelector('#ev-filter-ribbon-label'),
    viewMonth: root.querySelector('#ev-view-month'),
    viewWeek: root.querySelector('#ev-view-week'),
    viewAgenda: root.querySelector('#ev-view-agenda'),
    viewMap: root.querySelector('#ev-view-map'),
    monthWeekdays: root.querySelector('#ev-month-weekdays'),
    monthGrid: root.querySelector('#ev-month-grid'),
    monthStatLine: root.querySelector('#ev-month-stat-line'),
    weekHeadRow: root.querySelector('#ev-week-head-row'),
    weekScroll: root.querySelector('#ev-week-scroll'),
    weekHoursCol: root.querySelector('#ev-week-hours-col'),
    weekDaysCols: root.querySelector('#ev-week-days-cols'),
    weekNowLine: root.querySelector('#ev-week-now-line'),
    nextHero: root.querySelector('#ev-next-hero'),
    agendaGroups: root.querySelector('#ev-agenda-groups'),
    agendaEmpty: root.querySelector('#ev-agenda-empty'),
    mapCountEl: root.querySelector('#ev-map-count'),
    worldMapEl: root.querySelector('#ev-world-map'),
    worldMapFallback: root.querySelector('#ev-world-map-fallback'),
    contextPane: root.querySelector('#ev-context-pane'),
    ctxPanelEvent: root.querySelector('#ev-ctx-panel-event'),
    ctxPanelGoing: root.querySelector('#ev-ctx-panel-going'),
    ctxPanelFilters: root.querySelector('#ev-ctx-panel-filters'),
    goingCountBadge: root.querySelector('#ev-going-count-badge'),
    conflictBanner: root.querySelector('#ev-conflict-banner'),
    conflictText: root.querySelector('#ev-conflict-text'),
    goingSections: root.querySelector('#ev-going-sections'),
    searchInput: root.querySelector('#ev-search-input'),
    fltFree: root.querySelector('#ev-flt-free'),
    fltHidePast: root.querySelector('#ev-flt-hide-past'),
    fltHideFull: root.querySelector('#ev-flt-hide-full'),
    prefShowCard: root.querySelector('#ev-pref-show-card'),
    prefShowCity: root.querySelector('#ev-pref-show-city'),
    prefAnonQa: root.querySelector('#ev-pref-anon-qa'),
    memberCardPop: root.querySelector('#ev-member-card-pop'),
    drawerScrim: root.querySelector('#ev-drawer-scrim'),
    lightbox: root.querySelector('#ev-lightbox'),
    lbImg: root.querySelector('#ev-lb-img'),
    lbCap: root.querySelector('#ev-lb-cap'),
    eventModal: root.querySelector('#ev-event-modal'),
    eventForm: root.querySelector('#ev-event-form'),
    neTitle: root.querySelector('#ev-ne-title'),
    neDate: root.querySelector('#ev-ne-date'),
    neTime: root.querySelector('#ev-ne-time'),
    neDuration: root.querySelector('#ev-ne-duration'),
    neVirtualFields: root.querySelector('#ev-ne-virtual-fields'),
    nePhysicalFields: root.querySelector('#ev-ne-physical-fields'),
    nePlatform: root.querySelector('#ev-ne-platform'),
    neStreamUrl: root.querySelector('#ev-ne-stream-url'),
    neCity: root.querySelector('#ev-ne-city'),
    neVenue: root.querySelector('#ev-ne-venue'),
    neTopic: root.querySelector('#ev-ne-topic'),
    neCapacity: root.querySelector('#ev-ne-capacity'),
    nePrice: root.querySelector('#ev-ne-price'),
    neDesc: root.querySelector('#ev-ne-desc'),
    neTzNote: root.querySelector('#ev-ne-tz-note'),
    passModal: root.querySelector('#ev-pass-modal'),
    passFormat: root.querySelector('#ev-pass-format'),
    passHeading: root.querySelector('#ev-pass-heading'),
    passMeta: root.querySelector('#ev-pass-meta'),
    passCode: root.querySelector('#ev-pass-code'),
    qrShell: root.querySelector('#ev-qr-shell'),
    roomModal: root.querySelector('#ev-room-modal'),
    roomHeading: root.querySelector('#ev-room-heading'),
    roomStage: root.querySelector('#ev-room-stage'),
    roomStatePill: root.querySelector('#ev-room-state-pill'),
    roomMicBtn: root.querySelector('#ev-room-mic-btn'),
    roomCamBtn: root.querySelector('#ev-room-cam-btn'),
    roomAudioOnly: root.querySelector('#ev-room-audio-only'),
    roomCaptionsBtn: root.querySelector('#ev-room-captions-btn'),
    palette: root.querySelector('#ev-palette'),
    palInput: root.querySelector('#ev-palette-input'),
    palList: root.querySelector('#ev-palette-list')
  }
}

export function initEvents(): void {
  const root = document.getElementById('events')
  if (!root || root.dataset.wired === 'true') {
    return
  }
  root.dataset.wired = 'true'

  const savedCustom = readJsonStorage<TempoEvent[]>(CUSTOM_KEY, [])
  const customEvents = Array.isArray(savedCustom) ? savedCustom : []
  const savedPrefs = readJsonStorage<Partial<EventPrefs> | null>(PREFS_KEY, null)
  const prefs: EventPrefs = {
    tz: 'Asia/Tbilisi',
    weekStart: 1,
    hourFmt: '24',
    showCard: true,
    showCity: false,
    anonQa: false,
    ...(savedPrefs && typeof savedPrefs === 'object' ? savedPrefs : {})
  }
  const savedRsvps = readJsonStorage<Record<string, RsvpRecord> | null>(
    RSVPS_KEY,
    null
  )
  const rsvps: Record<string, RsvpRecord> =
    savedRsvps && typeof savedRsvps === 'object'
      ? savedRsvps
      : {
          'ev-1': {
            status: 'going',
            plusOne: 0,
            showCard: true,
            note: '',
            reminder: true
          },
          'ev-3': {
            status: 'maybe',
            plusOne: 0,
            showCard: true,
            note: '',
            reminder: false
          },
          'ev-7': {
            status: 'going',
            plusOne: 0,
            showCard: true,
            note: '',
            reminder: true
          }
        }
  const savedArr = readJsonStorage<string[] | null>(SAVED_KEY, null)
  const savedIds = Array.isArray(savedArr)
    ? new Set(savedArr)
    : new Set(['ev-1', 'ev-6', 'ev-11'])

  const ctx: EventsCtx = {
    root,
    els: queryEls(root),
    state: {
      view: 'month',
      cursorYear: 2026,
      cursorMonth: 11,
      weekAnchorKey: '2026-12-20',
      selectedDayKey: '2026-12-20',
      activeEventId: 'ev-1',
      format: 'all',
      topic: '',
      search: '',
      freeOnly: false,
      hidePast: false,
      hideFull: false,
      cityFilter: 'all',
      ctxTab: 'event',
      neFormat: 'virtual',
      roomEventId: 'ev-1',
      passEventId: 'ev-1',
      votedQa: new Set(),
      savedIds,
      customEvents,
      events: [...hydrateSeedEvents(), ...customEvents],
      prefs,
      rsvps,
      weekScrolledOnce: false,
      roomMic: false,
      roomCam: false,
      roomAudioOnly: false,
      roomCaptions: true,
      palIdx: 0,
      worldMap: null,
      worldMarkers: [],
      miniMap: null,
      miniMapEventId: null,
      countdownTimer: null
    },
    ac: new AbortController(),
    ro: null
  }

  syncPrivacyUI(ctx)
  bindEvents(ctx)

  if (typeof ResizeObserver !== 'undefined' && ctx.els.viewTabsEl) {
    ctx.ro = new ResizeObserver(() => {
      if (!cleanupIfDetached(ctx)) {
        moveViewGlider(ctx)
      }
    })
    ctx.ro.observe(ctx.els.viewTabsEl)
  }

  ctx.state.countdownTimer = setInterval(() => {
    if (cleanupIfDetached(ctx)) {
      return
    }
    const nowMs = getClockAnchor()
    ctx.root.querySelectorAll<HTMLElement>('[data-countdown-id]').forEach((el) => {
      const ev = ctx.state.events.find((x) => x.id === el.dataset.countdownId)
      if (!ev) {
        return
      }
      const cd = fmtCountdown(ev, nowMs)
      el.textContent = cd.text
      el.classList.toggle('is-live', cd.kind === 'live')
      el.classList.toggle('is-past', cd.kind === 'past')
    })
  }, 1000)

  renderAll(ctx)
  requestAnimationFrame(() => requestAnimationFrame(() => moveViewGlider(ctx)))
}

function bootEvents(): void {
  initEvents()
  if (navBound) {
    return
  }
  navBound = true
  window.navigation?.addEventListener('navigatesuccess', initEvents)
  window.addEventListener('popstate', initEvents)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootEvents, { once: true })
} else {
  bootEvents()
}
