export function openDialog(event: Event): void {
  const id = (event.currentTarget as HTMLElement | null)?.dataset
    .dialog
  if (!id) return
  const dialog = document.getElementById(
    id
  ) as HTMLDialogElement | null
  if (dialog && typeof dialog.showModal === 'function') {
    dialog.showModal()
  }
}

export function closeDialog(event: Event): void {
  const trigger = event.currentTarget as HTMLElement | null
  const id = trigger?.dataset.dialog
  const dialog = id
    ? (document.getElementById(id) as HTMLDialogElement | null)
    : (trigger?.closest('dialog') as HTMLDialogElement | null)
  dialog?.close()
}

export function dismissDialog(event: MouseEvent): void {
  const dialog = event.currentTarget as HTMLDialogElement | null
  if (dialog && event.target === dialog) {
    dialog.close()
  }
}

export async function copyValue(event: Event): Promise<void> {
  const btn = event.currentTarget as HTMLButtonElement | null
  const raw = btn?.dataset.copy ?? ''
  if (!btn || !raw) return

  const value =
    btn.dataset.copyMode === 'origin-path'
      ? `${window.location.origin}${raw}`
      : raw

  const original = btn.dataset.label || btn.textContent || ''
  if (!btn.dataset.label) btn.dataset.label = original

  try {
    await navigator.clipboard.writeText(value)
    btn.textContent = 'Copied'
    window.setTimeout(() => {
      btn.textContent = original
    }, 1400)
  } catch {
    btn.textContent = 'Failed'
    window.setTimeout(() => {
      btn.textContent = original
    }, 1600)
  }
}

export function downloadPayload(event: Event): void {
  const btn = event.currentTarget as HTMLButtonElement | null
  const targetId = btn?.dataset.payloadId
  const filename = btn?.dataset.filename || 'export.json'
  if (!targetId) return

  const text = document.getElementById(targetId)?.textContent ?? ''
  if (!text) return

  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function toggleDeleteConfirm(event: Event): void {
  const input = event.currentTarget as HTMLInputElement | null
  const expected = (input?.dataset.confirmMatch ?? '')
    .trim()
    .toLowerCase()
  const btnId = input?.dataset.confirmTarget
  if (!input || !btnId) return
  const btn = document.getElementById(
    btnId
  ) as HTMLButtonElement | null
  if (!btn) return
  const current = input.value.trim().toLowerCase()
  btn.disabled =
    !expected || (current !== expected && `@${current}` !== expected)
}

export function syncRangeValue(event: Event): void {
  const input = event.currentTarget as HTMLInputElement | null
  if (!input) return
  const min = Number(input.min || 0)
  const max = Number(input.max || 100)
  const val = Number(input.value)
  const pct =
    max > min
      ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100))
      : 0
  input.style.setProperty('--pct', `${pct}%`)

  const outputId = input.dataset.output
  if (!outputId) return
  const output = document.getElementById(outputId)
  if (!output) return
  const unit = input.dataset.unit ?? ''
  output.textContent = unit ? `${input.value} ${unit}` : input.value
}

const savedTimers = new WeakMap<Element, number>()

function applyStatusStrip(
  section: string | undefined,
  status: { tone: string; text: string } | null | undefined
): void {
  if (!section || !status) return
  const strip = document.querySelector<HTMLElement>(
    `[data-status-strip="${section}"]`
  )
  if (!strip) return
  const dot = strip.querySelector<HTMLElement>('[data-status-dot]')
  const text = strip.querySelector<HTMLElement>('[data-status-text]')
  if (dot) dot.dataset.tone = status.tone
  if (text) text.textContent = status.text
}

export async function saveSettingControl(
  event: Event
): Promise<void> {
  const input = event.currentTarget as
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null
  if (!input) return

  const key = input.dataset.settingKey ?? ''
  const url = input.dataset.saveUrl ?? ''
  if (!key || !url) return

  const row = input.closest<HTMLElement>('[data-setting-row]')
  const errorEl = row?.querySelector<HTMLElement>(
    '[data-setting-error]'
  )
  const isCheckbox =
    input instanceof HTMLInputElement && input.type === 'checkbox'
  let value = input.value
  if (isCheckbox) {
    value = input.checked ? 'true' : 'false'
  }

  if (row) {
    const prev = savedTimers.get(row)
    if (prev) window.clearTimeout(prev)
    row.dataset.state = 'saving'
  }
  if (errorEl) {
    errorEl.textContent = ''
    errorEl.hidden = true
  }

  const body = new FormData()
  body.set('key', key)
  body.set('value', value)

  try {
    const res = await fetch(url, {
      method: 'POST',
      body,
      mode: 'same-origin',
      credentials: 'same-origin'
    })
    const payload = (await res.json()) as {
      ok?: boolean
      error?: string
      section?: string
      status?: { tone: string; text: string } | null
    }
    if (!res.ok || !payload.ok) {
      if (isCheckbox) input.checked = !input.checked
      if (row) row.dataset.state = 'error'
      if (errorEl) {
        errorEl.textContent = payload.error || 'Could not save.'
        errorEl.hidden = false
      }
      return
    }

    applyStatusStrip(payload.section, payload.status)
    if (row) {
      row.dataset.state = 'saved'
      const timer = window.setTimeout(() => {
        if (row.dataset.state === 'saved') {
          delete row.dataset.state
        }
      }, 1400)
      savedTimers.set(row, timer)
    }
  } catch {
    if (isCheckbox) input.checked = !input.checked
    if (row) row.dataset.state = 'error'
    if (errorEl) {
      errorEl.textContent = 'Connection error. Please try again.'
      errorEl.hidden = false
    }
  }
}

export function handleSettingKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Enter') return
  const input = event.currentTarget as HTMLInputElement | null
  if (!input || input.tagName !== 'INPUT') return
  event.preventDefault()
  input.blur()
}
