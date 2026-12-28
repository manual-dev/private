import {
  copyCurrentPostLink,
  selectBlogFilter,
  showBlogIndex,
  toggleCurrentBlogSave
} from '../browser.ts'
import { openComposer } from '../Composer/browser.ts'

export function toggleCurrentSave(): void {
  toggleCurrentBlogSave()
}

export function copyPostLink(): void {
  copyCurrentPostLink()
}

export function deleteCurrentPost(): void {}

export function showIndex(): void {
  showBlogIndex()
}

export function selectFilter(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const filter = btn?.dataset.filter

  if (!filter) {
    return
  }

  selectBlogFilter(filter)
}

export function showComposer(): void {
  openComposer()
}

export function searchPosts(_ev: Event): void {}
