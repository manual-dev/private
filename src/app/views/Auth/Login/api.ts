import { authenticateUser, createSession } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function loginAction({ data }: ActionContext): Promise<Response> {
  const email = typeof data.email === 'string' ? data.email : ''
  const password = typeof data.password === 'string' ? data.password : ''

  const user = await authenticateUser(email, password)

  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login?error=invalid' }
    })
  }

  await createSession(user.id)

  return new Response(null, {
    status: 303,
    headers: { Location: '/account' }
  })
}
