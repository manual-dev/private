import { Text } from '../Text/index.tsx'
import { Divider } from './index.tsx'

export const meta = {
  id: 'divider',
  title: 'Divider',
  group: 'Layout',
  status: 'stable',
  pattern: 'Separator',
  summary:
    'Semantic <hr> hairline rule using boolean faint, hair, and strong ink tones.',
  tokens: ['--line-hair', '--line-faint', '--line-strong'],
  a11y: ['Uses native <hr> with aria-orientation for vertical rules'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Tones',
    render: () => (
      <div data-s='wide'>
        <div data-s='stack'>
          <div data-s='stack-sm'>
            <Text
              muted
              xs
            >
              Faint
            </Text>
            <Divider faint />
          </div>
          <div data-s='stack-sm'>
            <Text
              muted
              xs
            >
              Hair (default)
            </Text>
            <Divider hair />
          </div>
          <div data-s='stack-sm'>
            <Text
              muted
              xs
            >
              Strong
            </Text>
            <Divider strong />
          </div>
        </div>
      </div>
    )
  }
]
