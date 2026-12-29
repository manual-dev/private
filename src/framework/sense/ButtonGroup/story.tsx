import { ButtonGroup } from './index.tsx'

export const meta = {
  id: 'button-group',
  title: 'ButtonGroup',
  group: 'Actions',
  status: 'stable',
  pattern: 'Group',
  summary: 'Spaced or attached group of related action controls.',
  tokens: ['--space-2', '--line'],
  a11y: ['Uses role="group" with optional ariaLabel'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <ButtonGroup ariaLabel='Formatting'>
        <button type='button'>Bold</button>
        <button type='button'>Italic</button>
        <button type='button'>Code</button>
      </ButtonGroup>
    )
  }
]
