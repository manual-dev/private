import {
  getLiveDuoData,
  toggleEventRsvp as toggleEventRsvpShared
} from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export type { LiveDuoData } from '../api.ts'
export { getLiveDuoData }

export async function toggleEventRsvp(ctx: ActionContext): Promise<void> {
  return toggleEventRsvpShared(ctx)
}
