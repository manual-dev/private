import { Layer } from './index.tsx'

export const meta = {
  id: 'layer',
  title: 'Layer',
  group: 'Foundations',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Semantic background elevation tier mapping cleanly onto theme surface tokens.',
  tokens: ['--layer-0', '--layer-1', '--layer-2', '--layer-3', '--layer-4'],
  a11y: ['Maintains ink contrast across all five surface tiers in all 59 themes'],
  keyboard: []
}

export const stories = [
  {
    id: 'tiers',
    title: 'Elevation Tiers (0–4)',
    render: () => (
      <div style='display:grid;gap:8px'>
        <Layer level={0} style='padding:12px'>Layer 0 (--bg)</Layer>
        <Layer level={1} style='padding:12px'>Layer 1 (--pane-tint)</Layer>
        <Layer level={2} style='padding:12px'>Layer 2 (--panel-bg)</Layer>
        <Layer level={3} style='padding:12px'>Layer 3 (--surface)</Layer>
        <Layer level={4} style='padding:12px'>Layer 4 (--surface-foot)</Layer>
      </div>
    )
  }
]
