import { readScreenSize, subscribe } from '#context'
import { getDb } from '#database'
import { Form, Head, Icon, Image } from '#ui'
import { RESIZABLE_KEY_PATTERN, uploadUrl } from '#uploads'
import { seedSample } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export const route = '/images-demo'

interface UploadRow {
  id: number
  key: string
  filename: string
  size: number
  width: number
  height: number
}

const PRESETS = [
  { label: 'Phone (400×900)', value: '400x900' },
  { label: 'Tablet (800×1100)', value: '800x1100' },
  { label: 'Laptop (1400×900)', value: '1400x900' },
  { label: 'Desktop (2000×1200)', value: '2000x1200' }
] as const

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return `${(bytes / 1024).toFixed(1)} KB`
}

export default () => {
  subscribe('uploads')

  const screen = readScreenSize()
  const activeValue = screen ? `${screen.width}x${screen.height}` : ''
  const rows = getDb()
    .query(
      'SELECT id, key, filename, size, width, height FROM uploads WHERE width IS NOT NULL AND height IS NOT NULL ORDER BY id DESC'
    )
    .all() as UploadRow[]
  const item = rows.find((row) => RESIZABLE_KEY_PATTERN.test(row.key))

  const fixedWidth = 400
  const fixedHeight = item
    ? Math.max(1, Math.round((fixedWidth * item.height) / item.width))
    : 0
  const threadSrc = item
    ? uploadUrl(item.key, screen ? Math.min(item.width, screen.width) : item.width)
    : ''
  const inlineSrc = item
    ? screen
      ? uploadUrl(item.key, screen.width)
      : uploadUrl(item.key)
    : ''
  const fixedSrc = item
    ? uploadUrl(item.key, screen ? Math.min(fixedWidth, screen.width) : fixedWidth)
    : ''
  const originalSrc = item ? uploadUrl(item.key) : ''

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
          Switch the simulated device cookie below to watch the server
          rewrite every inline <code>&lt;Image&gt;</code> to a single
          rounded JPEG URL without <code>srcset</code> or layout shift.
        </p>
      </header>

      <section class={css.panel}>
        <div class={css.statusRow}>
          <span>
            Server sees <code>_dforum_screen</code>:{' '}
            <strong>{activeValue || 'none (first load)'}</strong>
          </span>
          {item && (
            <span class={css.statusNote}>
              Original: {item.filename} ({item.width}×{item.height} px ·{' '}
              {formatBytes(item.size)})
            </span>
          )}
        </div>

        <div class={css.presets}>
          {PRESETS.map((preset) => (
            <button
              type='button'
              class={
                activeValue === preset.value
                  ? `${css.preset} ${css.presetActive}`
                  : css.preset
              }
              data-screen={preset.value}
              onclick={browser.setScreenPreset}
            >
              {preset.label}
            </button>
          ))}
          <button
            type='button'
            class={css.preset}
            data-screen='real'
            onclick={browser.setScreenPreset}
          >
            Use real device
          </button>
          <button
            type='button'
            class={css.preset}
            data-screen=''
            onclick={browser.setScreenPreset}
          >
            Clear cookie
          </button>
        </div>
      </section>

      {!item ? (
        <div class={css.empty}>
          <p>No image uploaded yet. Load the sample photo to try the demo.</p>
          <Form action={seedSample}>
            <button
              type='submit'
              class={css.primaryButton}
            >
              Load sample photo
            </button>
          </Form>
        </div>
      ) : (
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
                Capped to <code>min(image.width, screen.width)</code> while
                keeping the real aspect ratio attributes.
              </p>
              <p class={css.url}>{threadSrc}</p>
              <p
                class={css.stats}
                data-image-stats
              >
                Measuring…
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
              >
                Measuring…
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
              >
                Measuring…
              </p>
              <p class={css.meta}>
                HTML attrs: width=&quot;{fixedWidth}&quot; height=&quot;
                {fixedHeight}&quot;
              </p>
            </div>
          </article>

          <article class={css.card}>
            <div class={css.frame}>
              <img
                class={css.preview}
                src={originalSrc}
                width={item.width}
                height={item.height}
                alt={`Original untouched file ${item.filename}`}
                loading='lazy'
                decoding='async'
                onload={browser.measureImage}
              />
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
              >
                Measuring…
              </p>
              <p class={css.meta}>
                <a href={`${originalSrc}?download=1`}>download original</a>{' '}
                · {formatBytes(item.size)} on disk
              </p>
            </div>
          </article>
        </div>
      )}
    </section>
  )
}
