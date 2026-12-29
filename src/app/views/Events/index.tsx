import { EventsLayout } from './layout.tsx'

export const route = '/events'

export function EventsView() {
  return <EventsLayout mode='agenda' />
}

export default EventsView
