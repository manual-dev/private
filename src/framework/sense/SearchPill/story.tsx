import { SearchPill } from './index.tsx'

export const meta = {
  id: 'search-pill',
  title: 'SearchPill',
  group: 'Forms',
  status: 'stable',
  pattern: 'Searchbox',
  summary: 'Rounded pill search control styled for open-canvas headers and directories.',
  tokens: ['--r-pill', '--row-tint', '--input-well', '--line-hair', '--accent'],
  a11y: ['Explicit aria-label and 44px mobile hit target'],
  keyboard: []
}

export const stories = [
  {
    id: 'sizes',
    title: 'Sizes',
    render: () => (
      <div style='display:grid;gap:10px;max-width:360px'>
        <SearchPill size='md' placeholder='Search threads…' />
        <SearchPill size='lg' placeholder='Search everything…' />
      </div>
    )
  }
]
