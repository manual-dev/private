export type ListingMode =
  'sale' | 'trade' | 'free' | 'digital' | 'iso'
export type ListingCategory =
  | 'keyboards'
  | 'audio'
  | 'cameras'
  | 'displays'
  | 'desk'
  | 'print'
  | 'software'
export type ConditionGrade =
  'mint' | 'like-new' | 'good' | 'well-loved' | 'parts' | 'drm-free'
export type FulfillmentType = 'pickup' | 'shipping' | 'digital'
export type CurrencyCode = 'USD' | 'EUR' | 'GBP'
export type MarketView = 'grid' | 'list' | 'iso' | 'saved'
export type AsideTab = 'listing' | 'bag' | 'saved'
export type SortMode = 'newest' | 'price-asc' | 'price-desc' | 'value'

export interface Seller {
  id: string
  name: string
  handle: string
  role: string
  city: string
  responseTime: string
  completed: number
  mutual: number
  verified: boolean
  avatar: string
  illus?: boolean
  bio: string
}

export interface QaNote {
  id: string
  by: string
  text: string
  time: string
  isSeller?: boolean
}

export interface Listing {
  id: string
  title: string
  mode: ListingMode
  category: ListingCategory
  priceUsd: number
  originalPriceUsd?: number
  typicalLowUsd?: number
  typicalHighUsd?: number
  obo?: boolean
  condition: ConditionGrade
  fulfillment: FulfillmentType[]
  city?: string
  pickupSpot?: string
  sellerId: string
  postedAt: string
  year?: number
  usage?: string
  flaws: string
  included: string[]
  provenance: string
  tradeFor?: string
  license?: string
  checksum?: string
  images: string[]
  description: string
  qa: QaNote[]
  custom?: boolean
}

export interface MarketFilters {
  mode: 'all' | ListingMode
  category: 'all' | ListingCategory
  city: string
  fulfillment: 'all' | FulfillmentType
  search: string
  belowTypicalOnly: boolean
  oboOnly: boolean
  sort: SortMode
}

export interface BagItem {
  listingId: string
  fulfillment: FulfillmentType
}

export interface OfferRecord {
  id: string
  listingId: string
  kind: 'offer' | 'trade' | 'message' | 'iso-reply'
  amountUsd?: number
  text: string
  createdAt: string
}

export interface PriceAssessment {
  label: string
  tone: 'good' | 'fair' | 'high' | 'none'
  positionPct: number
}

export interface MarketInitialPayload {
  sellers: Record<string, Seller>
  listings: Listing[]
  cities: string[]
  todayRefIso: string
}

