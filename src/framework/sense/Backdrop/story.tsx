import { Text } from '../Text/index.tsx'
import { Backdrop } from './index.tsx'

export const meta = {
  id: 'backdrop',
  title: 'Backdrop',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Backdrop',
  summary:
    'Soft dimmed/blurred backdrop surface used behind elevated overlays and drawers.',
  tokens: ['--overlay-scrim', '--z-backdrop', '--ease-snappy'],
  a11y: [
    'Marked aria-hidden="true" so assistive tech focuses the foreground overlay'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'visible',
    title: 'Visible Overlay Layer',
    render: () => (
      <div data-s='wide'>
        <div data-s='backdrop-demo'>
          <div data-s='demo-bg'>
            <strong>Workspace Feed</strong>
            <Text
              muted
              sm
            >
              Underlying content dims smoothly when a modal backdrop
              activates.
            </Text>
          </div>
          <Backdrop
            data-s='backdrop-overlay'
            visible
          />
        </div>
      </div>
    )
  }
]
