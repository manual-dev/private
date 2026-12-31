import {
  clearHomeCatchup as clearHomeCatchupShared,
  listCatchupItems,
  listHomeDoneIds,
  listHomeMembers,
  listHomeSavedIds,
  listSavedPulseItems,
  markHomeCatchupDone as markHomeCatchupDoneShared,
  toggleHomeSaved as toggleHomeSavedShared
} from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export type { CatchupItem, MemberMini, SavedPulseItem } from '../api.ts'
export {
  listCatchupItems,
  listHomeDoneIds,
  listHomeMembers,
  listHomeSavedIds,
  listSavedPulseItems
}

export async function toggleHomeSaved(ctx: ActionContext): Promise<void> {
  return toggleHomeSavedShared(ctx)
}

export async function markHomeCatchupDone(ctx: ActionContext): Promise<void> {
  return markHomeCatchupDoneShared(ctx)
}

export async function clearHomeCatchup(ctx: ActionContext): Promise<void> {
  return clearHomeCatchupShared(ctx)
}
