export type EventFormat = 'virtual' | 'physical' | 'hybrid'
export type CalendarView = 'agenda' | 'month' | 'week' | 'map'
export type AsideTab = 'event' | 'going'
export type RsvpStatus = 'going' | 'maybe' | 'waitlist' | 'none'
export type HourFmt = '12' | '24'

export interface Member {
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

export interface QaItem {
  id: string
  by: string
  text: string
  votes: number
  anon: boolean
  createdAt?: string
}

export interface RunSlot {
  offsetMin: number
  label: string
}

export interface TempoEvent {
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
  custom?: boolean
}

export interface EventPrefs {
  tz: string
  weekStart: number
  hourFmt: HourFmt
  showCard: boolean
  showCity: boolean
  anonQa: boolean
}

export interface RsvpRecord {
  status: RsvpStatus
  plusOne: number
  showCard: boolean
  note: string
  reminder: boolean
}

export interface DateParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  key: string
  weekday: string
}

export interface OverlapItem {
  ev: TempoEvent
  startMin: number
  endMin: number
  col?: number
}

export interface PlacedItem extends OverlapItem {
  col: number
  cols: number
}

export interface ConflictPair {
  a: TempoEvent
  b: TempoEvent
  overlapMin: number
}

export interface MonthCell {
  key: string
  day: number
  inMonth: boolean
  isToday: boolean
  isWeekend: boolean
}

export interface EventFilters {
  format: 'all' | EventFormat
  topic: string
  city: string
  search: string
  freeOnly: boolean
  hidePast: boolean
  hideFull: boolean
}

export interface CityInfo {
  lat: number
  lng: number
  tz: string
  country: string
}

export interface EventsInitialPayload {
  members: Record<string, Member>
  events: TempoEvent[]
  cities: Record<string, CityInfo>
  defaultRsvps: Record<string, RsvpRecord>
  defaultSaved: string[]
  todayRefIso: string
}

export const TODAY_REF_ISO = '2026-12-20T02:51:00Z'
export const HOUR_PX = 56
export const STORAGE_KEY = 'tempo_events_v2'

export const FORMAT_META: Record<
  EventFormat,
  { label: string; short: string; icon: string }
> = {
  virtual: {
    label: 'Virtual',
    short: 'Online',
    icon: 'video-camera'
  },
  physical: { label: 'In-person', short: 'Venue', icon: 'map-pin' },
  hybrid: { label: 'Hybrid', short: 'Hybrid', icon: 'globe' }
}

export const ACCESS_META: Record<
  string,
  { label: string; icon: string }
> = {
  'step-free': { label: 'Step-free access', icon: 'wheelchair' },
  'captions': { label: 'Live captions', icon: 'closed-captioning' },
  'quiet-corner': { label: 'Quiet corner', icon: 'speaker-high' },
  'child-friendly': { label: 'Child-friendly', icon: 'users' }
}

export const TIMEZONES = [
  { id: 'local', label: 'Local' },
  { id: 'Asia/Tbilisi', label: 'Tbilisi · UTC+4' },
  { id: 'UTC', label: 'UTC' },
  { id: 'Europe/London', label: 'London · GMT' },
  { id: 'Europe/Berlin', label: 'Berlin · CET' },
  { id: 'Europe/Lisbon', label: 'Lisbon · WET' },
  { id: 'America/New_York', label: 'New York · EST' },
  { id: 'Asia/Tokyo', label: 'Tokyo · JST' }
] as const

export const TOPICS = [
  'design',
  'engineering',
  'typography',
  'craft',
  'community',
  'audio',
  'architecture'
] as const

export const CITY_COORDS: Record<string, CityInfo> = {
  'Tbilisi': {
    lat: 41.7097,
    lng: 44.8037,
    tz: 'Asia/Tbilisi',
    country: 'Georgia'
  },
  'London': {
    lat: 51.5228,
    lng: -0.1045,
    tz: 'Europe/London',
    country: 'UK'
  },
  'New York': {
    lat: 40.7033,
    lng: -73.9881,
    tz: 'America/New_York',
    country: 'USA'
  },
  'Berlin': {
    lat: 52.5015,
    lng: 13.4184,
    tz: 'Europe/Berlin',
    country: 'Germany'
  },
  'Lisbon': {
    lat: 38.7161,
    lng: -9.1489,
    tz: 'Europe/Lisbon',
    country: 'Portugal'
  },
  'Tokyo': {
    lat: 35.6938,
    lng: 139.7034,
    tz: 'Asia/Tokyo',
    country: 'Japan'
  }
}

