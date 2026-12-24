import { getDb } from '#database'
import { Form, Head, Icon, Image } from '#ui'
import { uploadUrl, uploadWidths } from '#uploads'
import { removeUpload, uploadFile } from './api.ts'
import * as browser from './browser.ts'

export const route = '/uploads-demo'

const RESIZABLE_KEY_PATTERN = /\.(?:jpg|png|webp)$/

interface UploadRow {
  id: number
  key: string
  filename: string
  size: number
  width: number | null
  height: number | null
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default () => {
  const items = getDb()
    .query(
      'SELECT id, key, filename, size, width, height FROM uploads ORDER BY id DESC'
    )
    .all() as UploadRow[]

  return (
    <section
      class='uploads-demo'
      data-live='uploads'
    >
      <Head>
        <meta
          name='description'
          content='Upload files and resize images on demand with Bun.Image.'
        />
      </Head>
      <header class='uploads-header'>
        <p>
          <a href='/'>← home</a>
        </p>
        <h1>
          <Icon
            name='upload-simple'
            size={24}
          />{' '}
          uploads demo
        </h1>
        <p class='uploads-subtitle'>
          Upload any file (up to 10 MB). Files are deduplicated by
          SHA-256 and served from /uploads; JPEG, PNG, and WebP images
          can also be resized to cached WebP variants on demand with
          Bun.Image.
        </p>
      </header>

      <Form
        action={uploadFile}
        enctype='multipart/form-data'
        class='uploads-form'
      >
        <label class='uploads-dropzone'>
          <input
            type='file'
            name='file'
            multiple
            required
            onchange={browser.updateFileLabel}
          />
          <span>Choose files to upload</span>
        </label>
        <button type='submit'>upload file</button>
      </Form>

      {items.length === 0 ? (
        <p class='uploads-empty'>
          No files uploaded yet. Upload a document or image above.
        </p>
      ) : (
        <div class='uploads-grid'>
          {items.map((item) => {
            const isResizable =
              item.width !== null &&
              item.height !== null &&
              RESIZABLE_KEY_PATTERN.test(item.key)
            const widths =
              isResizable && item.width !== null
                ? uploadWidths(item.width)
                : []

            return (
              <article
                class='uploads-card'
                key={item.id}
              >
                {isResizable &&
                  item.width !== null &&
                  item.height !== null && (
                    <Image
                      class='uploads-preview'
                      upload={item.key}
                      sizes='(max-width: 720px) 100vw, 480px'
                      width={item.width}
                      height={item.height}
                      alt={item.filename}
                    />
                  )}

                <div class='uploads-body'>
                  <div class='uploads-title-row'>
                    <h2>{item.filename}</h2>
                    <span class='uploads-meta'>
                      {item.width !== null && item.height !== null
                        ? `${item.width}×${item.height} · `
                        : ''}
                      {formatBytes(item.size)}
                    </span>
                  </div>

                  {widths.length > 0 && (
                    <p class='uploads-meta'>
                      On-demand WebP sizes:{' '}
                      {widths.map((width, index) => (
                        <>
                          {index > 0 ? ' · ' : ''}
                          <a
                            href={uploadUrl(item.key, width)}
                            target='_blank'
                            rel='noreferrer'
                          >
                            {width}w
                          </a>
                        </>
                      ))}
                    </p>
                  )}

                  <div class='uploads-actions'>
                    <a
                      href={`${uploadUrl(item.key)}?download=1`}
                      class='uploads-link-button'
                    >
                      <Icon
                        name='download-simple'
                        size={16}
                      />{' '}
                      download original
                    </a>
                    <Form action={removeUpload}>
                      <input
                        type='hidden'
                        name='id'
                        value={item.id}
                      />
                      <button
                        type='submit'
                        class='uploads-delete-button'
                      >
                        <Icon
                          name='trash'
                          size={16}
                        />{' '}
                        delete
                      </button>
                    </Form>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
