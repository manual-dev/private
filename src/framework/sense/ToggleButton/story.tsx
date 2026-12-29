import { ToggleButton } from './index.tsx'

export const meta = {
  id: 'toggle-button',
  title: 'ToggleButton',
  group: 'Actions',
  status: 'stable',
  pattern: 'Button (toggle)',
  summary: 'Stateful pressed/unpressed button using aria-pressed.',
  tokens: ['--line', '--accent-soft', '--accent-ring', '--accent-ink'],
  a11y: ['Exposes pressed state via aria-pressed="true" | "false"'],
  keyboard: [{ key: 'Enter / Space', action: 'Toggle pressed state' }]
}

export const stories = [
  {
    id: 'default',
    title: 'States',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content'>
        <ToggleButton pressed={false}>Pin thread</ToggleButton>
        <ToggleButton pressed={true}>Pinned</ToggleButton>
      </div>
    )
  }
]
