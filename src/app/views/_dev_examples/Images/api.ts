import { publish } from '#context'
import { sql } from '#database'
import { upload } from '#uploads'

import path from 'node:path'

const SAMPLE_PATH = path.resolve(
  import.meta.dir,
  '../../../../assets/images/demo_coastal_sunset_1798255573306.jpg'
)
const SAMPLE_NAME = 'coastal-sunset.jpg'

export async function seedSample(): Promise<void> {
  const bytes = await Bun.file(SAMPLE_PATH).bytes()
  const file = new File([bytes], SAMPLE_NAME, { type: 'image/jpeg' })
  const saved = await upload(file)

  if (!saved) {
    return
  }

  const [, err] = await sql`
    INSERT INTO uploads (key, filename, mime_type, size, width, height)
    VALUES (
      ${saved.key},
      ${SAMPLE_NAME},
      ${saved.mimeType},
      ${saved.size},
      ${saved.width ?? null},
      ${saved.height ?? null}
    )
    ON CONFLICT(key) DO NOTHING
  `

  if (err) {
    return
  }

  publish('uploads')
}