export const CITY_NAMES = Object.keys(CITY_COORDS)

export const MEMBERS: Record<string, Member> = {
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

export const PHOTOS = {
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

export const SEED_EVENTS: TempoEvent[] = [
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
        anon: false,
        createdAt: '2026-12-18T11:20:00Z'
      },
      {
        id: 'q2',
        by: 'Anonymous attendee',
        text: 'Is step-free ramp access via the courtyard entrance?',
        votes: 5,
        anon: true,
        createdAt: '2026-12-19T08:45:00Z'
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
        anon: false,
        createdAt: '2026-12-19T14:15:00Z'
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
        anon: true,
        createdAt: '2026-12-19T18:00:00Z'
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
      {
        offsetMin: 30,
        label: 'Talk 1: Browser storage without tears'
      },
      {
        offsetMin: 80,
        label: 'Talk 2: Privacy-first community cards'
      }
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
    access: [
      'step-free',
      'captions',
      'quiet-corner',
      'child-friendly'
    ],
    image: PHOTOS.lake,
    desc: 'Open planning conversation across forum, chat, blog, and events. Anonymous questions accepted ahead of time with live written summary.',
    runOfShow: [
      { offsetMin: 0, label: '2026 recap & lessons learned' },
      {
        offsetMin: 35,
        label: 'Privacy model: compact cards vs profiles'
      },
      { offsetMin: 75, label: 'Open Q&A and next milestones' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Anonymous attendee',
        text: 'Can we make member directory opt-out the permanent default?',
        votes: 21,
        anon: true,
        createdAt: '2026-12-17T09:10:00Z'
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

export const DEFAULT_RSVPS: Record<string, RsvpRecord> = {
  'ev-1': {
    status: 'going',
    plusOne: 0,
    showCard: true,
    note: 'Bringing a matte monitor to compare Espresso & Broadsheet.',
    reminder: true
  },
  'ev-2': {
    status: 'going',
    plusOne: 0,
    showCard: false,
    note: 'Joining audio-only for the grid-template trace review.',
    reminder: true
  }
}

export const DEFAULT_SAVED = ['ev-4', 'ev-7', 'ev-11']

export const DEFAULT_PREFS: EventPrefs = {
  tz: 'local',
  weekStart: 1,
  hourFmt: '24',
  showCard: true,
  showCity: false,
  anonQa: true
}

const HTML_ESCAPE_RE = /[&<>"']/g
const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(
    HTML_ESCAPE_RE,
    (ch) => HTML_ESCAPE_MAP[ch] ?? ch
  )
}

export function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

export function resolveTz(tz: string): string {
  if (!tz || tz === 'local') {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    } catch {
      return 'UTC'
    }
  }
  return tz
}

export function tzShortLabel(
  tz: string,
  date: Date = new Date(TODAY_REF_ISO)
): string {
  const resolved = resolveTz(tz)
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: resolved,
      timeZoneName: 'short'
    }).formatToParts(date)
    const found = parts.find((p) => p.type === 'timeZoneName')?.value
    return (
      found || resolved.split('/').pop()?.replace(/_/g, ' ') || 'UTC'
    )
  } catch {
    return resolved.split('/').pop()?.replace(/_/g, ' ') || 'UTC'
  }
}

export function getParts(date: Date, tz: string): DateParts {
  const resolved = resolveTz(tz)
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: resolved,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23'
  })
  const out: Record<string, string> = {}
  for (const p of fmt.formatToParts(date)) {
    if (p.type !== 'literal') out[p.type] = p.value
  }
  const year = Number(out.year ?? 2026)
  const month = Number(out.month ?? 1)
  const day = Number(out.day ?? 1)
  const rawHour = Number(out.hour ?? 0)
  const hour = rawHour === 24 ? 0 : rawHour
  const minute = Number(out.minute ?? 0)
  return {
    year,
    month,
    day,
    hour,
    minute,
    key: `${year}-${pad2(month)}-${pad2(day)}`,
    weekday: out.weekday ?? 'Sun'
  }
}

