import { Text } from '../Text/index.tsx'
import { Layer } from './index.tsx'

export const meta = {
  id: 'layer',
  title: 'Layer',
  group: 'Surfaces',
  status: 'stable',
  pattern: 'Surface Stack',
  summary:
    'Five nested elevation planes using bare boolean l0 through l4 props.',
  tokens: [
    '--bg-app',
    '--panel-bg',
    '--surface',
    '--surface-2',
    '--line-hair'
  ],
  a11y: ['Contrast tokens remain WCAG AA across all five planes'],
  keyboard: []
}

export const stories = [
  {
    id: 'nested',
    title: 'Nested Depth Stack (L0 → L4)',
    render: () => (
      <div data-s='wide'>
        <Layer
          l0
          data-s='layer-pad'
        >
          <Text
            xs
            semibold
            muted
          >
            L0 · App Canvas
          </Text>
          <Layer
            l1
            data-s='layer-pad'
          >
            <Text
              xs
              semibold
              muted
            >
              L1 · Window Panel
            </Text>
            <Layer
              l2
              data-s='layer-pad'
            >
              <Text
                xs
                semibold
                muted
              >
                L2 · Primary Surface
              </Text>
              <Layer
                l3
                data-s='layer-pad'
              >
                <Text
                  xs
                  semibold
                  muted
                >
                  L3 · Elevated Control
                </Text>
                <Layer
                  l4
                  data-s='layer-pad'
                >
                  <Text
                    xs
                    semibold
                  >
                    L4 · Floating Overlay
                  </Text>
                </Layer>
              </Layer>
            </Layer>
          </Layer>
        </Layer>
      </div>
    )
  }
]
