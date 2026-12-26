import { chmodSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const IMAGE = 'willnorris/imageproxy'
const LAYER_DIGESTS: Record<string, string> = {
  x64: '15bbed9ae800aba7f94cc5232492737cd1a4818ceb8906fa93b9bd694437b116',
  arm64:
    '63160b44d379b42fda5d29c69124a5a3a517b75146c985744b3b4bbfae165d82'
}

const rootDir = resolve(import.meta.dir, '..')
const binDir = resolve(rootDir, 'bin')
const binary = resolve(binDir, 'imageproxy')

if (existsSync(binary)) {
  process.exit(0)
}

const expected = LAYER_DIGESTS[process.arch]

if (!expected) {
  throw new Error(`Unsupported Linux architecture: ${process.arch}`)
}

const tokenRes = await fetch(
  `https://ghcr.io/token?service=ghcr.io&scope=repository:${IMAGE}:pull`
)

if (!tokenRes.ok) {
  throw new Error(
    `Failed to acquire GHCR token for ${IMAGE} (${tokenRes.status})`
  )
}

const { token } = (await tokenRes.json()) as { token?: string }

if (!token) {
  throw new Error(`Missing GHCR pull token for ${IMAGE}`)
}

const blobUrl = `https://ghcr.io/v2/${IMAGE}/blobs/sha256:${expected}`
const response = await fetch(blobUrl, {
  headers: { Authorization: `Bearer ${token}` }
})

if (!response.ok) {
  throw new Error(
    `Failed to download imageproxy (${response.status}): ${blobUrl}`
  )
}

const bytes = new Uint8Array(await response.arrayBuffer())
const actual = new Bun.CryptoHasher('sha256')
  .update(bytes)
  .digest('hex')

if (actual !== expected) {
  throw new Error(`imageproxy checksum mismatch for sha256:${expected}`)
}

mkdirSync(binDir, { recursive: true })
const tarPath = resolve(binDir, `imageproxy-${process.arch}.tar.gz`)

try {
  await Bun.write(tarPath, bytes)
  const result = Bun.spawnSync([
    'tar',
    '-xzf',
    tarPath,
    '-C',
    binDir,
    '--strip-components=1',
    'app/imageproxy'
  ])

  if (!result.success) {
    throw new Error('Failed to extract imageproxy binary')
  }

  chmodSync(binary, 0o755)
} finally {
  rmSync(tarPath, { force: true })
}
