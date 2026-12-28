import type { WikiPage } from './types.ts'

export const STATUS_LABELS: Record<WikiPage['status'], string> = {
  verified: 'Verified',
  stale: 'Needs review',
  draft: 'Draft'
}
