import { constants } from 'node:http2'
import path from 'node:path'

const compressibleExtensionPattern = /\.(?:js|css|mjs|svg)$/i
const hashedAssetPattern =
  /(?:^|\/)(?:chunks\/[a-z0-9]{8,}|[^/]+-[a-z0-9]{8,})\.(?:js|css|mjs|svg|map)$/i
const qualityPattern = /^q\s*=\s*(\d+(?:\.\d+)?)$/
const immutableCacheControl = 'public, max-age=31536000, immutable'

function acceptsZstd(request: Request): boolean {
  const header = request.headers.get('accept-encoding')

  if (!header) {
    return false
  }

  for (const part of header.split(',')) {
    const [encoding, ...params] = part
      .split(';')
      .map((item) => item.trim().toLowerCase())

    if (encoding !== 'zstd') {
      continue
    }

    const qualityParam = params.find((param) =>
      qualityPattern.test(param)
    )

    if (!qualityParam) {
      return true
    }

    const quality = Number(qualityParam.match(qualityPattern)?.[1])

    return Number.isFinite(quality) && quality > 0
  }

  return false
}

function buildEtag(file: Bun.BunFile, encoding = ''): string {
  const suffix = encoding ? `-${encoding}` : ''

  return `W/"${file.size.toString(36)}-${Math.trunc(file.lastModified).toString(36)}${suffix}"`
}

export async function staticHandler(
  request: Request,
  dir: string,
  prefix: string
): Promise<Response> {
  const root = path.resolve(dir)
  let target: string

  try {
    const rel = decodeURIComponent(
      new URL(request.url).pathname.slice(prefix.length)
    )

    target = path.resolve(root, rel)
  } catch {
    return new Response('Bad request', {
      status: constants.HTTP_STATUS_BAD_REQUEST
    })
  }

  if (!target.startsWith(`${root}${path.sep}`)) {
    return new Response('Not found', {
      status: constants.HTTP_STATUS_NOT_FOUND
    })
  }

  const file = Bun.file(target)

  if (!(await file.exists())) {
    return new Response('Not found', {
      status: constants.HTTP_STATUS_NOT_FOUND
    })
  }

  const relPath = target.slice(root.length + 1).replaceAll('\\', '/')
  const headers = new Headers()

  if (file.type) {
    headers.set('Content-Type', file.type)
  }

  if (hashedAssetPattern.test(relPath)) {
    headers.set('Cache-Control', immutableCacheControl)
  }

  let bodyFile = file
  let encoding = ''

  if (compressibleExtensionPattern.test(target)) {
    const zstFile = Bun.file(`${target}.zst`)

    if (await zstFile.exists()) {
      headers.set('Vary', 'Accept-Encoding')

      if (acceptsZstd(request)) {
        headers.set('Content-Encoding', 'zstd')
        bodyFile = zstFile
        encoding = 'zstd'
      }
    }
  }

  const etag = buildEtag(bodyFile, encoding)

  headers.set('ETag', etag)

  if (request.headers.get('if-none-match') === etag) {
    return new Response(null, {
      status: constants.HTTP_STATUS_NOT_MODIFIED,
      headers
    })
  }

  return new Response(bodyFile, { headers })
}
