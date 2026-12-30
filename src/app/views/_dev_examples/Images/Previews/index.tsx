import { Form, Image } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

interface ImageUploadRow {
  id: number
  key: string
  filename: string
  size: number
  width: number
  height: number
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return `${(bytes / 1024).toFixed(1)} KB`
}

function formatSavings(bytes: number, originalBytes: number): string {
  if (originalBytes <= 0 || bytes >= originalBytes) {
    return formatBytes(bytes)
  }

  const pct = Math.round((1 - bytes / originalBytes) * 100)

  return `${formatBytes(bytes)} (${pct}% smaller)`
}

interface PreviewsProps {
  item: ImageUploadRow | undefined
  fixedWidth: number
  fixedHeight: number
  threadSrc: string
  inlineSrc: string
  fixedSrc: string
  originalSrc: string
  threadBytes: number | undefined
  inlineBytes: number | undefined
  fixedBytes: number | undefined
}

export function Previews({
  item,
  fixedWidth,
  fixedHeight,
  threadSrc,
  inlineSrc,
  fixedSrc,
  originalSrc,
  threadBytes,
  inlineBytes,
  fixedBytes
}: PreviewsProps) {
  if (!item) {
    return (
      <div class={css.empty}>
        <p>
          No image uploaded yet. Load the sample photo to try the
          demo.
        </p>
        <Form action={api.seedSample}>
          <button
            type='submit'
            class={css.primaryButton}
          >
            Load sample photo
          </button>
        </Form>
      </div>
    )
  }

  return (
    <div class={css.grid}>
      <article class={css.card}>
        <div class={css.frame}>
          <Image
            class={css.preview}
            upload={item.key}
            width={item.width}
            height={item.height}
            alt={`Thread image preview of ${item.filename}`}
            onload={browser.measureImage}
          />
        </div>
        <div class={css.body}>
          <div class={css.titleRow}>
            <h2>Thread image</h2>
            <span class={css.tag}>width + height</span>
          </div>
          <p class={css.desc}>
            Capped to <code>min(image.width, screen.width)</code>{' '}
            while keeping the real aspect ratio attributes.
          </p>
          <p class={css.url}>{threadSrc}</p>
          <p
            class={css.stats}
            data-image-stats
            data-original-bytes={item.size}
            data-bytes={threadBytes}
          >
            {threadBytes !== undefined
              ? `Size: ${formatSavings(threadBytes, item.size)}`
              : 'Measuring…'}
          </p>
          <p class={css.meta}>
            HTML attrs: width=&quot;{item.width}&quot; height=&quot;
            {item.height}&quot;
          </p>
        </div>
      </article>

      <article class={css.card}>
        <div class={css.frame}>
          <Image
            class={css.preview}
            upload={item.key}
            alt={`Dimensionless inline preview of ${item.filename}`}
            onload={browser.measureImage}
          />
        </div>
        <div class={css.body}>
          <div class={css.titleRow}>
            <h2>Inline without dimensions</h2>
            <span class={css.tag}>no width/height</span>
          </div>
          <p class={css.desc}>
            Uses <code>screen.width</code> when the cookie is set, or
            falls back to the original on the very first load.
          </p>
          <p class={css.url}>{inlineSrc}</p>
          <p
            class={css.stats}
            data-image-stats
            data-original-bytes={item.size}
            data-bytes={inlineBytes}
          >
            {inlineBytes !== undefined
              ? `Size: ${formatSavings(inlineBytes, item.size)}`
              : 'Measuring…'}
          </p>
          <p class={css.meta}>HTML attrs: none</p>
        </div>
      </article>

      <article class={css.card}>
        <div class={css.frame}>
          <Image
            class={css.preview}
            upload={item.key}
            width={fixedWidth}
            height={fixedHeight}
            alt={`Fixed 400px card preview of ${item.filename}`}
            onload={browser.measureImage}
          />
        </div>
        <div class={css.body}>
          <div class={css.titleRow}>
            <h2>Fixed card slot</h2>
            <span class={css.tag}>width=400</span>
          </div>
          <p class={css.desc}>
            Explicitly sized slots stay small even on wide desktops
            because <code>min(400, screen.width)</code> is 400.
          </p>
          <p class={css.url}>{fixedSrc}</p>
          <p
            class={css.stats}
            data-image-stats
            data-original-bytes={item.size}
            data-bytes={fixedBytes}
          >
            {fixedBytes !== undefined
              ? `Size: ${formatSavings(fixedBytes, item.size)}`
              : 'Measuring…'}
          </p>
          <p class={css.meta}>
            HTML attrs: width=&quot;{fixedWidth}&quot; height=&quot;
            {fixedHeight}&quot;
          </p>
        </div>
      </article>

      <article class={css.card}>
        <div
          class={css.frame}
          data-placeholder='true'
        >
          <button
            type='button'
            class={css.loadButton}
            data-src={originalSrc}
            data-width={item.width}
            data-height={item.height}
            data-alt={`Original untouched file ${item.filename}`}
            data-img-class={css.preview}
            onclick={browser.loadOriginal}
          >
            Load original ({formatBytes(item.size)})
          </button>
        </div>
        <div class={css.body}>
          <div class={css.titleRow}>
            <h2>Original upload</h2>
            <span class={css.tag}>/uploads/&lt;key&gt;</span>
          </div>
          <p class={css.desc}>
            Bypasses imageproxy completely for lightboxes and full
            downloads.
          </p>
          <p class={css.url}>{originalSrc}</p>
          <p
            class={css.stats}
            data-image-stats
            data-original-bytes={item.size}
            data-bytes={item.size}
          >
            Size: {formatBytes(item.size)} (original)
          </p>
          <p class={css.meta}>
            <a href={`${originalSrc}?download=1`}>
              download original
            </a>{' '}
            · exact file size on disk
          </p>
        </div>
      </article>
    </div>
  )
}
