import type {
  ConditionGrade,
  CurrencyCode,
  ListingCategory,
  ListingMode
} from './types.ts'

export const STORAGE_KEY = 'tempo_marketplace_v1'
export const TODAY_REF_ISO = '2026-12-23T18:00:00Z'

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; rate: number; label: string }
> = {
  USD: { symbol: '$', rate: 1, label: 'USD · $' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR · €' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP · £' }
}

export const MODE_META: Record<
  ListingMode,
  { label: string; short: string; icon: string }
> = {
  sale: { label: 'For sale', short: 'Sale', icon: 'tag' },
  trade: {
    label: 'Trade',
    short: 'Trade',
    icon: 'arrows-left-right'
  },
  free: { label: 'Free', short: 'Free', icon: 'leaf' },
  digital: { label: 'Digital', short: 'DRM-free', icon: 'package' },
  iso: {
    label: 'Wanted (ISO)',
    short: 'ISO',
    icon: 'magnifying-glass'
  }
}

export const CATEGORY_META: Record<
  ListingCategory,
  { label: string; icon: string }
> = {
  keyboards: { label: 'Keyboards', icon: 'desktop' },
  audio: { label: 'Audio', icon: 'headphones' },
  cameras: { label: 'Cameras', icon: 'camera' },
  displays: { label: 'Displays', icon: 'desktop' },
  desk: { label: 'Desk & Light', icon: 'lamp' },
  print: { label: 'Print & Zines', icon: 'book-open' },
  software: { label: 'Indie Digital', icon: 'cube' }
}

export const CONDITION_META: Record<
  ConditionGrade,
  { label: string; hint: string }
> = {
  'mint': { label: 'Mint', hint: 'Unopened or zero visible wear' },
  'like-new': {
    label: 'Like new',
    hint: 'Barely used, clean surfaces'
  },
  'good': {
    label: 'Good',
    hint: 'Honest normal wear, fully working'
  },
  'well-loved': {
    label: 'Well-loved',
    hint: 'Visible scuffs, solid function'
  },
  'parts': {
    label: 'For parts',
    hint: 'Needs repair or salvage use'
  },
  'drm-free': {
    label: 'DRM-free',
    hint: 'Offline installer or open file'
  }
}

export const CITIES = [
  'Tbilisi',
  'London',
  'New York',
  'Berlin',
  'Lisbon',
  'Tokyo'
] as const

export const SAFE_PICKUP_SPOTS: Record<string, string> = {
  'Tbilisi': 'Fabrika Courtyard Table, Marjanishvili',
  'London': 'Clerkenwell Green Bench, Farringdon',
  'New York': 'DUMBO Reading Loft, Brooklyn',
  'Berlin': 'Kreuzberg Project Space, Kottbusser Tor',
  'Lisbon': 'Príncipe Real Library Annex',
  'Tokyo': 'Shinjuku East Exit Plaza'
}
