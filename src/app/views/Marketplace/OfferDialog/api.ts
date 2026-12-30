import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function submitMarketplaceOffer({
  data
}: ActionContext): Promise<void> {
  const listingId = str(data.listingId)
  const text = str(data.text).slice(0, 400)
  if (!listingId || !text) {
    return
  }

  const rawKind = str(data.kind)
  const kind =
    rawKind === 'offer' ||
    rawKind === 'trade' ||
    rawKind === 'iso-reply'
      ? rawKind
      : 'message'
  const amount = Number(data.amountUsd ?? 0)
  const amountUsd =
    Number.isFinite(amount) && amount > 0 ? Math.round(amount) : null
  const id = `off-${Date.now()}`

  await sql`
    INSERT INTO marketplace_offers (id, listing_id, kind, amount_usd, text, created_at)
    VALUES (${id}, ${listingId}, ${kind}, ${amountUsd}, ${text}, ${new Date().toISOString()})
  `
}
