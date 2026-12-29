import { getContext } from '#context'
import { Form, Icon } from '#ui'
import * as agendaCss from '../Agenda/style.css'
import {
  getEventById,
  getEventsMember,
  listEventsRsvps,
  listSavedEventIds,
  readEventsPrefs,
  submitEventQuestion,
  toggleEventRsvp,
  toggleSavedEvent,
  upvoteEventQuestion
} from '../api.ts'
import { EventsLayout } from '../layout.tsx'
import { FORMAT_META, TODAY_REF_ISO } from '../meta.ts'
import { parseEventsQuery } from '../href.ts'
import {
  formatCountdown,
  formatDuration,
  formatShortDate,
  formatTimeOnly,
  seatsRemaining
} from '../utils.ts'

export const route = '/events/:id'

export async function EventDetailPageView() {
  const ctx = getContext()
  const query = parseEventsQuery()
  const id = ctx.params.id ?? ''
  const [ev, rsvps, savedIds] = await Promise.all([
    getEventById(id),
    listEventsRsvps(),
    listSavedEventIds()
  ])
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const prefs = readEventsPrefs(ctx.request.headers.get('cookie') ?? '')

  if (!ev) {
    ctx.statusCode = 404
    return (
      <EventsLayout activeView='agenda' query={query} routeMode>
        <section class={agendaCss.stage}>
          <div class={agendaCss.agendaWrap}>
            <div class={agendaCss.empty}>
              <Icon name='calendar-blank' size={24} />
              <h3>Event not found</h3>
              <p>This gathering may have moved or been removed.</p>
              <a href='/events' class={agendaCss.ghostBtn}>
                Back to all events
              </a>
            </div>
          </div>
        </section>
      </EventsLayout>
    )
  }

  const host = await getEventsMember(ev.hostId)
  const startDt = new Date(ev.start)
  const countdown = formatCountdown(ev, nowMs)
  const left = seatsRemaining(ev)
  const rsvp = rsvps[ev.id]
  const isGoing = rsvp?.status === 'going'
  const isSaved = savedIds.includes(ev.id)

  return (
    <EventsLayout
      activeView='agenda'
      query={query}
      activeEvent={ev}
      routeMode
    >
      <section class={agendaCss.stage} aria-label={ev.title}>
        <div class={agendaCss.agendaWrap}>
          <div>
            <a href='/events' class={agendaCss.ghostBtn}>
              <Icon name='arrow-left' size={14} />
              <span>All events</span>
            </a>
          </div>

          <article class={agendaCss.hero}>
            <div class={agendaCss.heroMedia}>
              <img
                src={ev.image}
                alt={ev.title}
                loading='eager'
                referrerPolicy='no-referrer'
              />
            </div>
            <div class={agendaCss.heroCopy}>
              <div class={agendaCss.eyebrow}>
                <span class={agendaCss.fmtDot} data-format={ev.format} />
                <span>{FORMAT_META[ev.format].label}</span>
                <span aria-hidden='true'>·</span>
                <span>{ev.topic}</span>
                <span aria-hidden='true'>·</span>
                <span class={agendaCss.heroCountdown}>{countdown.label}</span>
              </div>
              <h1 class={agendaCss.heroTitle}>{ev.title}</h1>
              <p class={agendaCss.heroExcerpt}>{ev.desc}</p>
              <div class={agendaCss.heroMeta}>
                <span>
                  {formatShortDate(startDt, query.tz)} ·{' '}
                  {formatTimeOnly(startDt, query.tz, query.hourFmt)} (
                  {formatDuration(ev.durationMin)})
                </span>
                {ev.venue ? (
                  <>
                    <span aria-hidden='true'>·</span>
                    <span>
                      {ev.venue}, {ev.city}
                    </span>
                  </>
                ) : ev.platform ? (
                  <>
                    <span aria-hidden='true'>·</span>
                    <span>{ev.platform}</span>
                  </>
                ) : null}
                <span aria-hidden='true'>·</span>
                <span>{ev.price}</span>
              </div>
              <div class={agendaCss.heroActions}>
                <button
                  action={toggleEventRsvp}
                  data={{ eventId: ev.id }}
                  class={agendaCss.primaryBtn}
                  data-active={isGoing ? 'true' : 'false'}
                >
                  <Icon name='check' size={14} />
                  <span>{isGoing ? 'Going' : 'RSVP going'}</span>
                </button>
                <button
                  action={toggleSavedEvent}
                  data={{ eventId: ev.id }}
                  class={agendaCss.ghostBtn}
                  data-active={isSaved ? 'true' : 'false'}
                >
                  <Icon
                    name='bookmark-simple'
                    weight={isSaved ? 'fill' : 'regular'}
                    size={14}
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
                <span class={agendaCss.heroMeta}>
                  {ev.goingCount} going
                  {left !== null ? ` · ${left} left` : ''}
                  {host ? ` · Hosted by ${host.name}` : ''}
                </span>
              </div>
            </div>
          </article>

          {ev.runOfShow.length > 0 ? (
            <section class={agendaCss.dayGroup}>
              <h2 class={agendaCss.dayHeading}>Schedule</h2>
              <div class={agendaCss.dayList}>
                {ev.runOfShow.map((slot) => (
                  <div
                    key={`${slot.offsetMin}-${slot.label}`}
                    class={agendaCss.row}
                  >
                    <div class={agendaCss.rowTime}>
                      <time>+{slot.offsetMin}m</time>
                    </div>
                    <div class={agendaCss.rowMain}>
                      <div class={agendaCss.rowTitle}>{slot.label}</div>
                    </div>
                    <div class={agendaCss.rowSide} />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section class={agendaCss.dayGroup}>
            <h2 class={agendaCss.dayHeading}>Questions ({ev.qa.length})</h2>
            <div class={agendaCss.dayList}>
              {ev.qa.map((item) => (
                <div key={item.id} class={agendaCss.row}>
                  <div class={agendaCss.rowTime}>
                    <button
                      action={upvoteEventQuestion}
                      data={{ eventId: ev.id, questionId: item.id }}
                      class={agendaCss.ghostBtn}
                    >
                      <Icon name='arrow-up' size={12} />
                      <span>{item.votes}</span>
                    </button>
                  </div>
                  <div class={agendaCss.rowMain}>
                    <div class={agendaCss.rowTitle}>{item.text}</div>
                    <p class={agendaCss.rowMeta}>
                      {item.anon ? 'Anonymous attendee' : item.by}
                    </p>
                  </div>
                  <div class={agendaCss.rowSide} />
                </div>
              ))}
            </div>
            <Form action={submitEventQuestion} class={agendaCss.heroActions}>
              <input type='hidden' name='eventId' value={ev.id} />
              <input
                type='text'
                name='text'
                placeholder='Ask the host a question…'
                required
                maxLength={400}
              />
              <label>
                <input
                  type='checkbox'
                  name='anon'
                  value='true'
                  checked={prefs.anonQa}
                />{' '}
                Anonymous
              </label>
              <button type='submit' class={agendaCss.primaryBtn}>
                Ask
              </button>
            </Form>
          </section>
        </div>
      </section>
    </EventsLayout>
  )
}

export default EventDetailPageView
