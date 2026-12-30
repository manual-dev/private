import { Link } from './index.tsx'

export const meta = {
  id: 'link',
  title: 'Link',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Link',
  summary:
    'Styled anchor using bare boolean props for tone and underline behavior.',
  tokens: ['--accent-ink', '--ink', '--ink-2', '--ink-3'],
  a11y: ['Adds rel="noopener noreferrer" when external is set'],
  keyboard: [{ key: 'Enter', action: 'Follow link' }]
}

export const stories = [
  {
    id: 'variants',
    title: 'Tones & Underline Modes',
    render: () => (
      <div data-s='stack-sm'>
        <Link
          href='#accent'
          accent
          underlineHover
        >
          Accent link (hover underline)
        </Link>
        <Link
          href='#inline'
          inline
          underlineAlways
        >
          Inline documentation link
        </Link>
        <Link
          href='#subtle'
          subtle
        >
          Subtle secondary link
        </Link>
        <Link
          href='#muted'
          muted
        >
          Muted metadata link
        </Link>
        <Link
          href='https://developer.mozilla.org'
          accent
          external
        >
          External MDN reference
        </Link>
      </div>
    )
  }
]