export function formatTimeOnly(
  date: Date,
  tz: string,
  hourFmt: HourFmt = '24'
): string {
  const resolved = resolveTz(tz)
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: resolved,
      hour: hourFmt === '12' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hour12: hourFmt === '12'
    }).format(date)
  } catch {
    const p = getParts(date, resolved)
    if (hourFmt === '12') {
      const h = p.hour % 12 || 12
      return `${h}:${pad2(p.minute)} ${p.hour >= 12 ? 'PM' : 'AM'}`
    }
    return `${pad2(p.hour)}:${pad2(p.minute)}`
  }
}

export function formatDayHeading(
  dateKey: string,
  todayKey: string = getParts(new Date(TODAY_REF_ISO), 'UTC').key
): string {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  const label = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(dt)
  if (dateKey === todayKey) return `Today · ${label}`
  if (dateKey === addDaysKey(todayKey, 1))
    return `Tomorrow · ${label}`
  if (dateKey === addDaysKey(todayKey, -1))
    return `Yesterday · ${label}`
  return label
}

export function formatShortDate(date: Date, tz: string): string {
  const resolved = resolveTz(tz)
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: resolved
  }).format(date)
}

export function formatMonthTitle(
  year: number,
  month: number
): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)))
}

export function formatMonthShort(
  year: number,
  month: number
): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)))
}

export function addDaysKey(dateKey: string, delta: number): string {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + delta, 12, 0, 0))
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`
}

export function dayOfWeekFromKey(dateKey: string): number {
  const [y = 2026, m = 1, d = 1] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay()
}

export function getWeekStartKey(
  dateKey: string,
  weekStart: number = 1
): string {
  const dow = dayOfWeekFromKey(dateKey)
  const diff = (dow - weekStart + 7) % 7
  return addDaysKey(dateKey, -diff)
}

export function getMonthGridCells(
  year: number,
  month: number,
  weekStart: number = 1,
  todayKey: string = getParts(new Date(TODAY_REF_ISO), 'UTC').key
): MonthCell[] {
  const firstKey = `${year}-${pad2(month)}-01`
  const firstDow = dayOfWeekFromKey(firstKey)
  const lead = (firstDow - weekStart + 7) % 7
  const startKey = addDaysKey(firstKey, -lead)
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const totalCells = Math.ceil((lead + daysInMonth) / 7) * 7
  const cells: MonthCell[] = []
  for (let i = 0; i < totalCells; i++) {
    const key = addDaysKey(startKey, i)
    const [cy = year, cm = month, cd = 1] = key.split('-').map(Number)
    const dow = dayOfWeekFromKey(key)
    cells.push({
      key,
      day: cd,
      inMonth: cy === year && cm === month,
      isToday: key === todayKey,
      isWeekend: dow === 0 || dow === 6
    })
  }
  return cells
}

export function dateFromLocalInput(
  dateStr: string,
  timeStr: string,
  tz: string
): Date {
  const [y = 2026, m = 12, d = 20] = dateStr.split('-').map(Number)
  const [hh = 12, mm = 0] = timeStr.split(':').map(Number)
  const guessMs = Date.UTC(y, m - 1, d, hh, mm, 0)
  const probe = getParts(new Date(guessMs), tz)
  const probeAsUtc = Date.UTC(
    probe.year,
    probe.month - 1,
    probe.day,
    probe.hour,
    probe.minute,
    0
  )
  return new Date(guessMs - (probeAsUtc - guessMs))
}

export function formatDuration(min: number): string {
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  const rem = min % 60
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`
}

export function formatCountdown(
  ev: TempoEvent,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): { label: string; state: 'live' | 'soon' | 'upcoming' | 'past' } {
  const startMs = new Date(ev.start).getTime()
  const endMs = startMs + ev.durationMin * 60000
  if (nowMs >= startMs && nowMs < endMs) {
    const leftMin = Math.max(1, Math.round((endMs - nowMs) / 60000))
    return {
      label: `Live · ${formatDuration(leftMin)} left`,
      state: 'live'
    }
  }
  if (nowMs >= endMs) {
    return { label: 'Ended', state: 'past' }
  }
  const diffMin = Math.max(1, Math.round((startMs - nowMs) / 60000))
  if (diffMin < 60) {
    return { label: `In ${diffMin}m`, state: 'soon' }
  }
  const diffH = Math.floor(diffMin / 60)
  const remM = diffMin % 60
  if (diffH < 24) {
    return {
      label: remM > 0 ? `In ${diffH}h ${remM}m` : `In ${diffH}h`,
      state: 'soon'
    }
  }
  const days = Math.floor(diffH / 24)
  const remH = diffH % 24
  return {
    label:
      days <= 3 && remH > 0 ? `In ${days}d ${remH}h` : `In ${days}d`,
    state: 'upcoming'
  }
}

