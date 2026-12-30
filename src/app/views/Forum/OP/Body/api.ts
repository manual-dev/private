import { rawId, surql } from '#database'

export interface OpBodyRefs {
  threadIdByNum: Map<string, string>
  memberIdByHandle: Map<string, string>
}

export async function loadOpBodyRefs(): Promise<OpBodyRefs> {
  const [[threadRows, threadErr], [memberRows, memberErr]] =
    await Promise.all([
      surql<{
        id: string
        num?: string
      }>`SELECT id, num FROM forum_thread`,
      surql<{
        id: string
        handle?: string
      }>`SELECT id, handle FROM user`
    ])

  if (threadErr) {
    throw threadErr
  }
  if (memberErr) {
    throw memberErr
  }

  return {
    threadIdByNum: new Map(
      threadRows
        .filter((row) => typeof row.num === 'string' && row.num)
        .map((row) => [row.num!, rawId(row.id)])
    ),
    memberIdByHandle: new Map(
      memberRows
        .filter((row) => typeof row.handle === 'string' && row.handle)
        .map((row) => [row.handle!.toLowerCase(), rawId(row.id)])
    )
  }
}
