import { Image } from '../Image/index.tsx'
import { RESIZABLE_KEY_PATTERN } from '../../uploads.ts'

import type { JsxProps } from '../../jsx.ts'

const UPLOAD_PATH_PREFIX = '/uploads/'

export interface AvatarProps extends JsxProps {
  src?: string
  upload?: string
  alt: string
  size?: number
  loading?: 'lazy' | 'eager'
  decoding?: 'async' | 'sync' | 'auto'
}

function extractUploadKey(
  src?: string,
  upload?: string
): string | undefined {
  if (upload) {
    return upload
  }

  if (src?.startsWith(UPLOAD_PATH_PREFIX)) {
    const key = src
      .slice(UPLOAD_PATH_PREFIX.length)
      .split(/[?#]/, 1)[0]

    if (RESIZABLE_KEY_PATTERN.test(key)) {
      return key
    }
  }

  return undefined
}

export function Avatar({
  src,
  upload,
  alt,
  size = 34,
  loading = 'lazy',
  decoding = 'async',
  ...rest
}: AvatarProps): unknown {
  const uploadKey = extractUploadKey(src, upload)
  const requested = size * 2

  if (uploadKey) {
    return (
      <Image
        {...rest}
        upload={uploadKey}
        width={requested}
        height={requested}
        alt={alt}
        loading={loading}
        decoding={decoding}
      />
    )
  }

  return (
    <img
      {...rest}
      src={src}
      width={size}
      height={size}
      alt={alt}
      loading={loading}
      decoding={decoding}
    />
  )
}
