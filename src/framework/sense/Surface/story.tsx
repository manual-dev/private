import { Text } from '../Text/index.tsx'
import { Surface } from './index.tsx'

export const meta = {
  id: 'surface',
  title: 'Surface',
  group: 'Surfaces',
  status: 'stable',
  pattern: 'Surface',
  summary:
    'Low-level surface primitive providing elevation, radius, border, and padding tokens.',
  tokens: [
    '--surface',
    '--surface-2',
    '--line-hair',
    '--sh-soft',
    '--sh-float'
  ],
  a11y: [
    'Preserves readable foreground ink across all elevation steps'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'elevations',
    title: 'Elevation Levels',
    render: () => (
      <div data-s='grid-3'>
        <Surface
          elevation={0}
          bordered
          padding='md'
        >
          <div data-s='stack-sm'>
            <Text
              sm
              semibold
            >
              Elevation 0
            </Text>
            <Text
              muted
              xs
            >
              Base canvas plane with hairline border.
            </Text>
          </div>
        </Surface>
        <Surface
          elevation={2}
          bordered
          padding='md'
        >
          <div data-s='stack-sm'>
            <Text
              sm
              semibold
            >
              Elevation 2
            </Text>
            <Text
              muted
              xs
            >
              Soft lift for cards and grouped blocks.
            </Text>
          </div>
        </Surface>
        <Surface
          elevation={4}
          bordered
          padding='md'
        >
          <div data-s='stack-sm'>
            <Text
              sm
              semibold
            >
              Elevation 4
            </Text>
            <Text
              muted
              xs
            >
              Highest floating overlay depth.
            </Text>
          </div>
        </Surface>
      </div>
    )
  }
]
