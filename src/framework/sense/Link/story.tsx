import { Link } from './index.tsx'

export const meta = {
  id: 'link',
  title: 'Link',
  group: 'Actions',
  status: 'stable',
  pattern: 'Link',
  summary: 'Semantic anchor styled across inline, subtle, muted, and accent variants.',
  tokens: ['--accent-ink', '--accent-ring', '--ink', '--ink-2'],
  a11y: ['External links add rel="noopener noreferrer" and an accessible cue'],
  keyboard: [{ key: 'Enter', action: 'Navigate to destination' }]
}

export const stories = [
  {
    id: 'variants',
    title: 'Variants',
    render: () => (
      <div style='display:grid;gap:8px;justify-items:start'>
        <Link href='#inline' variant='inline'>Inline documentation link</Link>
        <Link href='#accent' variant='accent'>Accent navigation link</Link>
        <Link href='#subtle' variant='subtle'>Subtle row link</Link>
        <Link href='#muted' variant='muted'>Muted metadata link</Link>
        <Link href='https://example.com' external>External reference</Link>
      </div>
    )
  }
]