export function isEventPast(
  ev: TempoEvent,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): boolean {
  return new Date(ev.start).getTime() + ev.durationMin * 60000 < nowMs
}

export function isEventFree(ev: TempoEvent): boolean {
  return ev.price.toLowerCase().includes('free')
}

export function isEventFull(ev: TempoEvent): boolean {
  return ev.capacity > 0 && ev.goingCount >= ev.capacity
}

export function seatsRemaining(ev: TempoEvent): number | null {
  if (ev.capacity <= 0) return null
  return Math.max(0, ev.capacity - ev.goingCount)
}

export function fillRatio(ev: TempoEvent): number {
  if (ev.capacity <= 0) return 0
  return Math.min(1, Math.max(0, ev.goingCount / ev.capacity))
}

export function filterAndSortEvents(
  events: TempoEvent[],
  filters: EventFilters,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): TempoEvent[] {
  const q = filters.search.trim().toLowerCase()
  return events
    .filter((ev) => {
      if (filters.format !== 'all' && ev.format !== filters.format)
        return false
      if (filters.topic !== 'all' && ev.topic !== filters.topic)
        return false
      if (filters.city !== 'all' && ev.city !== filters.city)
        return false
      if (filters.freeOnly && !isEventFree(ev)) return false
      if (filters.hidePast && isEventPast(ev, nowMs)) return false
      if (filters.hideFull && isEventFull(ev)) return false
      if (q) {
        const hay = [
          ev.title,
          ev.topic,
          ev.format,
          ev.city ?? '',
          ev.venue ?? '',
          ev.platform ?? '',
          ev.desc
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
}

export function layoutOverlaps(items: OverlapItem[]): PlacedItem[] {
  if (items.length === 0) return []
  const sorted = items
    .slice()
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin)
  const placed: PlacedItem[] = []
  let cluster: OverlapItem[] = []
  let clusterEnd = -1

  const flushCluster = () => {
    if (cluster.length === 0) return
    const colEnds: number[] = []
    for (const item of cluster) {
      let assigned = -1
      for (let i = 0; i < colEnds.length; i++) {
        if ((colEnds[i] ?? 0) <= item.startMin) {
          assigned = i
          break
        }
      }
      if (assigned === -1) {
        assigned = colEnds.length
        colEnds.push(item.endMin)
      } else {
        colEnds[assigned] = item.endMin
      }
      item.col = assigned
    }
    const cols = Math.max(1, colEnds.length)
    for (const item of cluster) {
      placed.push({ ...item, col: item.col ?? 0, cols })
    }
    cluster = []
    clusterEnd = -1
  }

  for (const item of sorted) {
    if (cluster.length > 0 && item.startMin >= clusterEnd) {
      flushCluster()
    }
    cluster.push({ ...item })
    clusterEnd = Math.max(clusterEnd, item.endMin)
  }
  flushCluster()
  return placed
}

export function detectConflicts(
  events: TempoEvent[],
  rsvps: Record<string, RsvpRecord>,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): ConflictPair[] {
  const active = events
    .filter(
      (ev) =>
        rsvps[ev.id]?.status === 'going' && !isEventPast(ev, nowMs)
    )
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
  const pairs: ConflictPair[] = []
  for (let i = 0; i < active.length; i++) {
    const a = active[i]!
    const aStart = new Date(a.start).getTime()
    const aEnd = aStart + a.durationMin * 60000
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j]!
      const bStart = new Date(b.start).getTime()
      const bEnd = bStart + b.durationMin * 60000
      if (bStart >= aEnd) break
      const overlapMin = Math.round(
        (Math.min(aEnd, bEnd) - bStart) / 60000
      )
      if (overlapMin > 0) {
        pairs.push({ a, b, overlapMin })
      }
    }
  }
  return pairs
}

const BACKSLASH_RE = /\\/g
const NEWLINE_RE = /\n/g
const COMMA_RE = /,/g
const SEMICOLON_RE = /;/g
const ICS_DASH_COLON_RE = /[-:]/g
const ICS_MS_RE = /\.\d{3}Z$/

export function escapeIcs(text: string): string {
  return String(text ?? '')
    .replace(BACKSLASH_RE, '\\\\')
    .replace(SEMICOLON_RE, '\\;')
    .replace(COMMA_RE, '\\,')
    .replace(NEWLINE_RE, '\\n')
}

function toIcsStamp(date: Date): string {
  return date
    .toISOString()
    .replace(ICS_MS_RE, 'Z')
    .replace(ICS_DASH_COLON_RE, '')
}

export function buildIcs(events: TempoEvent[]): string {
  const nowStamp = toIcsStamp(new Date(TODAY_REF_ISO))
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tempo//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ]
  for (const ev of events) {
    const start = new Date(ev.start)
    const end = new Date(start.getTime() + ev.durationMin * 60000)
    const loc =
      ev.format === 'virtual'
        ? ev.streamUrl || ev.platform || 'Online'
        : [ev.venue, ev.address, ev.city].filter(Boolean).join(', ')
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@tempo.local`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${toIcsStamp(start)}`,
      `DTEND:${toIcsStamp(end)}`,
      `SUMMARY:${escapeIcs(ev.title)}`,
      `DESCRIPTION:${escapeIcs(ev.desc)}`,
      `LOCATION:${escapeIcs(loc)}`,
      'END:VEVENT'
    )
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function passCodeFor(evId: string): string {
  let h = 2166136261
  for (let i = 0; i < evId.length; i++) {
    h ^= evId.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  const token = (h >>> 0)
    .toString(36)
    .toUpperCase()
    .padStart(6, '0')
    .slice(0, 6)
  return `TMP-${evId
    .replace(/[^a-z0-9]/gi, '')
    .toUpperCase()
    .slice(0, 4)}-${token}`
}

/**
 * Equirectangular-inspired projection fitted cleanly inside 960x480 SVG viewBox
 * covering inhabited latitudes (-55 to 75) with crisp spacing across Europe, NA, Asia.
 */
export function projectGeoPoint(
  lat: number,
  lng: number,
  width: number = 960,
  height: number = 480
): { x: number; y: number } {
  const clampedLng = Math.max(-180, Math.min(180, lng))
  const clampedLat = Math.max(-55, Math.min(75, lat))
  const x = ((clampedLng + 180) / 360) * width
  const y = ((75 - clampedLat) / 130) * height
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
}

/** Simplified crisp continent silhouettes (projected onto 960x480, -180..180, 75..-55) */
export const WORLD_LANDMASS_PATHS: string[] = [
  // North America
  'M 42,68 L 118,52 L 185,48 L 240,68 L 295,112 L 265,148 L 278,166 L 236,192 L 208,225 L 222,254 L 198,274 L 172,248 L 154,208 L 122,188 L 96,158 L 58,136 L 34,98 Z',
  // Greenland
  'M 298,26 L 358,20 L 386,42 L 355,74 L 318,72 L 296,48 Z',
  // South America
  'M 224,274 L 264,264 L 318,288 L 354,324 L 344,368 L 316,408 L 288,452 L 266,464 L 258,426 L 250,378 L 232,334 L 216,302 Z',
  // Europe
  'M 442,126 L 462,92 L 498,68 L 538,58 L 568,78 L 558,108 L 542,126 L 520,136 L 498,142 L 478,136 L 456,144 L 444,138 Z',
  // UK & Ireland
  'M 452,96 L 468,90 L 474,108 L 462,118 L 448,112 Z',
  // Africa
  'M 442,158 L 492,150 L 544,162 L 582,192 L 604,228 L 584,282 L 564,334 L 546,386 L 518,402 L 496,358 L 484,296 L 458,268 L 434,232 L 428,192 Z',
  // Eurasia / Asia
  'M 556,64 L 634,54 L 728,50 L 828,62 L 882,88 L 856,126 L 832,148 L 818,186 L 788,214 L 758,236 L 728,248 L 702,216 L 682,256 L 656,248 L 638,212 L 604,198 L 578,176 L 564,148 L 544,126 Z',
  // Japan
  'M 838,142 L 856,136 L 862,156 L 848,172 L 834,164 Z',
  // Indonesia / Maritime SE Asia
  'M 762,276 L 806,274 L 828,288 L 784,294 Z',
  // Australia
  'M 776,328 L 834,316 L 878,342 L 884,386 L 846,416 L 798,408 L 768,382 L 764,352 Z',
  // New Zealand
  'M 906,406 L 918,412 L 908,438 L 896,432 Z'
]

/**
 * Pure TypeScript deterministic QR-code matrix generator (Byte mode, Version 2, 25x25,
 * ECC Level M) with genuine GF(256) Reed-Solomon error correction and spec finder/timing/alignment
 * patterns. Zero external CDN dependencies.
 */
const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
;(function initGf() {
  let x = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]!
})()

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return GF_EXP[(GF_LOG[a]! + GF_LOG[b]!) % 255]!
}

function rsPolyMul(p: number[], q: number[]): number[] {
  const res = new Array<number>(p.length + q.length - 1).fill(0)
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      res[i + j] = (res[i + j]! ^ gfMul(p[i]!, q[j]!)) & 0xff
    }
  }
  return res
}

