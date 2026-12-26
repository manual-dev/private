import { chmodSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const VERSION = '10.11.0'
const CHECKSUMS: Record<string, string> = {
  x64: '07bf56fb47df115e3489be58e1d3e56ca05c2e70d2f7d336ea36a42ab4ebe132',
  arm64:
    '2bfc970d528403b9c2e829b915a67160db98532f8e66c5570dae91788e4ccad4'
}

const rootDir = resolve(import.meta.dir, '..')
const binDir = resolve(rootDir, 'bin')
const binary = resolve(binDir, 'rqlited')

if (existsSync(binary)) {
  process.exit(0)
}

const expected = CHECKSUMS[process.arch]

if (!expected) {
  throw new Error(`Unsupported Linux architecture: ${process.arch}`)
}

const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'
const dirName = `rqlite-v${VERSION}-linux-${arch}`
const archive = `${dirName}.tar.gz`
const url = `https://github.com/rqlite/rqlite/releases/download/v${VERSION}/${archive}`
const response = await fetch(url)

if (!response.ok) {
  throw new Error(
    `Failed to download rqlite (${response.status}): ${url}`
  )
}

const bytes = new Uint8Array(await response.arrayBuffer())
const actual = new Bun.CryptoHasher('sha256')
  .update(bytes)
  .digest('hex')

if (actual !== expected) {
  throw new Error(`rqlite checksum mismatch for ${archive}`)
}

mkdirSync(binDir, { recursive: true })
const tarPath = resolve(binDir, archive)

try {
  await Bun.write(tarPath, bytes)
  const result = Bun.spawnSync([
    'tar',
    '-xzf',
    tarPath,
    '-C',
    binDir,
    '--strip-components=1',
    `${dirName}/rqlited`
  ])

  if (!result.success) {
    throw new Error('Failed to extract rqlited binary')
  }

  chmodSync(binary, 0o755)
} finally {
  rmSync(tarPath, { force: true })
}
