import { t, table } from 'surqlize'

export const marketplace_listing = table('marketplace_listing', {
  seller: t.record('user'),
  title: t.string(),
  description: t.string(),
  mode: t.string(),
  category: t.string(),
  price_usd: t.number(),
  original_price_usd: t.option(t.number()),
  typical_low_usd: t.option(t.number()),
  typical_high_usd: t.option(t.number()),
  currency: t.string(),
  obo: t.bool(),
  condition: t.string(),
  fulfillment: t.array(t.string()),
  city: t.option(t.string()),
  pickup_spot: t.option(t.string()),
  year: t.option(t.number()),
  usage_note: t.option(t.string()),
  flaws: t.string(),
  included: t.array(t.string()),
  provenance: t.string(),
  trade_for: t.option(t.string()),
  license: t.option(t.string()),
  checksum: t.option(t.string()),
  images: t.array(t.string()),
  status: t.string(),
  posted_at: t.date(),
  created_at: t.date()
})

export const marketplace_wanted = table('marketplace_wanted', {
  author: t.record('user'),
  title: t.string(),
  description: t.string(),
  category: t.string(),
  budget_usd: t.option(t.number()),
  created_at: t.date()
})

export const marketplace_question = table('marketplace_question', {
  listing: t.record('marketplace_listing'),
  author: t.record('user'),
  question: t.string(),
  answer: t.option(t.string()),
  answered_at: t.option(t.date()),
  created_at: t.date()
})

export const marketplace_bag_item = table('marketplace_bag_item', {
  owner: t.record('user'),
  listing: t.record('marketplace_listing'),
  fulfillment: t.string(),
  created_at: t.date()
})
