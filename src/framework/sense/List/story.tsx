import { List } from './index.tsx'

export const meta = {
  id: 'list',
  title: 'List',
  group: 'Data',
  status: 'stable',
  pattern: 'List',
  summary:
    'Clean <ul>/<ol> stack supporting divided hairlines, interactive row hover, and compact gaps.',
  tokens: ['--line-hair', '--row-tint', '--ink'],
  a11y: ['Uses native list semantics for screen reader item counts'],
  keyboard: []
}

export const stories = [
  {
    id: 'divided',
    title: 'Divided & Interactive',
    render: () => (
      <div data-s='mid'>
        <List
          divided
          interactive
        >
          <li data-s='list-item-plain'>
            Review pending theme contrast report
          </li>
          <li data-s='list-item-plain'>
            Publish Sense Studio navigation update
          </li>
          <li data-s='list-item-plain'>
            Archive deprecated layout wrapper tokens
          </li>
        </List>
      </div>
    )
  }
]
