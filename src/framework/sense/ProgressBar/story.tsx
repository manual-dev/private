import { ProgressBar } from './index.tsx'

export const meta = {
  id: 'progress-bar',
  title: 'ProgressBar',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Progress',
  summary:
    'Linear progress indicator built on native <progress> using bare boolean tone props.',
  tokens: ['--accent', '--done', '--warn', '--del', '--input-well'],
  a11y: ['Uses native <progress> element with accessible label'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Progress Tones',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <ProgressBar
            value={62}
            max={100}
            label='Uploading archive'
            showValue
            accent
          />
          <ProgressBar
            value={100}
            max={100}
            label='Contrast audit'
            showValue
            done
          />
          <ProgressBar
            value={78}
            max={100}
            label='Quota usage'
            showValue
            warn
          />
          <ProgressBar
            value={24}
            max={100}
            label='Sync paused'
            showValue
            del
          />
        </div>
      </div>
    )
  }
]
