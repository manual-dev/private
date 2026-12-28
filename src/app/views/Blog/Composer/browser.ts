import { handleClick as handleBlogClick } from '../browser.ts'

export function openComposer(): void {
  // Composer dialog is wired directly when enabled.
}

export function hideComposer(): void {
  // Composer dialog is wired directly when enabled.
}

export function handleClick(ev: Event): void {
  handleBlogClick(ev)
}

export function dismissComposer(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    hideComposer()
  }
}

export function switchComposerMode(_ev: Event): void {}

export function chooseCover(_ev: Event): void {}

export function refreshComposerStats(): void {}

export function publishPost(ev: Event): void {
  ev.preventDefault()
}
