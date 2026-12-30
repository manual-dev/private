import { Kbd } from '../Kbd/index.tsx'
import { SearchPill } from './index.tsx'

export const meta = {
  id: 'search-pill',
  title: 'SearchPill',
  group: 'Forms',
  status: 'stable',
  pattern: 'Search Input',
  summary:
    'Rounded topbar search pill with trailing shortcut slot and boolean size props.',
  tokens: ['--input-well', '--line', '--r-pill', '--ink-2'],
  a11y: [
    'Uses native search input semantics with explicit ariaLabel'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'sizes',
    title: 'Medium & Large',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <SearchPill
            id='sp-md'
            md
            placeholder='Jump to thread or member…'
            ariaLabel='Jump to thread or member'
            trailing={<Kbd>/</Kbd>}
          />
          <SearchPill
            id='sp-lg'
            lg
            placeholder='Search documentation and themes…'
            ariaLabel='Search documentation and themes'
            trailing={<Kbd>⌘K</Kbd>}
          />
        </div>
      </div>
    )
  }
]
