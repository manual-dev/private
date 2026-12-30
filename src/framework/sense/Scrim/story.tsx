import { Text } from '../Text/index.tsx'
import { Scrim } from './index.tsx'

export const meta = {
  id: 'scrim',
  title: 'Scrim',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Scrim',
  summary:
    'Translucent scrim layer placed behind floating surfaces to direct visual focus.',
  tokens: ['--overlay-scrim', '--z-backdrop'],
  a11y: [
    'Purely visual layer; ensure modal traps focus in the foreground'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'open',
    title: 'Active Scrim',
    render: () => (
      <div data-s='wide'>
        <div data-s='scrim-demo'>
          <div data-s='demo-bg'>
            <strong>Behind scrim</strong>
            <Text
              muted
              sm
            >
              Background controls remain visible for spatial context.
            </Text>
          </div>
          <Scrim
            open
            data-s='scrim-overlay'
          />
        </div>
      </div>
    )
  }
]
