import { ToggleButton } from './index.tsx'

export const meta = {
  id: 'toggle-button',
  title: 'ToggleButton',
  group: 'Actions',
  status: 'stable',
  pattern: 'Toggle Button',
  summary:
    'Stateful button expressing pressed/unpressed state via aria-pressed and boolean size props.',
  tokens: [
    '--accent-soft',
    '--accent-ink',
    '--accent-ring',
    '--row-tint',
    '--line'
  ],
  a11y: [
    'Uses aria-pressed to announce toggle state to screen readers'
  ],
  keyboard: [{ key: 'Enter / Space', action: 'Toggle pressed state' }]
}

export const stories = [
  {
    id: 'states',
    title: 'States & Sizes',
    render: () => (
      <div data-s='row-wrap'>
        <ToggleButton
          sm
          ariaLabel='Bold formatting'
        >
          Bold
        </ToggleButton>
        <ToggleButton
          sm
          pressed
          ariaLabel='Italic formatting'
        >
          Italic
        </ToggleButton>
        <ToggleButton
          md
          ariaLabel='Follow topic'
        >
          Follow
        </ToggleButton>
        <ToggleButton
          md
          pressed
          ariaLabel='Following topic'
        >
          Following
        </ToggleButton>
        <ToggleButton
          md
          disabled
          ariaLabel='Locked'
        >
          Locked
        </ToggleButton>
      </div>
    )
  }
]
