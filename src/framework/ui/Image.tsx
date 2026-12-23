import { uploadUrl, uploadWidths } from '../uploads.ts'

import type { JsxProps } from '../jsx.ts'

export interface ImageProps extends JsxProps {
  src?: string
  upload?: string
  width?: number
  height?: number
  alt: string
  sizes?: string
  loading?: 'lazy' | 'eager'
  decoding?: 'async' | 'sync' | 'auto'
}

const RESIZABLE_KEY_PATTERN = /\.(?:jpg|png|webp)$/

export function Image({
  src,
  upload,
  width,
  height,
  alt,
  sizes,
  loading = 'lazy',
  decoding = 'async',
  ...rest
}: ImageProps): unknown {
  if (upload && width && RESIZABLE_KEY_PATTERN.test(upload)) {
    const widths = uploadWidths(width)
    const srcset = widths
      .map((w) => `${uploadUrl(upload, w)} ${w}w`)
      .join(', ')
    const largest = widths[widths.length - 1]

    return (
      <img
        {...rest}
        src={uploadUrl(upload, largest)}
        srcset={srcset}
        sizes={sizes ?? '100vw'}
        width={width}
        height={height}
        alt={alt}
        loading={loading}
        decoding={decoding}
      />
    )
  }

  return (
    <img
      {...rest}
      src={upload ? uploadUrl(upload) : src}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding={decoding}
    />
  )
}
