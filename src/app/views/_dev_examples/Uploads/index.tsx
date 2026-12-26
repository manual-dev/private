import { subscribe } from '#context'
import { sql } from '#database'
import { Head, Icon } from '#ui'
import * as css from './style.css'
import { UploadCard } from './UploadCard/index.tsx'
import { UploadForm } from './UploadForm/index.tsx'

import type { UploadRow } from './UploadCard/index.tsx'

export const route = '/uploads-demo'

export default async () => {
  subscribe('uploads')
  const [rows] = await sql<UploadRow>`
    SELECT id, key, filename, size, width, height
    FROM uploads
    ORDER BY id DESC
  `
  const items = rows ?? []

  return (
    <section class={css.root}>
      <Head>
        <meta
          name='description'
          content='Upload files and resize images on demand with imageproxy.'
        />
      </Head>
      <header class={css.header}>
        <p>
          <a href='/'>← home</a> ·{' '}
          <a href='/images-demo'>screen-aware images demo →</a>
        </p>
        <h1>
          <Icon
            name='upload-simple'
            size={24}
          />{' '}
          uploads demo
        </h1>
        <p class={css.subtitle}>
          Upload any file (up to 10 MB). Files are deduplicated by
          SHA-256 and served from /uploads; JPEG, PNG, and WebP images
          can also be resized to cached JPEG variants on demand with
          imageproxy.
        </p>
      </header>

      <UploadForm />

      {items.length === 0 ? (
        <p class={css.empty}>
          No files uploaded yet. Upload a document or image above.
        </p>
      ) : (
        <div class={css.grid}>
          {items.map((item) => (
            <UploadCard item={item} />
          ))}
        </div>
      )}
    </section>
  )
}
