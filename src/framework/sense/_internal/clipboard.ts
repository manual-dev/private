export async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)

      return true
    }
  } catch {
    // WHY: Fall through to execCommand fallback when clipboard API is blocked in non-HTTPS contexts.
  }

  try {
    const field = document.createElement('textarea')

    field.value = value
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.append(field)
    field.select()
    const ok = document.execCommand('copy')

    field.remove()

    return ok
  } catch {
    return false
  }
}