function rsGeneratorPoly(degree: number): number[] {
  let g = [1]
  for (let i = 0; i < degree; i++) {
    g = rsPolyMul(g, [1, GF_EXP[i]!])
  }
  return g
}

function rsComputeEcc(data: number[], eccCount: number): number[] {
  const gen = rsGeneratorPoly(eccCount)
  const buf = new Array<number>(data.length + eccCount).fill(0)
  for (let i = 0; i < data.length; i++) buf[i] = data[i]!
  for (let i = 0; i < data.length; i++) {
    const coef = buf[i]!
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        buf[i + j] = (buf[i + j]! ^ gfMul(gen[j]!, coef)) & 0xff
      }
    }
  }
  return buf.slice(data.length)
}

function placeFinder(
  mat: number[][],
  res: boolean[][],
  row: number,
  col: number
): void {
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = row + r
      const cc = col + c
      if (rr < 0 || cc < 0 || rr >= mat.length || cc >= mat.length)
        continue
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6
      const onBorder =
        inOuter && (r === 0 || r === 6 || c === 0 || c === 6)
      const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4
      mat[rr]![cc] = onBorder || inCenter ? 1 : 0
      res[rr]![cc] = true
    }
  }
}

function placeAlignment(
  mat: number[][],
  res: boolean[][],
  centerR: number,
  centerC: number
): void {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const rr = centerR + r
      const cc = centerC + c
      const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1
      mat[rr]![cc] = dark ? 1 : 0
      res[rr]![cc] = true
    }
  }
}

