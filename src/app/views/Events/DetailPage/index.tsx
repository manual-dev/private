import { getContext } from '#context'
import { EventsLayout } from '../layout.tsx'

export const route = '/events/:id'

export function EventDetailPageView() {
  const { params } = getContext()
  return (
    <EventsLayout
      mode='detail'
      eventId={params.id ?? ''}
    />
  )
}

export default EventDetailPageView
