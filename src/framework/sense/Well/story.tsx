import { Text } from '../Text/index.tsx'
import { Well } from './index.tsx'

export const meta = {
  id: 'well',
  title: 'Well',
  group: 'Surfaces',
  status: 'stable',
  pattern: 'Surface',
  summary:
    'Recessed inset well used to group secondary controls, previews, or empty states.',
  tokens: ['--input-well', '--line-hair', '--r-card'],
  a11y: [
    'Ensure foreground text retains WCAG AA contrast against the inset fill'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'paddings',
    title: 'Padding Scales',
    render: () => (
      <div data-s='stack'>
        <Well padding='sm'>
          <div data-s='well-demo'>
            <Text
              sm
              semibold
            >
              Compact well (sm)
            </Text>
            <Text
              muted
              xs
            >
              Used for inline filter bars and subtle callouts.
            </Text>
          </div>
        </Well>
        <Well padding='md'>
          <div data-s='well-demo'>
            <Text
              sm
              semibold
            >
              Standard well (md)
            </Text>
            <Text
              muted
              xs
            >
              Groups helper content or code snippets cleanly inside a
              card.
            </Text>
          </div>
        </Well>
        <Well padding='lg'>
          <div data-s='well-demo'>
            <Text
              sm
              semibold
            >
              Spacious well (lg)
            </Text>
            <Text
              muted
              xs
            >
              Ideal for empty states, onboarding prompts, and drop
              zones.
            </Text>
          </div>
        </Well>
      </div>
    )
  }
]
