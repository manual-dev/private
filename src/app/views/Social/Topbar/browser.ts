export function openComposeDialog(): void {
  document.dispatchEvent(new CustomEvent('social:open-compose'))
}
