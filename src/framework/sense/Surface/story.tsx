import { Surface } from './index.tsx'

export const meta = {
  id: 'surface',
  title: 'Surface',
  group: 'Foundations',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Elevated container using Sense elevation shadows, rim highlights, and hairline borders.',
  tokens: ['--surface', '--panel-solid', '--line-hair', '--elev-0', '--elev-1', '--elev-2', '--elev-3', '--elev-4'],
  a11y: ['Pure presentational container; apply landmark or heading inside'],
  keyboard: []
}

export const stories = [
  {
    id: 'elevations',
    title: 'Elevations',
    render: () => (
      <div style='display:grid;gap:12px'>
        <Surface elevation={0}>Flat surface (elev-0)</Surface>
        <Surface elevation={1}>Rim surface (elev-1)</Surface>
        <Surface elevation={2}>Card surface (elev-2)</Surface>
        <Surface elevation={3}>Popover surface (elev-3)</Surface>
        <Surface elevation={4}>Modal surface (elev-4)</Surface>
      </div>
    )
  }
]
