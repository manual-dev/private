import { sql } from '#database'

export interface OpBodyRefs {
  threadIdByNum: Map<string, string>
  memberIdByHandle: Map<string, string>
}

export async function loadOpBodyRefs(): Promise<OpBodyRefs> {
  const [[threadRows, threadErr], [memberRows, memberErr]] =
    await Promise.all([
      sql<{
        id: string
        num: string
      }>`SELECT id, num FROM forum_threads`,
      sql<{
        id: string
        handle: string
      }>`SELECT id, handle FROM users`
    ])

  if (threadErr) {
    throw threadErr
  }
  if (memberErr) {
    throw memberErr
  }

  return {
    threadIdByNum: new Map(
      threadRows.map((row) => [row.num, row.id])
    ),
    memberIdByHandle: new Map(
      memberRows.map((row) => [row.handle.toLowerCase(), row.id])
    )
  }
}
