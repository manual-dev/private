import type { CityInfo, EventFormat } from './types.ts'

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
