import { Form, Icon, Image } from '#ui'
import {
  RESIZABLE_KEY_PATTERN,
  uploadUrl,
  uploadWidths
} from '#uploads'
import { removeUpload } from '../api.ts'
import * as css from '../style.css'

export interface UploadRow {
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

export function UploadCard({ item }: { item: UploadRow }) {
  const isResizable =
    item.width !== null &&
    item.height !== null &&
    RESIZABLE_KEY_PATTERN.test(item.key)
  const widths =
    isResizable && item.width !== null ? uploadWidths(item.width) : []

  return (
    <article
      class={css.card}
      key={item.id}
    >
      {isResizable && item.width !== null && item.height !== null && (
        <Image
          class={css.preview}
          upload={item.key}
          width={item.width}
          height={item.height}
          alt={item.filename}
        />
      )}

      <div class={css.body}>
        <div class={css.titleRow}>
          <h2>{item.filename}</h2>
          <span class={css.meta}>
            {item.width !== null && item.height !== null
              ? `${item.width}×${item.height} · `
              : ''}
            {formatBytes(item.size)}
          </span>
        </div>

        {widths.length > 0 && (
          <p class={css.meta}>
            On-demand JPEG sizes:{' '}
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

        <div class={css.actions}>
          <a
            href={`${uploadUrl(item.key)}?download=1`}
            class={css.linkButton}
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
              class={css.deleteButton}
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
}
