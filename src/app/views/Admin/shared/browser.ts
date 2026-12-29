export function openDialog(event: Event): void {
  const id = (event.currentTarget as HTMLElement | null)?.dataset.dialog
  if (!id) return
  const dialog = document.getElementById(id) as HTMLDialogElement | null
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

  const value = btn.dataset.copyMode === 'origin-path'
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
  const expected = (input?.dataset.confirmMatch ?? '').trim().toLowerCase()
  const btnId = input?.dataset.confirmTarget
  if (!input || !btnId) return
  const btn = document.getElementById(btnId) as HTMLButtonElement | null
  if (!btn) return
  const current = input.value.trim().toLowerCase()
  btn.disabled = !expected || (current !== expected && `@${current}` !== expected)
}

export function syncRangeValue(event: Event): void {
  const input = event.currentTarget as HTMLInputElement | null
  if (!input) return
  const min = Number(input.min || 0)
  const max = Number(input.max || 100)
  const val = Number(input.value)
  const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0
  input.style.setProperty('--pct', `${pct}%`)

  const outputId = input.dataset.output
  if (!outputId) return
  const output = document.getElementById(outputId)
  if (!output) return
  const unit = input.dataset.unit ?? ''
  output.textContent = unit ? `${input.value} ${unit}` : input.value
}
