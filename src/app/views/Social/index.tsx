import { SocialLayout } from './layout.tsx'

export const route = '/social'

export async function SocialView() {
  return <SocialLayout mode='feed' />
}

export default SocialView
