import { asRoot, recordId, surql } from '#database'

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
  const listingRec = recordId('marketplace_listing', listingId)
  const meRec = recordId('user', 'devon')
  await asRoot(() =>
    surql`
      RELATE ${meRec}->offered->${listingRec} SET
        kind = ${kind},
        amount_usd = ${amountUsd},
        amount = ${amountUsd},
        text = ${text},
        message = ${text},
        status = 'pending',
        created_at = ${new Date().toISOString()}
    `
  )
}
