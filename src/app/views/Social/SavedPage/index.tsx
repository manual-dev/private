import { SocialLayout } from '../layout.tsx'

export const route = '/social/saved'

export async function SocialSavedView() {
  return <SocialLayout mode='saved' />
}

export default SocialSavedView
