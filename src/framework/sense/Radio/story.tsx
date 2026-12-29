import { Radio } from './index.tsx'

export const meta = {
  id: 'radio',
  title: 'Radio',
  group: 'Forms',
  status: 'stable',
  pattern: 'Radio',
  summary: 'Tactile custom-styled native radio control.',
  tokens: ['--accent', '--knob-fg', '--line-strong', '--input-well'],
  a11y: ['Full native radio arrow-key group navigation'],
  keyboard: [{ key: 'ArrowUp / ArrowDown', action: 'Move selection within named group' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='display:grid;gap:10px'>
        <Radio name='demo-radio' value='open' label='Open registration' checked />
        <Radio name='demo-radio' value='invite' label='Invite only' />
      </div>
    )
  }
]
