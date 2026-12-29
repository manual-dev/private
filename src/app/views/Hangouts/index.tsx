import { HangoutsLayout } from './layout.tsx'

export const route = '/hangouts'

export function HangoutsView() {
  return <HangoutsLayout isRouteRoom={false} />
}

export default HangoutsView
