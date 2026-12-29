import { WikiLayout } from './layout.tsx'

export const route = '/wiki'

export function WikiView() {
  return <WikiLayout mode='home' />
}

export default WikiView
