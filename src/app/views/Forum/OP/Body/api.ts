import { getOrm, idStr } from '#db'

export interface OpBodyRefs {
  threadIdByNum: Map<string, string>
  memberIdByHandle: Map<string, string>
}

export async function loadOpBodyRefs(): Promise<OpBodyRefs> {
  const db = await getOrm()
  const [threadRows, memberRows] = await db.batch(
    db
      .select('forum_thread')
      .where((t) => t.num.ne(''))
      .return((t) => ({ id: t.id, num: t.num })),
    db
      .select('user')
      .where((u) => u.handle.ne(''))
      .return((u) => ({ id: u.id, handle: u.handle }))
  )

  return {
    threadIdByNum: new Map(
      threadRows.filter((row) => row.num).map((row) => [row.num, idStr(row.id)])
    ),
    memberIdByHandle: new Map(
      memberRows
        .filter((row) => row.handle)
        .map((row) => [row.handle.toLowerCase(), idStr(row.id)])
    )
  }
}
