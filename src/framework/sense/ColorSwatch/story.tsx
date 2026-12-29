import { ColorSwatch } from './index.tsx'

export const meta = {
  id: 'color-swatch',
  title: 'ColorSwatch',
  group: 'Forms',
  status: 'stable',
  pattern: 'Image / Link',
  summary: 'Theme-safe color preview swatch with accessible label and selection ring.',
  tokens: ['--line-strong', '--focus-color', '--r-inner'],
  a11y: ['Always provides an accessible label describing the color token or swatch'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Tokens',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content'>
        <ColorSwatch color='var(--accent)' label='Accent' selected />
        <ColorSwatch color='var(--done)' label='Done' />
        <ColorSwatch color='var(--warn)' label='Warning' />
        <ColorSwatch color='var(--del)' label='Danger' />
      </div>
    )
  }
]
