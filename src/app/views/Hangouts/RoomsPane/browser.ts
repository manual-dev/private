export function openCreateRoomModal(): void {
  document.dispatchEvent(new CustomEvent('hangouts:open-create-room'))
}
