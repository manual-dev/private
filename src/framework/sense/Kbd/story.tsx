import { Text } from '../Text/index.tsx'
import { Kbd } from './index.tsx'

export const meta = {
  id: 'kbd',
  title: 'Kbd',
  group: 'Typography',
  status: 'stable',
  pattern: 'Keyboard Key',
  summary:
    'Keycap badge rendered with native <kbd> for documenting shortcuts and chord hints.',
  tokens: ['--font-mono', '--surface', '--line-strong', '--ink'],
  a11y: ['Uses semantic <kbd> element'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Shortcut Chords',
    render: () => (
      <div data-s='stack'>
        <div data-s='row-lg'>
          <span data-s='kbd-row'>
            <Kbd>Cmd</Kbd>
            <span>+</span>
            <Kbd>K</Kbd>
          </span>
          <Text
            muted
            sm
          >
            Command palette
          </Text>
        </div>
        <div data-s='row-lg'>
          <span data-s='kbd-row'>
            <Kbd>Shift</Kbd>
            <span>+</span>
            <Kbd>F10</Kbd>
          </span>
          <Text
            muted
            sm
          >
            Open context menu
          </Text>
        </div>
        <div data-s='row-lg'>
          <span data-s='kbd-row'>
            <Kbd>Esc</Kbd>
          </span>
          <Text
            muted
            sm
          >
            Dismiss active overlay
          </Text>
        </div>
      </div>
    )
  }
]
