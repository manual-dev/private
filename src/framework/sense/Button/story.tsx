import { Button } from './index.tsx'
import { Icon } from '../../ui/index.ts'

export const meta = {
  id: 'button',
  title: 'Button',
  group: 'Actions',
  pattern: 'Boolean Modifier Button',
  status: 'stable',
  summary:
    'Action button or styled link using bare boolean props for variant, size, and state.',
  tokens: [
    '--btn-bg',
    '--btn-fg',
    '--accent',
    '--del',
    '--r-ctrl',
    '--ctrl-sm',
    '--ctrl-md',
    '--ctrl-lg'
  ],
  a11y: [
    'Renders native <button> or <a> when href is provided.',
    'Loading state sets aria-busy="true" and disables double submits.'
  ]
}

export const stories = [
  {
    id: 'variants',
    title: 'Variants',
    render: () => (
      <div data-s='row-wrap'>
        <Button primary>Primary</Button>
        <Button accent>Accent</Button>
        <Button ghost>Ghost</Button>
        <Button subtle>Subtle</Button>
        <Button danger>Danger</Button>
      </div>
    )
  },
  {
    id: 'sizes',
    title: 'Sizes',
    render: () => (
      <div data-s='row'>
        <Button
          primary
          sm
        >
          Small
        </Button>
        <Button primary>Medium</Button>
        <Button
          primary
          lg
        >
          Large
        </Button>
      </div>
    )
  },
  {
    id: 'states',
    title: 'Icons, States & Full Width',
    render: () => (
      <div data-s='stack'>
        <div data-s='row-wrap'>
          <Button
            primary
            leading={
              <Icon
                name='plus'
                size={14}
              />
            }
          >
            New item
          </Button>
          <Button
            ghost
            trailing={
              <Icon
                name='arrow-right'
                size={14}
              />
            }
          >
            Continue
          </Button>
          <Button
            primary
            loading
          >
            Saving…
          </Button>
          <Button
            ghost
            disabled
          >
            Disabled
          </Button>
          <Button
            accent
            href='#demo'
          >
            Link button
          </Button>
        </div>
        <div data-s='narrow'>
          <Button
            primary
            fullWidth
          >
            Full width action
          </Button>
        </div>
      </div>
    )
  }
]
