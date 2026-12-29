import { existsSync } from 'node:fs'
import path from 'node:path'

const commentReason = {
  create({ sourceCode, report }) {
    return {
      Program() {
        for (const comment of sourceCode.getAllComments()) {
          if (comment.type === 'Shebang') {
            continue
          }

          let text = comment.value.trim()

          while (comment.type === 'Block' && text.startsWith('*')) {
            text = text.slice(1).trimStart()
          }

          if (
            text.startsWith('oxlint-disable-next-line ') ||
            text.startsWith('eslint-disable-next-line ')
          ) {
            text = text.split(' -- ', 2)[1]?.trim() ?? ''
          }

          if (!text.startsWith('WHY: ')) {
            report({
              loc: comment.loc,
              message:
                'Good comments explain why. Let the code show how. Fix the cause or clarify the code first. If a comment is still needed, start it with "WHY:" and give the reason.'
            })
          }
        }
      }
    }
  }
}

const helperDeclarations = [
  'FunctionDeclaration[id]',
  'VariableDeclarator[init.type=ArrowFunctionExpression]',
  'VariableDeclarator[init.type=FunctionExpression]'
].join(', ')

const noLocalHelpers = {
  create({ sourceCode, report }) {
    return {
      [helperDeclarations](node) {
        const [binding] = sourceCode.getDeclaredVariables(node)

        if (binding?.scope.variableScope.type !== 'function') {
          return
        }

        const returned = binding.references.some(({ identifier }) => {
          const { parent } = identifier

          return (
            parent.type === 'ReturnStatement' ||
            (parent.type === 'Property' &&
              parent.parent.type === 'ObjectExpression' &&
              parent.parent.parent.type === 'ReturnStatement')
          )
        })

        if (!returned) {
          report({
            node,
            message:
              'Move this helper to module scope and pass its inputs explicitly.'
          })
        }
      }
    }
  }
}

const staticRegExp = {
  create({ report }) {
    return {
      'Literal[regex]'(node) {
        const binding = node.parent
        const declaration = binding?.parent

        if (
          binding?.type === 'VariableDeclarator' &&
          declaration?.type === 'VariableDeclaration' &&
          declaration.kind === 'const' &&
          (declaration.parent.type === 'Program' ||
            declaration.parent.type === 'ExportNamedDeclaration')
        ) {
          return
        }

        report({
          node,
          message:
            'Use a string method or a module-level const for this pattern.'
        })
      },
      ':matches(NewExpression, CallExpression)[callee.name=RegExp]'(
        node
      ) {
        report({
          node,
          message:
            'Use a string method or a module-level regular expression literal.'
        })
      }
    }
  }
}

const inlineInterpolation = {
  meta: { type: 'layout', fixable: 'whitespace' },
  create({ sourceCode, report }) {
    return {
      TemplateLiteral({ expressions, quasis }) {
        for (const [index, node] of expressions.entries()) {
          const start = quasis[index].range[1]
          const end = quasis[index + 1].range[0]
          const inner = sourceCode.text.slice(start, end)
          const value = sourceCode.getText(node)

          if (
            inner === value ||
            inner.trim() !== value ||
            value.includes('\n')
          ) {
            continue
          }

          report({
            node,
            message: 'Keep the interpolation on one line.',
            fix: (fixer) =>
              fixer.replaceTextRange([start, end], value)
          })
        }
      }
    }
  }
}

function normalizedFilename(context) {
  return (context.filename ?? '').replaceAll('\\', '/')
}

function jsxAttrName(attr) {
  return attr?.type === 'JSXAttribute' ? attr.name?.name : undefined
}

function hasJsxAttr(opening, name) {
  return (opening.attributes ?? []).some(
    (attr) =>
      attr.type === 'JSXSpreadAttribute' || jsxAttrName(attr) === name
  )
}

function getJsxStringAttr(opening, name) {
  const attr = (opening.attributes ?? []).find(
    (item) => jsxAttrName(item) === name
  )

  return attr?.value?.type === 'Literal' ? attr.value.value : undefined
}

const senseDeepPathPattern = /framework\/sense\/|\/sense\//

const noDeepSenseImport = {
  create(context) {
    const filename = normalizedFilename(context)

    if (
      filename.includes('/src/framework/sense/') ||
      filename.includes('/src/framework/plugins/') ||
      filename.includes('/src/framework/handlers/') ||
      filename.includes('/scripts/')
    ) {
      return {}
    }

    return {
      ImportDeclaration(node) {
        const value = node.source?.value ?? ''

        if (value.startsWith('.') && senseDeepPathPattern.test(value)) {
          context.report({
            node: node.source,
            message:
              'Import Sense primitives and themes from "#sense" instead of a deep relative path.'
          })
        }
      }
    }
  }
}

const noBenchImportInApp = {
  create(context) {
    const filename = normalizedFilename(context)

    if (
      filename.includes('/src/framework/sense/bench/') ||
      filename.endsWith('.unit.test.tsx') ||
      filename.endsWith('.unit.test.ts') ||
      filename.endsWith('.test.tsx') ||
      filename.endsWith('.test.ts')
    ) {
      return {}
    }

    return {
      ImportDeclaration(node) {
        const value = node.source?.value ?? ''

        if (
          value.includes('/bench/') ||
          value.endsWith('/bench') ||
          value.endsWith('/story.tsx') ||
          value.endsWith('/story')
        ) {
          context.report({
            node: node.source,
            message:
              'Bench and story files are dev-only and must not be imported from runtime or app code.'
          })
        }
      },
      ExportNamedDeclaration(node) {
        const value = node.source?.value ?? ''

        if (
          value.includes('/bench/') ||
          value.endsWith('/story.tsx') ||
          value.endsWith('/story')
        ) {
          context.report({
            node: node.source,
            message:
              'Bench and story files must not be re-exported from runtime modules.'
          })
        }
      }
    }
  }
}

