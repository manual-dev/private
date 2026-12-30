export function togglePasswordVisibility(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const wrap = btn.closest('[data-password-wrap]')
  const input = wrap?.querySelector('input')

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const reveal = input.type === 'password'
  input.type = reveal ? 'text' : 'password'
  btn.setAttribute('aria-pressed', String(reveal))
  btn.setAttribute(
    'aria-label',
    reveal ? 'Hide password' : 'Show password'
  )
  btn.dataset.revealed = reveal ? 'true' : 'false'
}