/** Format bits for ECC Level M (00) + mask 0 (000) with BCH(15,5) + XOR 0x5412 */
const QR_FORMAT_M_MASK0 = 0x5412 ^ 0x0000

function computeFormatBits(eccBits: number, mask: number): number {
  const data = (eccBits << 3) | mask
  let rem = data << 10
  const poly = 0x537
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= poly << (i - 10)
  }
  return ((data << 10) | rem) ^ 0x5412
}

export function generateQrMatrix(text: string): boolean[][] {
  // Version 2-M: 25x25, 28 data codewords (up to 26 UTF-8 bytes), 16 ECC codewords
  const size = 25
  const dataCapacity = 28
  const eccLen = 16
  const encoded = Array.from(new TextEncoder().encode(text)).slice(
    0,
    26
  )

  const bits: number[] = []
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1)
  }
  // Mode 0100 (Byte), 8-bit length for v1-9
  pushBits(0b0100, 4)
  pushBits(encoded.length, 8)
  for (const byte of encoded) pushBits(byte, 8)
  // Terminator up to 4 zeros
  const remaining = dataCapacity * 8 - bits.length
  pushBits(0, Math.min(4, Math.max(0, remaining)))
  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0)

  const dataWords: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0
    for (let j = 0; j < 8; j++) b = (b << 1) | (bits[i + j] ?? 0)
    dataWords.push(b)
  }
  const padBytes = [0xec, 0x11]
  let padIdx = 0
  while (dataWords.length < dataCapacity) {
    dataWords.push(padBytes[padIdx % 2]!)
    padIdx++
  }

  const eccWords = rsComputeEcc(dataWords, eccLen)
  const fullStream: number[] = []
  for (const byte of [...dataWords, ...eccWords]) {
    for (let i = 7; i >= 0; i--) fullStream.push((byte >> i) & 1)
  }
  // Remainder bits for version 2 = 7
  for (let i = 0; i < 7; i++) fullStream.push(0)

  const mat = Array.from({ length: size }, () =>
    new Array<number>(size).fill(0)
  )
  const res = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  )

  placeFinder(mat, res, 0, 0)
  placeFinder(mat, res, 0, size - 7)
  placeFinder(mat, res, size - 7, 0)
  placeAlignment(mat, res, 18, 18)

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0
    if (!res[6]![i]) {
      mat[6]![i] = bit
      res[6]![i] = true
    }
    if (!res[i]![6]) {
      mat[i]![6] = bit
      res[i]![6] = true
    }
  }

  // Dark module
  mat[size - 8]![8] = 1
  res[size - 8]![8] = true

  // Reserve format info strips
  for (let i = 0; i < 9; i++) {
    if (!res[8]![i]) res[8]![i] = true
    if (!res[i]![8]) res[i]![8] = true
  }
  for (let i = 0; i < 8; i++) {
    res[8]![size - 1 - i] = true
    res[size - 1 - i]![8] = true
  }

  // Zigzag placement
  let bitIdx = 0
  let goingUp = true
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--
    for (let step = 0; step < size; step++) {
      const row = goingUp ? size - 1 - step : step
      for (const cOffset of [0, -1]) {
        const c = col + cOffset
        if (c < 0 || res[row]![c]) continue
        const bit = fullStream[bitIdx++] ?? 0
        // Mask 0: (row + col) % 2 === 0
        mat[row]![c] = (row + c) % 2 === 0 ? bit ^ 1 : bit
      }
    }
    goingUp = !goingUp
  }

  // Write format bits (ECC M = 00, Mask 0 = 000)
  const fmtBits = computeFormatBits(0, 0) || QR_FORMAT_M_MASK0
  for (let i = 0; i < 15; i++) {
    const bit = (fmtBits >> i) & 1
    // Vertical copy (top-left around col 8, bottom-left col 8)
    if (i < 6) mat[i]![8] = bit
    else if (i < 8) mat[i + 1]![8] = bit
    else mat[size - 15 + i]![8] = bit

    // Horizontal copy (top-right row 8, top-left row 8)
    if (i < 8) mat[8]![size - 1 - i] = bit
    else if (i < 9) mat[8]![15 - i] = bit
    else mat[8]![14 - i] = bit
  }

  return mat.map((row) => row.map((cell) => cell === 1))
}

