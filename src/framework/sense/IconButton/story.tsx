import { IconButton } from './index.tsx'

export const meta = {
  id: 'icon-button',
  title: 'IconButton',
  group: 'Actions',
  status: 'stable',
  pattern: 'Button',
  summary:
    'Square icon-only button using bare boolean variant/size props and requiring an explicit ariaLabel.',
  tokens: [
    '--ink-2',
    '--ink',
    '--line',
    '--accent-soft',
    '--del-soft'
  ],
  a11y: [
    'Enforces required ariaLabel via TypeScript and oxlint',
    '44px touch target on mobile'
  ],
  keyboard: [{ key: 'Enter / Space', action: 'Activate button' }]
}

export const stories = [
  {
    id: 'variants',
    title: 'Variants',
    render: () => (
      <div data-s='row-wrap'>
        <IconButton
          icon='magnifying-glass'
          ariaLabel='Search'
          subtle
        />
        <IconButton
          icon='sliders-horizontal'
          ariaLabel='Filter'
          ghost
        />
        <IconButton
          icon='bookmark-simple'
          ariaLabel='Bookmark'
          accent
        />
        <IconButton
          icon='plus'
          ariaLabel='Create'
          primary
        />
        <IconButton
          icon='trash'
          ariaLabel='Delete'
          danger
        />
      </div>
    )
  },
  {
    id: 'sizes',
    title: 'Sizes & Pressed State',
    render: () => (
      <div data-s='row'>
        <IconButton
          icon='bell'
          ariaLabel='Small notifications'
          subtle
          sm
        />
        <IconButton
          icon='bell'
          ariaLabel='Medium notifications'
          subtle
          md
        />
        <IconButton
          icon='bell'
          ariaLabel='Large notifications'
          subtle
          lg
        />
        <IconButton
          icon='push-pin'
          ariaLabel='Pinned'
          accent
          pressed
        />
      </div>
    )
  }
]
