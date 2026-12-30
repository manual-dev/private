import { readScreenSize, subscribe } from '#context'
import { sql } from '#database'
import { Head, Icon } from '#ui'
import {
  RESIZABLE_KEY_PATTERN,
  UPLOADS_DIR,
  uploadUrl
} from '#uploads'
import {
  getCachedImageSize,
  getImageproxyConfig
} from '../../../../framework/imageproxy.ts'
import { Presets } from './Presets/index.tsx'
import { Previews } from './Previews/index.tsx'
import * as css from './style.css'

import type { ImageUploadRow } from './Presets/index.tsx'

export const route = '/images-demo'

const uploadKeyPattern = /^\/([^/]+)\/[a-f0-9]{64}\./

function measureSrcBytes(
  src: string,
  key: string,
  originalSize: number
): number | undefined {
  if (src === `/uploads/${key}`) {
    return originalSize
  }

  const match = uploadKeyPattern.exec(src)

  if (!match) {
    return undefined
  }

  const { cacheDir, baseUrl } = getImageproxyConfig(UPLOADS_DIR)

  return getCachedImageSize(cacheDir, baseUrl, key, match[1])
}

export default async () => {
  subscribe('uploads')

  const screen = readScreenSize()
  const activeValue = screen ? `${screen.width}x${screen.height}` : ''
  const [result] = await sql<ImageUploadRow>`
    SELECT id, key, filename, size, width, height
    FROM uploads
    WHERE width IS NOT NULL AND height IS NOT NULL
    ORDER BY id DESC
  `
  const rows = result ?? []
  const item = rows.find((row) => RESIZABLE_KEY_PATTERN.test(row.key))

  const fixedWidth = 400
  const fixedHeight = item
    ? Math.max(1, Math.round((fixedWidth * item.height) / item.width))
    : 0
  const threadSrc = item
    ? uploadUrl(
        item.key,
        screen ? Math.min(item.width, screen.width) : item.width
      )
    : ''
  let inlineSrc = ''
  if (item) {
    inlineSrc = screen
      ? uploadUrl(item.key, screen.width)
      : uploadUrl(item.key)
  }
  const fixedSrc = item
    ? uploadUrl(
        item.key,
        screen ? Math.min(fixedWidth, screen.width) : fixedWidth
      )
    : ''
  const originalSrc = item ? uploadUrl(item.key) : ''

  const threadBytes = item
    ? measureSrcBytes(threadSrc, item.key, item.size)
    : undefined
  const inlineBytes = item
    ? measureSrcBytes(inlineSrc, item.key, item.size)
    : undefined
  const fixedBytes = item
    ? measureSrcBytes(fixedSrc, item.key, item.size)
    : undefined

  return (
    <section class={css.root}>
      <Head>
        <title>screen-aware images demo</title>
        <meta
          name='description'
          content='Compare server-resolved Image src URLs capped by the _dforum_screen cookie.'
        />
      </Head>

      <header class={css.header}>
        <nav class={css.nav}>
          <a href='/'>← home</a>
          <a href='/uploads-demo'>uploads demo →</a>
        </nav>
        <h1>
          <Icon
            name='image'
            size={24}
          />{' '}
          screen-aware images
        </h1>
        <p class={css.subtitle}>
          Resize your browser window or switch a preset below to watch
          the server rewrite every inline <code>&lt;Image&gt;</code>{' '}
          to a single rounded JPEG URL without <code>srcset</code> or
          layout shift.
        </p>
      </header>

      <Presets
        activeValue={activeValue}
        item={item}
      />

      <Previews
        item={item}
        fixedWidth={fixedWidth}
        fixedHeight={fixedHeight}
        threadSrc={threadSrc}
        inlineSrc={inlineSrc}
        fixedSrc={fixedSrc}
        originalSrc={originalSrc}
        threadBytes={threadBytes}
        inlineBytes={inlineBytes}
        fixedBytes={fixedBytes}
      />
    </section>
  )
}
