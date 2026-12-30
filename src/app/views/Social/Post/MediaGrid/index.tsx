import * as browser from './browser.ts'
import * as css from './style.css'

export interface MediaPhoto {
  src: string
  alt: string
  caption: string
  meta?: string
}

export function MediaGrid({
  postId,
  photos,
  authorName
}: {
  postId: string
  photos?: MediaPhoto[]
  authorName: string
}) {
  if (!photos || photos.length === 0) {
    return null
  }

  let layout: 'single' | 'duo' | 'mosaic' = 'single'
  if (photos.length >= 3) {
    layout = 'mosaic'
  } else if (photos.length === 2) {
    layout = 'duo'
  }

  return (
    <div
      class={css.media}
      data-layout={layout}
      data-post-media={postId}
    >
      {photos.map((photo, index) => (
        <div class={css.photoFrame}>
          <button
            type='button'
            class={css.photoBtn}
            data-lightbox-open=''
            data-post-id={postId}
            data-photo-index={String(index)}
            data-src={photo.src}
            data-caption={photo.caption}
            data-alt={photo.alt}
            data-meta={photo.meta ?? ''}
            data-author={authorName}
            aria-label={`View photo: ${photo.caption}`}
            onclick={browser.openLightbox}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading='lazy'
            />
          </button>
          {photo.alt ? (
            <button
              type='button'
              class={css.altBadge}
              data-alt-open=''
              data-alt-text={photo.alt}
              aria-label='Read image description'
              title='Image description'
              onclick={browser.openAltPopover}
            >
              ALT
            </button>
          ) : null}
          {photos.length === 1 && photo.meta ? (
            <span class={css.photoMeta}>{photo.meta}</span>
          ) : null}
        </div>
      ))}
    </div>
  )
}

export function MediaGridTile({
  postId,
  photo,
  authorName
}: {
  postId: string
  photo: MediaPhoto
  authorName: string
}) {
  return (
    <button
      type='button'
      class={css.gridTile}
      data-lightbox-open=''
      data-post-id={postId}
      data-photo-index='0'
      data-src={photo.src}
      data-caption={photo.caption}
      data-alt={photo.alt}
      data-meta={photo.meta ?? ''}
      data-author={authorName}
      aria-label={`${authorName}: ${photo.caption}`}
      onclick={browser.openLightbox}
    >
      <img
        src={photo.src}
        alt={photo.alt}
        loading='lazy'
      />
      <span class={css.gridOverlay}>
        <strong>{authorName}</strong>
        {photo.meta ? <span>{photo.meta}</span> : null}
      </span>
    </button>
  )
}
