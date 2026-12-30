import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface CodeBlock {
  filename: string
  language: string
  code: string
}

export function CodeSnippet({ code }: { code?: CodeBlock }) {
  if (!code) {
    return null
  }

  return (
    <div class={css.code}>
      <div class={css.codeBar}>
        <span class={css.codeFile}>
          <Icon
            name='code'
            size={13}
          />
          <span>{code.filename}</span>
        </span>
        <button
          type='button'
          class={css.codeCopy}
          data-copy-code=''
          onclick={browser.copyCodeSnippet}
        >
          <Icon
            name='copy'
            size={13}
          />
          <span data-copy-label=''>Copy</span>
        </button>
      </div>
      <pre class={css.codePre}>
        <code>{code.code}</code>
      </pre>
    </div>
  )
}
