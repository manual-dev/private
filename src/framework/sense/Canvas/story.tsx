import { Text } from '../Text/index.tsx'
import { Canvas } from './index.tsx'

export const meta = {
  id: 'canvas',
  title: 'Canvas',
  group: 'Layout',
  status: 'stable',
  pattern: 'Container',
  summary:
    'Reading-width page content surface inside a Window body with optional inner padding.',
  tokens: ['--space-4', '--space-5', '--space-6'],
  a11y: [
    'Maintains comfortable line length for prose and long-form views'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'widths',
    title: 'Framed Reading Width',
    render: () => (
      <div data-s='stack'>
        <Canvas
          width='narrow'
          data-s='dashed-frame'
        >
          <Text
            sm
            semibold
          >
            Narrow canvas
          </Text>
          <Text
            muted
            sm
          >
            Ideal for settings forms, focused reading views, and
            onboarding flows.
          </Text>
        </Canvas>
        <Canvas
          width='wide'
          data-s='dashed-frame'
        >
          <Text
            sm
            semibold
          >
            Wide canvas
          </Text>
          <Text
            muted
            sm
          >
            Suited for comparison tables, moderation ledgers, and
            multi-column directories.
          </Text>
        </Canvas>
      </div>
    )
  }
]
