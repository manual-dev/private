import { SearchInput } from './index.tsx'

export const meta = {
  id: 'search-input',
  title: 'SearchInput',
  group: 'Forms',
  status: 'stable',
  pattern: 'Searchbox',
  summary: 'Rectangular inline search field with leading icon and clear button.',
  tokens: ['--input-well', '--line', '--accent', '--ink-3'],
  a11y: ['Explicit aria-label on input and clear button'],
  keyboard: [{ key: 'Escape', action: 'Clear search in supported browsers' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:340px'>
        <SearchInput placeholder='Filter members…' />
      </div>
    )
  }
]
