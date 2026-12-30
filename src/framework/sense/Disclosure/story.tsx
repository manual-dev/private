import { Text } from '../Text/index.tsx'
import { Disclosure } from './index.tsx'

export const meta = {
  id: 'disclosure',
  title: 'Disclosure',
  group: 'Disclosure',
  status: 'stable',
  pattern: 'Disclosure',
  summary:
    'Single collapsible section built on native <details>/<summary> with optional metadata and danger tone.',
  tokens: ['--line-hair', '--ink', '--ink-2', '--del'],
  a11y: ['Native browser disclosure state and keyboard interaction'],
  keyboard: [{ key: 'Enter / Space', action: 'Toggle open state' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Standard & Danger',
    render: () => (
      <div data-s='wide'>
        <div data-s='stack'>
          <Disclosure
            summary='Advanced export options'
            meta='JSON · CSV'
            open
          >
            <Text
              muted
              sm
            >
              Exports include workspace settings, role assignments,
              and historical audit events scoped to your selection.
            </Text>
          </Disclosure>
          <Disclosure
            summary='Danger zone: archive workspace'
            meta='Irreversible'
            danger
          >
            <Text
              muted
              sm
            >
              Archiving freezes member posting immediately and revokes
              all active invite links.
            </Text>
          </Disclosure>
        </div>
      </div>
    )
  }
]
