import { RangeSlider } from './index.tsx'

export const meta = {
  id: 'range-slider',
  title: 'RangeSlider',
  group: 'Forms',
  status: 'stable',
  pattern: 'Slider',
  summary:
    'Native range input with synchronized <output> readout and zero inline styles.',
  tokens: ['--accent', '--input-well', '--line-strong', '--ink'],
  a11y: [
    'Sets aria-valuetext with unit and pairs native <input type="range"> with <output>'
  ],
  keyboard: [{ key: 'Arrow keys', action: 'Adjust slider value' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Volume & Opacity',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <RangeSlider
            id='rs-vol'
            value={65}
            min={0}
            max={100}
            unit='%'
            ariaLabel='Volume'
          />
          <RangeSlider
            id='rs-dis'
            value={30}
            min={0}
            max={100}
            unit='%'
            ariaLabel='Locked gain'
            disabled
          />
        </div>
      </div>
    )
  }
]
