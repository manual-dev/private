import { Text } from './index.tsx'

export const meta = {
  id: 'text',
  title: 'Text',
  group: 'Typography',
  status: 'stable',
  pattern: 'Text',
  summary:
    'Body and UI text primitive with bare boolean scale, weight, tone, truncate, and tabular modifiers.',
  tokens: [
    '--ink',
    '--ink-2',
    '--ink-3',
    '--accent-ink',
    '--done',
    '--warn',
    '--del'
  ],
  a11y: [
    'Use semantic as element (p, span, label) appropriate to surrounding markup'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'scale',
    title: 'Scale & Weights',
    render: () => (
      <div data-s='stack-sm'>
        <Text
          lg
          semibold
        >
          Large semibold lead text
        </Text>
        <Text md>
          Medium body copy tuned for comfortable reading across
          themes.
        </Text>
        <Text
          sm
          medium
        >
          Small medium UI label
        </Text>
        <Text
          xs
          muted
        >
          Extra-small muted caption metadata
        </Text>
        <Text
          sm
          tabular
          semibold
        >
          1,284.50 USD
        </Text>
      </div>
    )
  },
  {
    id: 'tones',
    title: 'Semantic Tones',
    render: () => (
      <div data-s='row-wrap'>
        <Text sm>Default</Text>
        <Text
          sm
          muted
        >
          Muted
        </Text>
        <Text
          sm
          subtle
        >
          Subtle
        </Text>
        <Text
          sm
          accent
          semibold
        >
          Accent
        </Text>
        <Text
          sm
          done
          semibold
        >
          Done
        </Text>
        <Text
          sm
          warn
          semibold
        >
          Warn
        </Text>
        <Text
          sm
          del
          semibold
        >
          Danger
        </Text>
      </div>
    )
  }
]
