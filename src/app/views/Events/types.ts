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
