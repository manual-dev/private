import { Eyebrow } from './index.tsx'

export const meta = {
  id: 'eyebrow',
  title: 'Eyebrow',
  group: 'Typography',
  status: 'stable',
  pattern: 'Text',
  summary:
    'Mono uppercase tracked label used above headings and section groups.',
  tokens: [
    '--font-mono',
    '--text-eyebrow',
    '--ink-2',
    '--accent-ink'
  ],
  a11y: [
    'Use sparingly for concise labels; avoid long uppercase paragraphs'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Tones',
    render: () => (
      <div data-s='stack-sm'>
        <Eyebrow>Directory</Eyebrow>
        <Eyebrow accent>Featured</Eyebrow>
        <Eyebrow subtle>Archived</Eyebrow>
        <Eyebrow muted>Metadata</Eyebrow>
      </div>
    )
  }
]
