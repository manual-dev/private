import {
  listHomeSavedIds,
  listPulseItems,
  toggleHomeSaved as toggleHomeSavedShared
} from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export type { PulseItem } from '../api.ts'
export { listHomeSavedIds, listPulseItems }

export async function toggleHomeSaved(ctx: ActionContext): Promise<void> {
  return toggleHomeSavedShared(ctx)
}
