import { getContext } from './context.ts'
import { getMedia, ORIGINALS_DIR, saveMedia } from './media.ts'

import { StatusCodes } from 'http-status-codes'
import path from 'node:path'

export async function uploadHandler(): Promise<Response> {
  const { request } = getContext()

  if (request.method !== 'POST') {
    return new Response('Method not allowed', {
      status: StatusCodes.METHOD_NOT_ALLOWED,
      headers: { 'Allow': 'POST', 'Cache-Control': 'no-store' }
    })
  }

  const rawContentType = request.headers.get('content-type')
  const essence = rawContentType?.split(';')[0]?.trim().toLowerCase()

  if (!rawContentType || essence !== 'multipart/form-data') {
    return new Response('Expected multipart/form-data.', {
      status: StatusCodes.UNSUPPORTED_MEDIA_TYPE,
      headers: { 'Cache-Control': 'no-store' }
    })
  }

  let form: FormData

  try {
    form = await request.formData()
  } catch {
    return new Response('Invalid multipart upload.', {
      status: StatusCodes.BAD_REQUEST,
      headers: { 'Cache-Control': 'no-store' }
    })
  }

  const files = form
    .getAll('file')
    .filter(
      (entry): entry is File =>
        entry instanceof File && entry.size > 0
    )

  if (!files.length) {
    return new Response('Missing file field.', {
      status: StatusCodes.BAD_REQUEST,
      headers: { 'Cache-Control': 'no-store' }
    })
  }

  const results = await Promise.all(
    files.map(async (file) => ({
      filename: file.name,
      record: await saveMedia({ file })
    }))
  )

  const items = results.flatMap((result) =>
    result.record ? [result.record] : []
  )

  const rejected = results.flatMap((result) =>
    result.record ? [] : [result.filename]
  )

  if (!items.length) {
    return new Response('Unsupported or oversized image.', {
      status: StatusCodes.UNSUPPORTED_MEDIA_TYPE,
      headers: { 'Cache-Control': 'no-store' }
    })
  }

  return Response.json(
    { items, rejected },
    {
      status: StatusCodes.CREATED,
      headers: { 'Cache-Control': 'no-store' }
    }
  )
}

export async function originalMediaHandler(): Promise<Response> {
  const { params, request } = getContext()

  if (request.method !== 'GET') {
    return new Response(null, {
      status: StatusCodes.METHOD_NOT_ALLOWED,
      headers: { Allow: 'GET' }
    })
  }

  const id = Number(params.id)
  const record =
    Number.isInteger(id) && id > 0 ? getMedia(id) : undefined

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
