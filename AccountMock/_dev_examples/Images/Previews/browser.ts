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

async function resolveByteSize(
  img: HTMLImageElement,
  readout: HTMLElement
): Promise<number> {
  const serverBytes = Number(readout.dataset.bytes)

  if (serverBytes > 0) {
    return serverBytes
  }

  const entries = performance.getEntriesByName(
    img.currentSrc
  ) as PerformanceResourceTiming[]
  const entry = entries[entries.length - 1]
  const timingBytes =
    entry?.encodedBodySize || entry?.transferSize || 0

  if (timingBytes > 0) {
    return timingBytes
  }

  try {
    const res = await fetch(img.currentSrc, { method: 'HEAD' })
    const length = Number(res.headers.get('content-length'))

    return length > 0 ? length : 0
  } catch {
    return 0
  }
}

export async function measureImage(event: Event): Promise<void> {
  const img = event.target

  if (!(img instanceof HTMLImageElement)) {
    return
  }

  const card = img.closest('article')
  const readout = card?.querySelector(
    '[data-image-stats]'
  ) as HTMLElement | null

  if (!readout) {
    return
  }

  const bytes = await resolveByteSize(img, readout)
  const originalBytes = Number(readout.dataset.originalBytes) || 0
  const sizePart =
    bytes > 0 ? ` · ${formatSavings(bytes, originalBytes)}` : ''

  readout.textContent = `${img.naturalWidth}×${img.naturalHeight} px${sizePart}`
}

export function loadOriginal(event: Event): void {
  const button = event.currentTarget as HTMLButtonElement
  const frame = button.parentElement
  const src = button.dataset.src

  if (!frame || !src) {
    return
  }

  const img = document.createElement('img')

  img.src = src
  img.alt = button.dataset.alt ?? ''
  img.className = button.dataset.imgClass ?? ''
  img.decoding = 'async'

  const width = Number(button.dataset.width)
  const height = Number(button.dataset.height)

  if (width > 0) {
    img.width = width
  }

  if (height > 0) {
    img.height = height
  }

  img.addEventListener('load', () => {
    void measureImage({ target: img } as unknown as Event)
  })

  frame.replaceChildren(img)
}
