import { SearchInput } from './index.tsx'

export const meta = {
  id: 'search-input',
  title: 'SearchInput',
  group: 'Forms',
  status: 'stable',
  pattern: 'Search Input',
  summary:
    'Search field with leading magnifier icon, optional clear button, and boolean size props.',
  tokens: ['--input-well', '--line', '--ink-2', '--accent-ring'],
  a11y: ['Uses native type="search" with ariaLabel'],
  keyboard: [
    { key: 'Escape', action: 'Clear search text (browser native)' }
  ]
}

export const stories = [
  {
    id: 'sizes',
    title: 'Sizes & Clearable',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <SearchInput
            id='si-sm'
            sm
            placeholder='Filter members…'
            ariaLabel='Filter members'
          />
          <SearchInput
            id='si-md'
            md
            value='contrast'
            clearable
            placeholder='Search components…'
            ariaLabel='Search components'
          />
          <SearchInput
            id='si-lg'
            lg
            placeholder='Search entire workspace…'
            ariaLabel='Search entire workspace'
          />
        </div>
      </div>
    )
  }
]
