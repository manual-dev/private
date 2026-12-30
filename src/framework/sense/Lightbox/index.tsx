import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface LightboxItem {
  src: string
  alt: string
  caption?: string
}

export interface LightboxProps extends JsxProps {
  id: string
  label?: string
  openEvent?: string
  items?: readonly LightboxItem[]
  class?: string
}

export function Lightbox({
  id,
  label = 'Media viewer',
  openEvent,
  items = [],
  class: className,
  ...rest
}: LightboxProps): unknown {
  const showNav = items.length > 1 || Boolean(openEvent)

  return (
    <dialog
      {...rest}
      id={id}
      closedby='any'
      aria-label={label}
      data-open-event={openEvent}
      onload={browser.setupLightbox}
      onclick={browser.dismissLightboxBackdrop}
      onkeydown={browser.handleLightboxKeydown}
      class={cx(css.root, className)}
    >
      <div class={css.frame}>
        <header class={css.bar}>
          <span
            data-lightbox-counter=''
            class={css.counter}
          >
            {items.length > 0 ? `1 / ${items.length}` : ''}
          </span>
          <button
            type='button'
            class={css.ctrl}
            aria-label='Close media viewer'
            onclick={browser.closeLightbox}
          >
            <Icon
              name='x'
              size={18}
            />
          </button>
        </header>
        <div class={css.stage}>
          {showNav ? (
            <button
              type='button'
              class={css.nav}
              data-step='-1'
              aria-label='Previous image'
              onclick={browser.stepLightbox}
            >
              <Icon
                name='caret-left'
                size={20}
              />
            </button>
          ) : null}
          <div
            data-lightbox-slides=''
            class={css.slides}
          >
            {items.map((item, idx) => (
              <figure
                key={`${item.src}-${idx}`}
                hidden={idx !== 0}
                data-lightbox-slide=''
                class={css.slide}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  class={css.img}
                />
                {item.caption ? (
                  <figcaption class={css.caption}>
                    {item.caption}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
          {showNav ? (
            <button
              type='button'
              class={css.nav}
              data-step='1'
              aria-label='Next image'
              onclick={browser.stepLightbox}
            >
              <Icon
                name='caret-right'
                size={20}
              />
            </button>
          ) : null}
        </div>
      </div>
    </dialog>
  )
}
