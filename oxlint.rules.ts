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

export default {
  meta: { name: 'project' },
  rules: {
    'comment-reason': commentReason,
    'no-local-helpers': noLocalHelpers,
    'inline-interpolation': inlineInterpolation,
    'static-regexp': staticRegExp
  }
}
