import { getContext } from '../context.ts'
import { getMedia, ORIGINALS_DIR, saveMedia } from '../media.ts'

import { StatusCodes } from 'http-status-codes'
import path from 'node:path'

import type { MediaRecord } from '../media.ts'

export async function uploadHandler(): Promise<Response> {
  const { request, headers } = getContext()

  headers.set('Cache-Control', 'no-store')

  const files = (await request.formData())
    .getAll('file')
    .filter((entry): entry is File => entry instanceof File && entry.size > 0)

  if (!files.length) {
    return new Response(null, { status: StatusCodes.BAD_REQUEST, headers })
  }

  const items: MediaRecord[] = []
  const rejected: string[] = []

  await Promise.all(
    files.map(async (file) => {
      const record = await saveMedia({ file })

      if (record) {
        items.push(record)
      } else {
        rejected.push(file.name)
      }
    })
  )

  if (!items.length) {
    return new Response(null, {
      status: StatusCodes.UNSUPPORTED_MEDIA_TYPE,
      headers
    })
  }

  return Response.json({ items, rejected }, { status: StatusCodes.CREATED, headers })
}

export async function originalMediaHandler(): Promise<Response> {
  const { params } = getContext()
  const id = Number(params.id)
  const record = Number.isInteger(id) && id > 0 ? getMedia(id) : undefined

  if (!record) {
    return new Response(null, { status: StatusCodes.NOT_FOUND })
  }

  const file = Bun.file(path.join(ORIGINALS_DIR, record.originalHash))

  if (!(await file.exists())) {
    return new Response(null, { status: StatusCodes.NOT_FOUND })
  }

  const ext = record.mimeType.split('/')[1] ?? 'bin'

  return new Response(file, {
    status: StatusCodes.OK,
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Type': record.mimeType,
      'Content-Disposition': `attachment; filename="original-${record.id}.${ext}"`
    }
  })
}
