import { Icon } from '#ui'

import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { OpBodyRefs } from './api.ts'

const INLINE_FORMAT_RE =
  /(\*\*[^*]+\*\*|`[^`]+`|#[0-9]{4}|@[a-zA-Z0-9_]+)/g

function renderInlineText(
  text: string,
  refs: OpBodyRefs,
  baseHref: string
): unknown[] {
  return text.split(INLINE_FORMAT_RE).map((part) => {
    if (
      part.startsWith('**') &&
      part.endsWith('**') &&
      part.length > 4
    ) {
      return <strong>{part.slice(2, -2)}</strong>
    }
    if (
      part.startsWith('`') &&
      part.endsWith('`') &&
      part.length > 2
    ) {
      return <code>{part.slice(1, -1)}</code>
    }
    if (part.startsWith('#') && part.length === 5) {
      const targetId = refs.threadIdByNum.get(part)
      if (targetId) {
        return (
          <a
            href={`/forum/${encodeURIComponent(targetId)}`}
            class={css.inlineRef}
            data-open-thread={targetId}
          >
            {part}
          </a>
        )
      }
      return <span class={css.inlineRef}>{part}</span>
    }
    if (part.startsWith('@') && part.length > 1) {
      const memberId = refs.memberIdByHandle.get(part.toLowerCase())
      if (memberId) {
        const sep = baseHref.includes('?') ? '&' : '?'
        return (
          <a
            href={`${baseHref}${sep}member=${encodeURIComponent(memberId)}`}
            class={css.inlineRef}
            data-variant='mention'
            data-open-member={memberId}
          >
            {part}
          </a>
        )
      }
      return <span class={css.inlineRef}>{part}</span>
    }
    return part
  })
}

export async function OpBody({
  paragraphs,
  figure,
  code,
  memberBaseHref
}: {
  paragraphs: string[]
  figure?: { src: string; alt: string; caption: string }
  code?: { filename: string; language: string; code: string }
  memberBaseHref: string
}) {
  const refs = await api.loadOpBodyRefs()

  return (
    <div
      class={css.prose}
      id='fr-op-prose'
    >
      {paragraphs.map((paragraph) => (
        <p>{renderInlineText(paragraph, refs, memberBaseHref)}</p>
      ))}

      {figure ? (
        <figure class={css.figure}>
          <div class={css.figureFrame}>
            <img
              src={figure.src}
              alt={figure.alt}
            />
            <button
              type='button'
              class={css.altBadge}
              data-action='open-alt'
              data-alt={figure.alt}
              aria-label='Read image description'
              onclick={browser.openAltPopover}
            >
              ALT
            </button>
          </div>
          <figcaption>{figure.caption}</figcaption>
        </figure>
      ) : null}

      {code ? (
        <div
          class={css.codeWrap}
          data-code-wrap='true'
        >
          <div class={css.codeTop}>
            <span class={css.codeFile}>
              <Icon
                name='code'
                size={12}
              />
              {code.filename}
            </span>
            <button
              type='button'
              class={css.copyCode}
              data-action='copy-code'
              onclick={browser.copyCode}
            >
              <Icon
                name='copy'
                size={12}
              />
              Copy
            </button>
          </div>
          <pre>
            <code data-lang={code.language}>{code.code}</code>
          </pre>
        </div>
      ) : null}
    </div>
  )
}