export function buildQrSvg(
  text: string,
  label: string = 'Check-in pass QR'
): string {
  const mat = generateQrMatrix(text)
  const n = mat.length
  const margin = 2
  const vb = n + margin * 2
  let d = ''
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (mat[r]![c]) {
        d += `M${c + margin},${r + margin}h1v1h-1z`
      }
    }
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${vb} ${vb}' role='img' aria-label='${escapeHtml(label)}' shape-rendering='crispEdges'><rect width='${vb}' height='${vb}' fill='var(--qr-bg, #faf6f0)'/><path d='${d}' fill='var(--qr-fg, #18120c)'/></svg>`
}

export function extractSummary(
  text: string,
  maxChars: number = 140
): string {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (clean.length <= maxChars) return clean
  const sliced = clean.slice(0, maxChars)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

export function getNextFeaturedEvent(
  events: TempoEvent[],
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): TempoEvent | null {
  const live = events.find(
    (ev) => formatCountdown(ev, nowMs).state === 'live'
  )
  if (live) return live
  const upcoming = events
    .filter((ev) => !isEventPast(ev, nowMs))
    .sort(
      (a, b) =>
        new Date(a.start).getTime() - new Date(b.start).getTime()
    )
  return upcoming[0] ?? events[0] ?? null
}

export function serializeInitialData(): string {
  const payload: EventsInitialPayload = {
    members: MEMBERS,
    events: SEED_EVENTS,
    cities: CITY_COORDS,
    defaultRsvps: DEFAULT_RSVPS,
    defaultSaved: DEFAULT_SAVED,
    todayRefIso: TODAY_REF_ISO
  }
  return JSON.stringify(payload)
}
