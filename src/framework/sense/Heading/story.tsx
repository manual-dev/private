import { Heading } from './index.tsx'

export const meta = {
  id: 'heading',
  title: 'Heading',
  group: 'Typography',
  status: 'stable',
  pattern: 'Heading',
  summary:
    'Semantic h1-h6 decoupled from visual scale using bare boolean size props and optional editorial serif face.',
  tokens: [
    '--ink',
    '--ink-2',
    '--accent-ink',
    '--font-serif',
    '--text-2xl',
    '--text-metric'
  ],
  a11y: [
    'Preserves proper heading outline independently of visual size'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'scale',
    title: 'Visual Scale',
    render: () => (
      <div data-s='stack'>
        <Heading
          as='h1'
          xxl
        >
          Open Canvas Heading 2XL
        </Heading>
        <Heading
          as='h2'
          xl
        >
          Section Heading XL
        </Heading>
        <Heading
          as='h3'
          lg
        >
          Subsection Heading LG
        </Heading>
        <Heading
          as='h4'
          md
        >
          Card Title MD
        </Heading>
        <Heading
          as='h5'
          sm
        >
          Compact Heading SM
        </Heading>
        <Heading
          as='h6'
          xs
          muted
        >
          Micro Heading XS
        </Heading>
        <Heading
          as='h3'
          metric
        >
          1,284
        </Heading>
      </div>
    )
  },
  {
    id: 'serif',
    title: 'Editorial Serif & Accent',
    render: () => (
      <div data-s='stack'>
        <Heading
          as='h2'
          xl
          serif
          balance
        >
          Quiet typographic hierarchy across every surface
        </Heading>
        <Heading
          as='h3'
          lg
          accent
        >
          Accent section title
        </Heading>
      </div>
    )
  }
]
