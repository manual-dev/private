import { ColorSwatch } from './index.tsx'

export const meta = {
  id: 'color-swatch',
  title: 'ColorSwatch',
  group: 'Status',
  status: 'stable',
  pattern: 'Swatch',
  summary:
    'Theme-aware color swatch rendered through semantic boolean presets or CSS token rules with zero inline styles.',
  tokens: [
    '--accent',
    '--done',
    '--warn',
    '--del',
    '--surface',
    '--panel-bg',
    '--bg-app',
    '--ink'
  ],
  a11y: [
    'Uses role="img" and aria-label when static, aria-current when rendered as a selected link'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'presets',
    title: 'Semantic Presets',
    render: () => (
      <div data-s='row-wrap'>
        <ColorSwatch
          accent
          label='Accent'
        />
        <ColorSwatch
          done
          label='Done'
        />
        <ColorSwatch
          warn
          label='Warn'
        />
        <ColorSwatch
          del
          label='Danger'
        />
        <ColorSwatch
          surface
          label='Surface'
        />
        <ColorSwatch
          panel
          label='Panel'
        />
        <ColorSwatch
          canvas
          label='Canvas'
        />
        <ColorSwatch
          ink
          label='Ink'
        />
      </div>
    )
  },
  {
    id: 'sizes',
    title: 'Sizes & Selection',
    render: () => (
      <div data-s='row-lg'>
        <ColorSwatch
          sm
          accent
          label='Small swatch'
        />
        <ColorSwatch
          md
          accent
          selected
          label='Selected medium swatch'
        />
        <ColorSwatch
          lg
          done
          label='Large swatch'
        />
      </div>
    )
  }
]
