export function updateFileLabel(event: Event): void {
  const input = event.currentTarget as HTMLInputElement
  const label = input.nextElementSibling
  const files = [...(input.files ?? [])]

  if (!label || !files.length) {
    return
  }

  if (files.length === 1) {
    const file = files[0]

    label.textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`

    return
  }

  const totalKb = Math.round(
    files.reduce((sum, file) => sum + file.size, 0) / 1024
  )

  label.textContent = `${files.length} files selected (${totalKb} KB)`
}
