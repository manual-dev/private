import { createSession, registerUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function registerAction({
  data
}: ActionContext): Promise<Response> {
  const email = typeof data.email === 'string' ? data.email : ''
  const name = typeof data.name === 'string' ? data.name : ''
  const handle = typeof data.handle === 'string' ? data.handle : ''
  const password = typeof data.password === 'string' ? data.password : ''

  const result = await registerUser({ email, name, handle, password })

  if ('error' in result) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: `/register?error=${encodeURIComponent(result.error)}`
      }
    })
  }

  await createSession(result.user.id)

  return new Response(null, {
    status: 303,
    headers: { Location: '/account' }
  })
}
