import { Text } from '../Text/index.tsx'
import { InlineCode } from './index.tsx'

export const meta = {
  id: 'inline-code',
  title: 'InlineCode',
  group: 'Typography',
  status: 'stable',
  pattern: 'Code',
  summary:
    'Semantic inline code span styled with theme code surface tokens.',
  tokens: ['--font-mono', '--code-bg', '--code-ink', '--line-hair'],
  a11y: ['Uses semantic <code> element'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'In Running Prose',
    render: () => (
      <div data-s='wide'>
        <Text sm>
          Import primitives directly from{' '}
          <InlineCode>#sense</InlineCode> and pass bare boolean
          modifiers like <InlineCode>primary</InlineCode>,{' '}
          <InlineCode>sm</InlineCode>, or{' '}
          <InlineCode>raised</InlineCode> instead of string variant
          props.
        </Text>
      </div>
    )
  }
]
