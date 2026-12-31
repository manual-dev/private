import { getOrm, idStr } from '#db'

export interface RoomsPaneMember {
  id: string
  avatar: string
  illus: boolean
}

export async function getRoomsPaneMembers(): Promise<
  Record<string, RoomsPaneMember>
> {
  const db = await getOrm()
  const rows = await db
    .select('user')
    .return((u) => ({
      id: u.id,
      avatar: u.avatar,
      illustrated: u.illustrated
    }))
  const out: Record<string, RoomsPaneMember> = {}
  for (const row of rows) {
    const id = idStr(row.id)
    out[id] = {
      id,
      avatar: row.avatar ?? '',
      illus: Boolean(row.illustrated)
    }
  }
  return out
}
