import { Skeleton } from './index.tsx'

export const meta = {
  id: 'skeleton',
  title: 'Skeleton',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Loading Placeholder',
  summary:
    'Theme-matched shimmering loading placeholder using boolean shape and size props with zero inline styles.',
  tokens: ['--surface-2', '--line-faint', '--ease-snappy'],
  a11y: [
    'Hidden from screen readers; pair with aria-busy="true" on the loading region'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'shapes',
    title: 'Shapes & Card Skeleton',
    render: () => (
      <div data-s='narrow'>
        <div data-s='panel-box'>
          <div data-s='stack'>
            <div data-s='pop-head'>
              <Skeleton
                circle
                md
              />
              <div data-s='stack-sm'>
                <Skeleton
                  line
                  sm
                />
                <Skeleton
                  line
                  short
                  sm
                />
              </div>
            </div>
            <Skeleton
              block
              md
            />
            <div data-s='stack-sm'>
              <Skeleton line />
              <Skeleton
                line
                short
              />
            </div>
          </div>
        </div>
      </div>
    )
  }
]
