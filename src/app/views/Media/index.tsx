import { removeImage, uploadImage } from './api.ts'
import { listMedia, variantUrl } from '../../media.ts'

export const route = '/media-demo'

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
  const items = listMedia()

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
          Upload JPEG, PNG, or WebP images (up to 10 MB). Originals are
          deduplicated by SHA-256 and resized to cached WebP variants on
          demand with Bun.Image.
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
            accept='image/jpeg,image/png,image/webp'
            multiple
            required
          />
          <span data-file-label>Choose images to upload</span>
        </label>
        <button type='submit'>upload image</button>
      </form>

      {items.length === 0 ? (
        <p class='media-empty'>
          No media uploaded yet. Upload an image above to preview it and
          generate cached WebP variants on demand.
        </p>
      ) : (
        <div class='media-grid'>
          {items.map((item) => {
            const srcset = item.widths
              .map((width) => `${variantUrl(item.key, width)} ${width}w`)
              .join(', ')

            const largestWidth = item.widths[item.widths.length - 1]

            return (
              <article
                class='media-card'
                key={item.id}
              >
                <img
                  class='media-preview'
                  src={variantUrl(item.key, largestWidth)}
                  srcset={srcset}
                  sizes='(max-width: 720px) 100vw, 480px'
                  width={item.width}
                  height={item.height}
                  alt={item.filename}
                  loading='lazy'
                />

                <div class='media-body'>
                  <div class='media-title-row'>
                    <h2>{item.filename}</h2>
                    <span class='media-meta'>
                      {item.width}×{item.height} ·{' '}
                      {formatBytes(item.size)} original
                    </span>
                  </div>

                  <p class='media-meta'>
                    On-demand WebP sizes:{' '}
                    {item.widths.map((width, index) => (
                      <>
                        {index > 0 ? ' · ' : ''}
                        <a
                          href={variantUrl(item.key, width)}
                          target='_blank'
                          rel='noreferrer'
                        >
                          {width}w
                        </a>
                      </>
                    ))}
                  </p>

                  <div class='media-actions'>
                    <a
                      href={item.originalUrl}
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
