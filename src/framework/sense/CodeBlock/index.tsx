import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface CodeBlockProps extends JsxProps {
  code: string
  language?: string
  filename?: string
  copyable?: boolean
  class?: string
}

export function CodeBlock({
  code,
  language,
  filename,
  copyable = true,
  class: className,
  ...rest
}: CodeBlockProps): unknown {
  const heading = filename ?? language

  return (
    <div
      {...rest}
      data-code-block=''
      class={cx(css.root, className)}
    >
      {heading || copyable ? (
        <div class={css.bar}>
          <span class={css.meta}>{heading ?? ''}</span>
          {copyable ? (
            <button
              type='button'
              class={css.copy}
              onclick={browser.handleCodeCopy}
              aria-label={
                heading ? `Copy ${heading} code` : 'Copy code'
              }
            >
              <Icon
                name='copy'
                size={13}
              />
              <span data-copy-label=''>Copy</span>
            </button>
          ) : null}
        </div>
      ) : null}
      <pre class={css.pre}>
        <code class={css.code}>{code}</code>
      </pre>
      {copyable ? (
        <span
          class={css.srOnly}
          role='status'
          aria-live='polite'
          data-copy-status=''
        />
      ) : null}
    </div>
  )
}
