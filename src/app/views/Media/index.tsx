import { getDb } from '#database'
import { uploadUrl, uploadWidths } from '#uploads'
import { removeImage, uploadImage } from './api.ts'

export const route = '/media-demo'

const RESIZABLE_KEY_PATTERN = /\.(?:jpg|png|webp)$/

interface MediaRow {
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
      'SELECT id, key, filename, size, width, height FROM media ORDER BY id DESC'
    )
    .all() as MediaRow[]

  return (
    <section
      class='media-demo'
      data-live='media'
    >
      <header class='media-header'>
        <p>
          <a href='/'>← home</a>
        </p>
        <h1>media library demo</h1>
        <p class='media-subtitle'>
          Upload any file (up to 10 MB). Files are deduplicated by
          SHA-256 and served from /uploads; JPEG, PNG, and WebP images
          can also be resized to cached WebP variants on demand with
          Bun.Image.
        </p>
      </header>

      <form
        action={uploadImage}
        enctype='multipart/form-data'
        class='media-upload-form'
      >
        <label class='media-dropzone'>
          <input
            type='file'
            name='file'
            multiple
            required
          />
          <span data-file-label>Choose files to upload</span>
        </label>
        <button type='submit'>upload file</button>
      </form>

      {items.length === 0 ? (
        <p class='media-empty'>
          No files uploaded yet. Upload a document or image above.
        </p>
      ) : (
        <div class='media-grid'>
          {items.map((item) => {
            const isResizable =
              item.width !== null &&
              item.height !== null &&
              RESIZABLE_KEY_PATTERN.test(item.key)
            const widths =
              isResizable && item.width !== null
                ? uploadWidths(item.width)
                : []
            const srcset = widths
              .map((width) => `${uploadUrl(item.key, width)} ${width}w`)
              .join(', ')

            const largestWidth = widths[widths.length - 1]

            return (
              <article
                class='media-card'
                key={item.id}
              >
                {isResizable &&
                  item.width !== null &&
                  item.height !== null && (
                    <img
                      class='media-preview'
                      src={uploadUrl(item.key, largestWidth)}
                      srcset={srcset}
                      sizes='(max-width: 720px) 100vw, 480px'
                      width={item.width}
                      height={item.height}
                      alt={item.filename}
                      loading='lazy'
                    />
                  )}

                <div class='media-body'>
                  <div class='media-title-row'>
                    <h2>{item.filename}</h2>
                    <span class='media-meta'>
                      {item.width !== null && item.height !== null
                        ? `${item.width}×${item.height} · `
                        : ''}
                      {formatBytes(item.size)}
                    </span>
                  </div>

                  {widths.length > 0 && (
                    <p class='media-meta'>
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

                  <div class='media-actions'>
                    <a
                      href={`${uploadUrl(item.key)}?download=1`}
                      class='media-link-button'
                    >
                      download original
                    </a>
                    <form action={removeImage}>
                      <input
                        type='hidden'
                        name='id'
                        value={item.id}
                      />
                      <button
                        type='submit'
                        class='media-delete-button'
                      >
                        delete
                      </button>
                    </form>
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
