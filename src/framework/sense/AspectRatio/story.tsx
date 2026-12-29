import { AspectRatio } from './index.tsx'

export const meta = {
  id: 'aspect-ratio',
  title: 'AspectRatio',
  group: 'Layout',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Intrinsic media ratio frame preventing layout shift.',
  tokens: ['--input-well', '--r-art', '--r-media', '--r-card'],
  a11y: ['Reserves layout geometry before images decode'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: '16 / 9 Frame',
    render: () => (
      <AspectRatio ratio='16/9' style='max-width:320px'>
        <div style='display:grid;place-items:center;height:100%;color:var(--ink-2)'>16:9</div>
      </AspectRatio>
    )
  }
]
