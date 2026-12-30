import { authenticateUser, createSession } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function safeNextPath(raw: unknown): string {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !value.includes('\\')
  ) {
    return value
  }
  return '/account'
}

export async function loginAction({
  data
}: ActionContext): Promise<Response> {
  const email = typeof data.email === 'string' ? data.email : ''
  const password =
    typeof data.password === 'string' ? data.password : ''
  const next = safeNextPath(data.next)

  const user = await authenticateUser(email, password)

  if (!user) {
    const params = new URLSearchParams({ error: 'invalid' })
    if (next !== '/account') {
      params.set('next', next)
    }
    return new Response(null, {
      status: 303,
      headers: { Location: `/login?${params.toString()}` }
    })
  }

  await createSession(user.id)

  return new Response(null, {
    status: 303,
    headers: { Location: next }
  })
}
