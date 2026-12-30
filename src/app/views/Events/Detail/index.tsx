import { getContext } from '#context'
import { Form, Icon } from '#ui'
import * as api from './api.ts'
import * as css from './style.css'

const FORMAT_LABELS = {
  virtual: 'Virtual',
  physical: 'In-person',
  hybrid: 'Hybrid'
} as const

function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

function formatDuration(min: number): string {
  if (min < 60) {
    return `${min}m`
  }
  const h = Math.floor(min / 60)
  const rem = min % 60
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`
}

function formatCountdown(
  startIso: string,
  durationMin: number,
  nowMs: number
): string {
  const startMs = new Date(startIso).getTime()
  const endMs = startMs + durationMin * 60000
  if (nowMs >= startMs && nowMs < endMs) {
    return `Live · ${formatDuration(Math.max(1, Math.round((endMs - nowMs) / 60000)))} left`
  }
  if (nowMs >= endMs) {
    return 'Ended'
  }
  const diffMin = Math.max(1, Math.round((startMs - nowMs) / 60000))
  if (diffMin < 60) {
    return `In ${diffMin}m`
  }
  const diffH = Math.floor(diffMin / 60)
  const remM = diffMin % 60
  if (diffH < 24) {
    return remM > 0 ? `In ${diffH}h ${remM}m` : `In ${diffH}h`
  }
  const days = Math.floor(diffH / 24)
  const remH = diffH % 24
  return days <= 3 && remH > 0
    ? `In ${days}d ${remH}h`
    : `In ${days}d`
}

function formatShortDate(date: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: tz
  }).format(date)
}

function formatTimeOnly(
  date: Date,
  tz: string,
  hourFmt: '12' | '24'
): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: hourFmt === '12' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hour12: hourFmt === '12'
    }).format(date)
  } catch {
    return `${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}`
  }
}

export async function EventDetail({
  eventId,
  nowMs,
  tz = 'UTC',
  hourFmt = '24'
}: {
  eventId: string
  nowMs: number
  tz?: string
  hourFmt?: '12' | '24'
}) {
  const ctx = getContext()
  const [ev, rsvpStatus, isSaved] = await Promise.all([
    api.getEventById(eventId),
    api.getEventRsvpStatus(eventId),
    api.isEventSaved(eventId)
  ])
  const anonQa = api.readAnonQaPref(
    ctx.request.headers.get('cookie') ?? ''
  )

  if (!ev) {
    return (
      <section class={css.stage}>
        <div class={css.agendaWrap}>
          <div class={css.emptyNotice}>
            <Icon
              name='calendar-blank'
              size={24}
            />
            <h3>Event not found</h3>
            <p>This gathering may have moved or been removed.</p>
            <a
              href='/events'
              class={css.actionGhost}
            >
              Back to all events
            </a>
          </div>
        </div>
      </section>
    )
  }

  const host = await api.getEventHost(ev.hostId)
  const startDt = new Date(ev.start)
  const countdownLabel = formatCountdown(
    ev.start,
    ev.durationMin,
    nowMs
  )
  const left =
    ev.capacity > 0 ? Math.max(0, ev.capacity - ev.goingCount) : null
  const isGoing = rsvpStatus === 'going'

  return (
    <section
      class={css.stage}
      aria-label={ev.title}
    >
      <div class={css.agendaWrap}>
        <div>
          <a
            href='/events'
            class={css.actionGhost}
          >
            <Icon
              name='arrow-left'
              size={14}
            />
            <span>All events</span>
          </a>
        </div>

        <article class={css.hero}>
          <div class={css.heroMedia}>
            <img
              src={ev.image}
              alt={ev.title}
              loading='eager'
              referrerPolicy='no-referrer'
            />
          </div>
          <div class={css.heroCopy}>
            <div class={css.eyebrow}>
              <span
                class={css.fmtDot}
                data-format={ev.format}
              />
              <span>{FORMAT_LABELS[ev.format]}</span>
              <span aria-hidden='true'>·</span>
              <span>{ev.topic}</span>
              <span aria-hidden='true'>·</span>
              <span class={css.heroCountdown}>{countdownLabel}</span>
            </div>
            <h1 class={css.heroTitle}>{ev.title}</h1>
            <p class={css.heroExcerpt}>{ev.desc}</p>
            <div class={css.heroMeta}>
              <span>
                {formatShortDate(startDt, tz)} ·{' '}
                {formatTimeOnly(startDt, tz, hourFmt)} (
                {formatDuration(ev.durationMin)})
              </span>
              {ev.venue ? (
                <>
                  <span aria-hidden='true'>·</span>
                  <span>
                    {ev.venue}, {ev.city}
                  </span>
                </>
              ) : null}
              {!ev.venue && ev.platform ? (
                <>
                  <span aria-hidden='true'>·</span>
                  <span>{ev.platform}</span>
                </>
              ) : null}
              <span aria-hidden='true'>·</span>
              <span>{ev.price}</span>
            </div>
            <div class={css.heroActions}>
              <button
                action={api.toggleEventRsvp}
                data={{ eventId: ev.id }}
                class={css.actionPrimary}
                data-active={isGoing ? 'true' : 'false'}
              >
                <Icon
                  name='check'
                  size={14}
                />
                <span>{isGoing ? 'Going' : 'RSVP going'}</span>
              </button>
              <button
                action={api.toggleSavedEvent}
                data={{ eventId: ev.id }}
                class={css.actionGhost}
                data-active={isSaved ? 'true' : 'false'}
              >
                <Icon
                  name='bookmark-simple'
                  weight={isSaved ? 'fill' : 'regular'}
                  size={14}
                />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
              <span class={css.heroMeta}>
                {ev.goingCount} going
                {left !== null ? ` · ${left} left` : ''}
                {host ? ` · Hosted by ${host.name}` : ''}
              </span>
            </div>
          </div>
        </article>

        {ev.runOfShow.length > 0 ? (
          <section class={css.dayGroup}>
            <h2 class={css.dayHeading}>Schedule</h2>
            <div class={css.dayList}>
              {ev.runOfShow.map((slot) => (
                <div
                  key={`${slot.offsetMin}-${slot.label}`}
                  class={css.row}
                >
                  <div class={css.rowTime}>
                    <time>+{slot.offsetMin}m</time>
                  </div>
                  <div class={css.rowMain}>
                    <div class={css.rowTitle}>{slot.label}</div>
                  </div>
                  <div class={css.rowSide} />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section class={css.dayGroup}>
          <h2 class={css.dayHeading}>Questions ({ev.qa.length})</h2>
          <div class={css.dayList}>
            {ev.qa.map((item) => (
              <div
                key={item.id}
                class={css.row}
              >
                <div class={css.rowTime}>
                  <button
                    action={api.upvoteEventQuestion}
                    data={{ eventId: ev.id, questionId: item.id }}
                    class={css.actionGhost}
                  >
                    <Icon
                      name='arrow-up'
                      size={12}
                    />
                    <span>{item.votes}</span>
                  </button>
                </div>
                <div class={css.rowMain}>
                  <div class={css.rowTitle}>{item.text}</div>
                  <p class={css.rowMeta}>
                    {item.anon ? 'Anonymous attendee' : item.by}
                  </p>
                </div>
                <div class={css.rowSide} />
              </div>
            ))}
          </div>
          <Form
            action={api.submitEventQuestion}
            class={css.heroActions}
          >
            <input
              type='hidden'
              name='eventId'
              value={ev.id}
            />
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
                checked={anonQa}
              />{' '}
              Anonymous
            </label>
            <button
              type='submit'
              class={css.actionPrimary}
            >
              Ask
            </button>
          </Form>
        </section>
      </div>
    </section>
  )
}