const noCrossComponentImport = {
  create(context) {
    const filename = normalizedFilename(context)
    const senseMarker = '/src/framework/sense/'
    const idx = filename.indexOf(senseMarker)

    if (idx === -1) {
      return {}
    }

    const rel = filename.slice(idx + senseMarker.length)
    const parts = rel.split('/')

    if (
      parts.length < 2 ||
      parts[0] === 'bench' ||
      parts[0] === 'themes' ||
      parts[0] === '_internal'
    ) {
      return {}
    }

    const owner = parts[0]

    return {
      ImportDeclaration(node) {
        const value = node.source?.value ?? ''

        if (!value.startsWith('.') || !value.endsWith('.css')) {
          return
        }

        const resolved = path
          .resolve(path.dirname(filename), value)
          .replaceAll('\\', '/')
        const targetIdx = resolved.indexOf(senseMarker)

        if (targetIdx === -1) {
          return
        }

        const targetOwner = resolved
          .slice(targetIdx + senseMarker.length)
          .split('/')[0]

        if (targetOwner && targetOwner !== owner) {
          context.report({
            node: node.source,
            message: `Sense component "${owner}" must not import "${targetOwner}" stylesheets. Keep components strictly isolated.`
          })
        }
      }
    }
  }
}

const requireIconButtonLabel = {
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (
          node.name?.type === 'JSXIdentifier' &&
          node.name.name === 'IconButton' &&
          !hasJsxAttr(node, 'ariaLabel')
        ) {
          context.report({
            node,
            message: 'IconButton requires an ariaLabel prop.'
          })
        }
      }
    }
  }
}

const requireButtonType = {
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (
          node.name?.type === 'JSXIdentifier' &&
          node.name.name === 'button' &&
          !hasJsxAttr(node, 'type') &&
          !hasJsxAttr(node, 'action')
        ) {
          context.report({
            node,
            message:
              'Raw <button> elements must specify an explicit type attribute (or action prop).'
          })
        }
      }
    }
  }
}

const noRawDialogScrim = {
  create(context) {
    const filename = normalizedFilename(context)

    if (!filename.includes('/src/app/views/')) {
      return {}
    }

    return {
      JSXOpeningElement(node) {
        if (
          node.name?.type === 'JSXIdentifier' &&
          (node.name.name === 'div' || node.name.name === 'section') &&
          getJsxStringAttr(node, 'role') === 'dialog'
        ) {
          context.report({
            node,
            message:
              'Use #sense Dialog, AlertDialog, CommandPalette, or Lightbox instead of a raw role="dialog" div.'
          })
        }
      }
    }
  }
}

const noClickableNonInteractive = {
  create(context) {
    const filename = normalizedFilename(context)

    if (!filename.includes('/src/framework/sense/')) {
      return {}
    }

    return {
      JSXOpeningElement(node) {
        const tag = node.name?.name

        if (
          (tag === 'div' || tag === 'span' || tag === 'li') &&
          hasJsxAttr(node, 'onclick') &&
          !hasJsxAttr(node, 'role') &&
          !hasJsxAttr(node, 'tabIndex') &&
          !hasJsxAttr(node, 'tabindex')
        ) {
          context.report({
            node,
            message:
              'Avoid onclick on non-interactive elements. Use <button>, <a>, or proper APG semantics.'
          })
        }
      }
    }
  }
}

const requireStory = {
  create(context) {
    const filename = normalizedFilename(context)
    const senseMarker = '/src/framework/sense/'
    const idx = filename.indexOf(senseMarker)

    if (idx === -1) {
      return {}
    }

    const rel = filename.slice(idx + senseMarker.length)
    const parts = rel.split('/')

    if (
      parts.length !== 2 ||
      parts[1] !== 'index.tsx' ||
      parts[0] === 'bench' ||
      parts[0] === 'themes' ||
      parts[0] === '_internal'
    ) {
      return {}
    }

    const storyPath = path.join(path.dirname(filename), 'story.tsx')

    return {
      Program(node) {
        if (!existsSync(storyPath)) {
          context.report({
            node,
            message: `Sense component "${parts[0]}" is missing its sibling story.tsx file.`
          })
        }
      }
    }
  }
}

export default {
  meta: { name: 'project' },
  rules: {
    'comment-reason': commentReason,
    'no-local-helpers': noLocalHelpers,
    'inline-interpolation': inlineInterpolation,
    'static-regexp': staticRegExp,
    'no-deep-sense-import': noDeepSenseImport,
    'no-bench-import-in-app': noBenchImportInApp,
    'no-cross-component-import': noCrossComponentImport,
    'require-icon-button-label': requireIconButtonLabel,
    'require-button-type': requireButtonType,
    'no-raw-dialog-scrim': noRawDialogScrim,
    'no-clickable-non-interactive': noClickableNonInteractive,
    'require-story': requireStory
  }
}
