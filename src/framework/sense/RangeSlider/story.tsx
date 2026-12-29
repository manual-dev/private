import { RangeSlider } from './index.tsx'

export const meta = {
  id: 'range-slider',
  title: 'RangeSlider',
  group: 'Forms',
  status: 'stable',
  pattern: 'Slider',
  summary: 'Filled scrubber range slider with unit <output> readout and aria-valuetext.',
  tokens: ['--accent', '--line', '--knob-fg', '--font-mono', '--ink-2'],
  a11y: ['Syncs aria-valuetext and <output> element for bounded numeric values'],
  keyboard: [
    { key: 'ArrowLeft / ArrowRight', action: 'Adjust value by step' },
    { key: 'Home / End', action: 'Jump to minimum or maximum' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:340px'>
        <RangeSlider id='demo-range' min={0} max={100} value={65} unit='%' ariaLabel='Upload quality' />
      </div>
    )
  }
]
