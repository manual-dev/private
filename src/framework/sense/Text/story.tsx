import { Text } from './index.tsx'

export const meta = {
  id: 'text',
  title: 'Text',
  group: 'Typography',
  status: 'stable',
  pattern: 'Text',
  summary: 'Body copy with semantic tones, sizes, weights, and optional truncation or tabular numerals.',
  tokens: ['--ink', '--ink-2', '--ink-3', '--accent-ink', '--done', '--warn', '--del'],
  a11y: ['Pairs semantic tones with sufficient contrast across all 59 themes'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Semantic Tones',
    render: () => (
      <div style='display:grid;gap:6px'>
        <Text tone='ink'>Primary ink body copy for main reading.</Text>
        <Text tone='muted'>Muted ink-2 copy for secondary descriptions.</Text>
        <Text tone='subtle'>Subtle ink-3 metadata and captions.</Text>
        <Text tone='accent'>Accent ink highlight text.</Text>
        <Text tone='done'>Done status confirmation message.</Text>
        <Text tone='warn'>Warning tone message.</Text>
        <Text tone='del'>Destructive error tone message.</Text>
      </div>
    )
  }
]
