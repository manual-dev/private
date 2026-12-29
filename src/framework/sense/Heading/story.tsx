import { Heading } from './index.tsx'

export const meta = {
  id: 'heading',
  title: 'Heading',
  group: 'Typography',
  status: 'stable',
  pattern: 'Heading',
  summary: 'Semantic h1-h6 decoupled from visual scale (xs-2xl, metric) with optional serif face.',
  tokens: ['--ink', '--ink-2', '--accent-ink', '--font-serif', '--text-2xl', '--text-metric'],
  a11y: ['Preserves proper heading outline independently of visual size'],
  keyboard: []
}

export const stories = [
  {
    id: 'scale',
    title: 'Visual Scale',
    render: () => (
      <div style='display:grid;gap:10px'>
        <Heading as='h1' size='2xl'>Open Canvas Heading 2XL</Heading>
        <Heading as='h2' size='xl'>Section Heading XL</Heading>
        <Heading as='h3' size='lg'>Subsection Heading LG</Heading>
        <Heading as='h4' size='md'>Card Title MD</Heading>
        <Heading as='h5' size='sm'>Compact Heading SM</Heading>
        <Heading as='h6' size='xs'>Micro Heading XS</Heading>
        <Heading as='h3' size='metric'>1,284</Heading>
      </div>
    )
  },
  {
    id: 'serif',
    title: 'Editorial Serif',
    render: () => (
      <Heading as='h2' size='xl' serif>
        Quiet typographic hierarchy across every surface
      </Heading>
    )
  }
]
