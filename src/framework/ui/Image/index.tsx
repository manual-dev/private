import { readScreenSize } from '../../context.ts'
import { roundImageSize } from '../../imageproxy.ts'
import { RESIZABLE_KEY_PATTERN, uploadUrl } from '../../uploads.ts'

import type { JsxProps } from '../../jsx.ts'

export interface ImageProps extends JsxProps {
  src?: string
  upload?: string
  width?: number
  height?: number
  alt: string
  loading?: 'lazy' | 'eager'
  decoding?: 'async' | 'sync' | 'auto'
}

function resolveUploadSrc(
  upload: string,
  width?: number,
  height?: number
): string {
  if (!RESIZABLE_KEY_PATTERN.test(upload)) {
    return uploadUrl(upload)
  }

  const screen = readScreenSize()

  if (width !== undefined && width > 0) {
    const targetWidth = screen
      ? Math.min(roundImageSize(width), screen.width)
      : roundImageSize(width)

    return uploadUrl(upload, targetWidth)
  }

  if (height !== undefined && height > 0) {
    const targetHeight = screen
      ? Math.min(roundImageSize(height), screen.height)
      : roundImageSize(height)

    return uploadUrl(upload, 0, targetHeight)
  }

  return screen ? uploadUrl(upload, screen.width) : uploadUrl(upload)
}

export function Image({
  src,
  upload,
  width,
  height,
  alt,
  loading = 'lazy',
  decoding = 'async',
  ...rest
}: ImageProps): unknown {
  return (
    <img
      {...rest}
      src={upload ? resolveUploadSrc(upload, width, height) : src}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding={decoding}
    />
  )
}
