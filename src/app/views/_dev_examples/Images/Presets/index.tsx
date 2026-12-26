import * as browser from '../browser.ts'
import * as css from '../style.css'

const PRESETS = [
  { label: 'Phone (400×900)', value: '400x900' },
  { label: 'Tablet (800×1100)', value: '800x1100' },
  { label: 'Laptop (1400×900)', value: '1400x900' },
  { label: 'Desktop (2000×1200)', value: '2000x1200' }
] as const

export interface ImageUploadRow {
  id: number
  key: string
  filename: string
  size: number
  width: number
  height: number
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return `${(bytes / 1024).toFixed(1)} KB`
}

interface PresetsProps {
  activeValue: string
  item: ImageUploadRow | undefined
}

export function Presets({ activeValue, item }: PresetsProps) {
  return (
    <section class={css.panel}>
      <div class={css.statusRow}>
        <span>
          Server sees <code>_dforum_screen</code>:{' '}
          <strong>{activeValue || 'none (first load)'}</strong>
        </span>
        {item && (
          <span class={css.statusNote}>
            Original: {item.filename} ({item.width}×{item.height} px ·{' '}
            {formatBytes(item.size)})
          </span>
        )}
      </div>

      <div class={css.presets}>
        {PRESETS.map((preset) => (
          <button
            type='button'
            class={
              activeValue === preset.value
                ? `${css.preset} ${css.presetActive}`
                : css.preset
            }
            data-screen={preset.value}
            onclick={browser.setScreenPreset}
          >
            {preset.label}
          </button>
        ))}
        <button
          type='button'
          class={css.preset}
          data-screen='real'
          onclick={browser.setScreenPreset}
        >
          Use real device
        </button>
        <button
          type='button'
          class={css.preset}
          data-screen=''
          onclick={browser.setScreenPreset}
        >
          Clear cookie
        </button>
      </div>
    </section>
  )
}
