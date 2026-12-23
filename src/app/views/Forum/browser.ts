interface Member {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus?: boolean
}

interface Reply {
  id: string
  parentId: string | null
  authorId: string
  anon?: boolean
  time: string
  body: string
  votes: number
  solution?: boolean
}

interface Poll {
  q: string
  options: { label: string; votes: number }[]
}

interface Thread {
  id: string
  channel: string
  title: string
  body: string
  authorId: string
  anon?: boolean
  time: string
  tags: string[]
  votes: number
  pinned?: boolean
  image?: string
  poll?: Poll
  replies: Reply[]
}

const STORAGE_KEY = 'tempo_forum_state_v1'

const MEMBERS: Record<string, Member> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    bio: 'Low-fatigue reading surfaces and calm editorial systems.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Local-first storage, browser compositors, and zero-bloat JS.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    bio: 'Accessibility, opt-out privacy norms, and rail travel.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    bio: 'Optical typography, paper contrast, and night photography.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    bio: 'Riso zines, CSS architecture, and split-screen games.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    bio: 'Curating Tempo discussions, essays, and listening rooms.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

const SEED_THREADS: Thread[] = [
  {
    id: 'th-welcome',
    channel: 'Meta',
    title:
      'Welcome to Tempo Forum — calm rules & how threads stay readable',
    body: 'This forum is built for unhurried conversation, not karma sprints.\n\nUse `Q&A` when you want a crisp answer marked as solved, `Show & Tell` for things you built, and compact member cards everywhere instead of public dossiers.\n\nShortcut tip: press `J`/`K` to step across threads, `Enter` to open, `/` to search, and `N` to start a new discussion.',
    authorId: 'nina',
    time: 'Pinned · Dec 20',
    tags: ['privacy'],
    votes: 31,
    pinned: true,
    replies: [
      {
        id: 'r-w1',
        parentId: null,
        authorId: 'maya',
        time: 'Dec 20',
        body: 'Really appreciate keeping the rail strictly top-level and putting sort/search right inside the window bar.',
        votes: 11
      },
      {
        id: 'r-w2',
        parentId: 'r-w1',
        authorId: 'daniel',
        time: 'Dec 21',
        body: 'Same — makes every view feel way lighter to compose in isolation.',
        votes: 6
      }
    ]
  },
  {
    id: 'th-privacy-cards',
    channel: 'Q&A',
    title:
      'Should member directory cards hide city and timezone by default?',
    body: 'We already ditched full public profiles in favor of compact opt-out cards. The open question for event hosts and regular members is whether `city` and `timezone` should start hidden until you opt in.',
    authorId: 'claire',
    time: '42m ago',
    tags: ['privacy', 'events'],
    votes: 27,
    poll: {
      q: 'Default visibility for city & timezone?',
      options: [
        { label: 'Hidden by default (opt-in)', votes: 18 },
        { label: 'Timezone only by default', votes: 7 },
        { label: 'Both visible (opt-out)', votes: 2 }
      ]
    },
    replies: [
      {
        id: 'r-p1',
        parentId: null,
        authorId: 'daniel',
        time: '34m ago',
        body: 'Hidden by default for city, and maybe show timezone only when you RSVP to a physical/hybrid event.',
        votes: 14,
        solution: true
      },
      {
        id: 'r-p2',
        parentId: 'r-p1',
        authorId: 'hana',
        time: '21m ago',
        body: 'Seconding this. Sharing timezone only during event scheduling avoids leaking location everywhere else.',
        votes: 8
      },
      {
        id: 'r-p3',
        parentId: null,
        authorId: 'nina',
        time: '12m ago',
        body: "Easy to ship as a single boolean default in member prefs. I'll update the handbook doc after the poll closes.",
        votes: 5
      }
    ]
  },
  {
    id: 'th-themes-engine',
    channel: 'Engineering',
    title:
      'Why pulling all 59 themes into one JS token engine stopped CSS override bugs',
    body: 'Repeating preset blocks inside `shell/style.css` and `ThemePicker/style.css` caused stylesheet order fights. Moving the hex definitions into `ThemePicker/themes.ts` and computing derived tokens inline fixed every theme instantaneously.\n\n```ts\nconst btnFg = lum(t.accent) > 0.36 ? "#12100c" : "#ffffff";\nroot.style.setProperty("--accent", t.accent);\nroot.style.setProperty("--btn-fg", btnFg);\n```',
    authorId: 'tomas',
    time: '3h ago',
    tags: ['css', 'themes', 'local-first'],
    votes: 24,
    replies: [
      {
        id: 'r-t1',
        parentId: null,
        authorId: 'daniel',
        time: '2h ago',
        body: 'One small win: keeping a default `:root` fallback in `ThemePicker/style.css` means zero flash of unstyled colors on initial SSR paint.',
        votes: 9,
        solution: true
      },
      {
        id: 'r-t2',
        parentId: 'r-t1',
        authorId: 'tomas',
        time: '1h ago',
        body: 'Yep, Espresso fallback stays right in `:root` so SSR looks right before `browser.ts` hydrates.',
        votes: 4
      }
    ]
  },
  {
    id: 'th-dark-pairing',
    channel: 'Design',
    title:
      'Share your favorite late-night theme pairing for long reading sessions',
    body: "Lately I've been alternating between **Obsidian** for wiki/engineering docs and **FT Salmon** during daylight hours. Curious which of the 59 themes actually stuck for everyone else after a week of real reading.",
    authorId: 'maya',
    time: '5h ago',
    tags: ['themes', 'typography'],
    votes: 19,
    image:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1200&q=82',
    replies: [
      {
        id: 'r-d1',
        parentId: null,
        authorId: 'hana',
        time: '4h ago',
        body: 'Broadsheet in the morning, Pink Slate at night. Low-chroma paper tones make serif headings pop without glare.',
        votes: 7
      },
      {
        id: 'r-d2',
        parentId: null,
        authorId: 'claire',
        time: '3h ago',
        body: 'Pine and Matcha all week. Still shocked how easy Matcha is to read near a sunlit window.',
        votes: 5
      }
    ]
  },
  {
    id: 'th-watch-battery',
    channel: 'Q&A',
    title:
      'Any tips for running hybrid watch parties without spinning laptop fans?',
    body: 'When hosting a two-hour hangout room alongside live chat and captions, older integrated laptops run a little warm. Has anyone tested `youtube-nocookie` hardware decode flags or limiting burst animations?',
    authorId: 'hana',
    time: '6h ago',
    tags: ['events', 'audio'],
    votes: 11,
    replies: []
  },
  {
    id: 'th-ics-helper',
    channel: 'Show',
    title:
      'Built a zero-dependency RFC 5545 .ics calendar exporter in pure TS',
    body: 'Shared the tiny helper we wired into Events — handles UTC timestamps, escaped commas/newlines, and bulk exports for every RSVP.\n\n```ts\nconst stamp = (d: Date) =>\n  d.toISOString().replace(/[-:]/g, "").replace(/\\.\\d{3}Z$/, "Z");\n```',
    authorId: 'daniel',
    time: '1d ago',
    tags: ['local-first', 'events'],
    votes: 16,
    replies: [
      {
        id: 'r-i1',
        parentId: null,
        authorId: 'claire',
        time: '22h ago',
        body: 'Tested cleanly in Apple Calendar and Thunderbird. CRLF endings matter way more than people realize.',
        votes: 6
      }
    ]
  },
  {
    id: 'th-winter-records',
    channel: 'General',
    title:
      'What quiet winter records are keeping you company this week?',
    body: 'Looking for gentle instrumental or vocal albums to rotate into the persistent CC audio dock for late December evenings.',
    authorId: 'nina',
    time: '1d ago',
    tags: ['audio'],
    votes: 14,
    replies: [
      {
        id: 'r-m1',
        parentId: null,
        authorId: 'maya',
        time: '20h ago',
        body: 'More solo piano loops like Fabrizio Paterlini always sit effortlessly behind reading and coding.',
        votes: 5
      }
    ]
  }
]

function escapeHtml(s: string): string {
  return String(s || '').replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[ch] || ch
  )
}

function toast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function formatBody(raw: string): string {
  const parts: string[] = []
  const fenceRe = /```([a-z]*)\n?([\s\S]*?)```/gi
  let last = 0
  let m: RegExpExecArray | null
  while ((m = fenceRe.exec(raw)) !== null) {
    const before = raw.slice(last, m.index).trim()
    if (before) {
      before.split(/\r?\n\s*\r?\n/).forEach((p) => {
        const inline = escapeHtml(p)
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        parts.push(`<p>${inline}</p>`)
      })
    }
    const lang = m[1] || 'code'
    const code = m[2].replace(/\n$/, '')
    parts.push(
      `<div class="f-code-wrap"><div class="fc-top"><span>${escapeHtml(lang)}</span><button type="button" data-copy-code="true">Copy</button></div><pre><code>${escapeHtml(code)}</code></pre></div>`
    )
    last = fenceRe.lastIndex
  }
  const tail = raw.slice(last).trim()
  if (tail) {
    tail.split(/\r?\n\s*\r?\n/).forEach((p) => {
      const inline = escapeHtml(p)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      parts.push(`<p>${inline}</p>`)
    })
  }
  return parts.join('')
}

function cloneSeeds(): Thread[] {
  return SEED_THREADS.map((t) => ({
    ...t,
    tags: [...t.tags],
    poll: t.poll
      ? {
          q: t.poll.q,
          options: t.poll.options.map((o) => ({ ...o }))
        }
      : undefined,
    replies: t.replies.map((r) => ({ ...r }))
  }))
}

export function initForum(): void {
  const root = document.getElementById('forum-root')
  if (!root || root.dataset.forumWired === 'true') return
  root.dataset.forumWired = 'true'

  const indexView = document.getElementById('forum-index-view')
  const threadView = document.getElementById('forum-thread-view')
  const threadList = document.getElementById('forum-thread-list')
  const emptyEl = document.getElementById('forum-empty')
  const totalCountEl = document.getElementById('forum-total-count')
  const savedSideCount = document.getElementById(
    'forum-saved-side-count'
  )
  const activeFilterBar = document.getElementById(
    'forum-active-filter'
  )
  const filterLabel = document.getElementById('forum-filter-label')
  const noticeEl = document.getElementById('forum-notice')

  const backBtn = document.getElementById('forum-back-btn')
  const sortTabs = document.getElementById('forum-sort-tabs')
  const sortGlider = document.getElementById('forum-sort-glider')
  const crumb = document.getElementById('forum-crumb')
  const searchInp = document.getElementById(
    'forum-search'
  ) as HTMLInputElement | null

  const asideInfo = document.getElementById('forum-aside-info')
  const asideSaved = document.getElementById('forum-aside-saved')

  const composerModal = document.getElementById(
    'forum-composer-modal'
  )
  const composerForm = document.getElementById(
    'forum-composer-form'
  ) as HTMLFormElement | null
  const fcTitle = document.getElementById(
    'fc-title'
  ) as HTMLInputElement | null
  const fcChannel = document.getElementById(
    'fc-channel'
  ) as HTMLSelectElement | null
  const fcTags = document.getElementById(
    'fc-tags'
  ) as HTMLInputElement | null
  const fcBody = document.getElementById(
    'fc-body'
  ) as HTMLTextAreaElement | null
  const fcAddPoll = document.getElementById(
    'fc-add-poll'
  ) as HTMLInputElement | null
  const fcPollBox = document.getElementById('fc-poll-box')
  const fcPollQ = document.getElementById(
    'fc-poll-q'
  ) as HTMLInputElement | null
  const fcPollOpts = document.getElementById(
    'fc-poll-opts'
  ) as HTMLTextAreaElement | null
  const fcAnon = document.getElementById(
    'fc-anon'
  ) as HTMLInputElement | null

  const memberPop = document.getElementById('forum-member-pop')
  const lightbox = document.getElementById('forum-lightbox')
  const lbImg = document.getElementById(
    'forum-lb-img'
  ) as HTMLImageElement | null

  let threads = cloneSeeds()
  let savedIds = new Set<string>([
    'th-privacy-cards',
    'th-themes-engine'
  ])
  let votedThreads = new Set<string>()
  let votedReplies = new Set<string>()
  let pollPicks: Record<string, number> = {}
  let watchedIds = new Set<string>()

  try {
    const raw = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || 'null'
    )
    if (raw && Array.isArray(raw.threads) && raw.threads.length)
      threads = raw.threads
    if (raw && Array.isArray(raw.savedIds))
      savedIds = new Set(raw.savedIds)
    if (raw && Array.isArray(raw.votedThreads))
      votedThreads = new Set(raw.votedThreads)
    if (raw && Array.isArray(raw.votedReplies))
      votedReplies = new Set(raw.votedReplies)
    if (raw && raw.pollPicks) pollPicks = raw.pollPicks
    if (raw && Array.isArray(raw.watchedIds))
      watchedIds = new Set(raw.watchedIds)
  } catch {}

  const persist = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          threads,
          savedIds: [...savedIds],
          votedThreads: [...votedThreads],
          votedReplies: [...votedReplies],
          pollPicks,
          watchedIds: [...watchedIds]
        })
      )
    } catch {}
  }

  let view: 'index' | 'thread' = 'index'
  let activeThreadId = threads[0].id
  let channel = 'all'
  let activeTag = ''
  let sortMode: 'latest' | 'top' | 'unanswered' = 'latest'
  let query = ''
  let focusIdx = 0
  let replyParentId: string | null = null
  let collapsedBranches = new Set<string>()

  const findThread = (id: string) => threads.find((t) => t.id === id)
  const memberOf = (id: string, anon?: boolean): Member =>
    anon
      ? {
          id: 'anon',
          name: 'Anonymous member',
          handle: '@hidden',
          role: 'Opted out',
          bio: 'Posted anonymously in this discussion.',
          avatar: MEMBERS.nina.avatar
        }
      : MEMBERS[id] || MEMBERS.nina

  const moveGlider = () => {
    if (!sortTabs || !sortGlider || sortTabs.hidden) return
    const active = sortTabs.querySelector<HTMLButtonElement>(
      '.fs-tab[data-active="true"]'
    )
    if (!active || active.offsetWidth === 0) return
    sortGlider.style.width = `${active.offsetWidth}px`
    sortGlider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
  }

  const getFiltered = (): Thread[] => {
    const q = query.trim().toLowerCase()
    const list = threads.filter((t) => {
      if (channel === 'saved' && !savedIds.has(t.id)) return false
      if (
        channel !== 'all' &&
        channel !== 'saved' &&
        t.channel !== channel
      )
        return false
      if (activeTag && !t.tags.includes(activeTag)) return false
      if (sortMode === 'unanswered' && t.replies.length > 0)
        return false
      if (
        q &&
        !`${t.title} ${t.body} ${t.channel} ${t.tags.join(' ')}`
          .toLowerCase()
          .includes(q)
      )
        return false
      return true
    })
    return [...list].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1
      if (!a.pinned && b.pinned) return 1
      if (sortMode === 'top') {
        const av = a.votes + (votedThreads.has(a.id) ? 1 : 0)
        const bv = b.votes + (votedThreads.has(b.id) ? 1 : 0)
        return bv - av
      }
      return 0
    })
  }

  const syncSidebarCounts = () => {
    if (totalCountEl)
      totalCountEl.textContent = String(threads.length)
    if (savedSideCount)
      savedSideCount.textContent = String(savedIds.size)
    document
      .querySelectorAll<HTMLElement>('[data-ch-count]')
      .forEach((el) => {
        const ch = el.dataset.chCount
        el.textContent = String(
          ch === 'all'
            ? threads.length
            : threads.filter((t) => t.channel === ch).length
        )
      })
    document
      .querySelectorAll<HTMLButtonElement>('[data-channel]')
      .forEach((b) => {
        if (b.dataset.channel === channel) b.dataset.active = 'true'
        else delete b.dataset.active
      })
    document
      .querySelectorAll<HTMLButtonElement>('[data-filter-tag]')
      .forEach((b) => {
        if (b.dataset.filterTag === activeTag)
          b.dataset.active = 'true'
        else delete b.dataset.active
      })
  }

  const renderAside = () => {
    if (asideSaved) {
      const saved = threads.filter((t) => savedIds.has(t.id))
      asideSaved.innerHTML = saved.length
        ? `<div class="fa-card"><span class="f-label">Bookmarked (${saved.length})</span>${saved.map((t) => `<button type="button" class="fa-link" data-open-thread="${t.id}">${escapeHtml(t.title)}<span>${escapeHtml(t.channel)} · ${t.replies.length} replies</span></button>`).join('')}</div>`
        : `<div class="fa-card"><span class="f-label">Bookmarked</span><p style="margin:0;color:var(--ink-3)">Save threads to revisit them here.</p></div>`
    }

    if (!asideInfo) return
    if (view === 'index') {
      const totalReplies = threads.reduce(
        (s, t) => s + t.replies.length,
        0
      )
      const solved = threads.filter((t) =>
        t.replies.some((r) => r.solution)
      ).length
      asideInfo.innerHTML = `
        <div class="fa-card">
          <span class="f-label">Forum snapshot</span>
          <div class="fa-kv"><span>Discussions</span><strong>${threads.length}</strong></div>
          <div class="fa-kv"><span>Replies</span><strong>${totalReplies}</strong></div>
          <div class="fa-kv"><span>Solved Q&amp;As</span><strong>${solved}</strong></div>
        </div>
        <div class="fa-card">
          <span class="f-label">Guidelines</span>
          <ol class="fa-rules">
            <li>Lead with clarity and context.</li>
            <li>Mark helpful answers as solved.</li>
            <li>Respect anonymous and opt-out choices.</li>
          </ol>
        </div>
        <div class="fa-card">
          <span class="f-label">Shortcuts</span>
          <div class="fa-kv"><span>New thread</span><strong>N</strong></div>
          <div class="fa-kv"><span>Move / Open</span><strong>J / K · ↵</strong></div>
          <div class="fa-kv"><span>Search</span><strong>/</strong></div>
          <div class="fa-kv"><span>Back to list</span><strong>Esc</strong></div>
        </div>`
      return
    }

    const t = findThread(activeThreadId)
    if (!t) return
    const participantIds = [
      ...new Set([
        t.authorId,
        ...t.replies.filter((r) => !r.anon).map((r) => r.authorId)
      ])
    ]
    const related = threads
      .filter(
        (x) =>
          x.id !== t.id &&
          (x.channel === t.channel ||
            x.tags.some((g) => t.tags.includes(g)))
      )
      .slice(0, 3)
    const watched = watchedIds.has(t.id)
    asideInfo.innerHTML = `
      <div class="fa-card">
        <span class="f-label">Thread controls</span>
        <div class="fa-kv"><span>Channel</span><strong>${escapeHtml(t.channel)}</strong></div>
        <div class="fa-kv"><span>Replies</span><strong>${t.replies.length}</strong></div>
        <button type="button" class="f-btn-ghost" id="fa-watch-btn" style="margin-top:4px">${watched ? 'Watching ✓' : 'Watch thread'}</button>
      </div>
      <div class="fa-card">
        <span class="f-label">Participants</span>
        <div class="fa-people-row">
          ${participantIds
            .map((pid) => {
              const m = MEMBERS[pid]
              if (!m) return ''
              return `<button type="button" class="fa-person-chip" data-open-member="${m.id}"><img src="${m.avatar}" alt="" class="${m.illus ? 'is-illus' : ''}"/><span>${escapeHtml(m.name.split(' ')[0])}</span></button>`
            })
            .join('')}
        </div>
      </div>
      ${related.length ? `<div class="fa-card"><span class="f-label">Related</span>${related.map((r) => `<button type="button" class="fa-link" data-open-thread="${r.id}">${escapeHtml(r.title)}<span>${escapeHtml(r.channel)} · ${r.replies.length} replies</span></button>`).join('')}</div>` : ''}`

    asideInfo
      .querySelector('#fa-watch-btn')
      ?.addEventListener('click', () => {
        if (watchedIds.has(t.id)) {
          watchedIds.delete(t.id)
          toast('Muted notifications')
        } else {
          watchedIds.add(t.id)
          toast('Watching thread')
        }
        persist()
        renderAside()
      })
  }

  const renderIndex = () => {
    syncSidebarCounts()
    const list = getFiltered()
    focusIdx = Math.min(focusIdx, Math.max(0, list.length - 1))

    if (activeFilterBar && filterLabel) {
      const bits: string[] = []
      if (activeTag) bits.push(`#${activeTag}`)
      if (query.trim()) bits.push(`"${query.trim()}"`)
      activeFilterBar.hidden = bits.length === 0
      filterLabel.textContent = bits.join(' · ')
    }

    if (!threadList) return
    threadList.innerHTML = list
      .map((t, idx) => {
        const author = memberOf(t.authorId, t.anon)
        const solved = t.replies.some((r) => r.solution)
        const voted = votedThreads.has(t.id)
        const saved = savedIds.has(t.id)
        const avs = [
          ...new Set([
            t.authorId,
            ...t.replies.filter((r) => !r.anon).map((r) => r.authorId)
          ])
        ].slice(0, 3)
        const excerpt = t.body
          .replace(/```[\s\S]*?```/g, '')
          .replace(/[`*]/g, '')
          .trim()
        return `
          <article class="f-thread-row${idx === focusIdx ? ' is-focused' : ''}" data-row-id="${t.id}" role="listitem">
            <button type="button" class="ft-vote" data-vote-thread="${t.id}" aria-pressed="${voted}">
              <span aria-hidden="true">▲</span>
              <span>${t.votes + (voted ? 1 : 0)}</span>
            </button>
            <div class="ft-main">
              <div class="ft-top">
                <span class="ft-ch">${escapeHtml(t.channel)}</span>
                ${t.pinned ? '<span class="f-badge is-pin">PINNED</span>' : ''}
                ${solved ? '<span class="f-badge is-solved">SOLVED</span>' : ''}
                ${t.poll ? '<span class="f-badge is-poll">POLL</span>' : ''}
                <span>· ${escapeHtml(t.time)}</span>
              </div>
              <h3><button type="button" data-open-thread="${t.id}">${escapeHtml(t.title)}</button></h3>
              <p>${escapeHtml(excerpt)}</p>
              <div class="ft-meta">
                <button type="button" class="f-author-btn" data-open-member="${author.id}"><img src="${author.avatar}" alt="" class="${author.illus ? 'is-illus' : ''}"/><span>${escapeHtml(author.name)}</span></button>
                ${t.tags.map((g) => `<button type="button" class="ft-tag" data-filter-tag="${escapeHtml(g)}">#${escapeHtml(g)}</button>`).join('')}
              </div>
            </div>
            <div class="ft-stats">
              <span class="ft-replies-pill">${t.replies.length} ${t.replies.length === 1 ? 'reply' : 'replies'}</span>
              <div class="ft-avatars">${avs.map((id) => `<img src="${(MEMBERS[id] || MEMBERS.nina).avatar}" alt=""/>`).join('')}</div>
              <button type="button" class="f-save-btn" data-save-thread="${t.id}" aria-pressed="${saved}" aria-label="Save thread">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
              </button>
            </div>
          </article>`
      })
      .join('')

    if (emptyEl) emptyEl.hidden = list.length > 0
    renderAside()
    requestAnimationFrame(moveGlider)
  }

  const renderReplyBranch = (
    t: Thread,
    reply: Reply,
    depth: number
  ): string => {
    const author = memberOf(reply.authorId, reply.anon)
    const voted = votedReplies.has(reply.id)
    const children = t.replies.filter((r) => r.parentId === reply.id)
    const collapsed = collapsedBranches.has(reply.id)
    return `
      <div class="f-reply-node${depth > 0 ? ' is-nested' : ''}" id="reply-${reply.id}">
        <div class="f-reply-card${reply.solution ? ' is-solution' : ''}">
          <div class="fr-head">
            <div class="fr-left">
              <button type="button" class="f-author-btn" data-open-member="${author.id}"><img src="${author.avatar}" alt="" class="${author.illus ? 'is-illus' : ''}"/><strong>${escapeHtml(author.name)}</strong></button>
              <time>${escapeHtml(reply.time)}</time>
              ${reply.solution ? '<span class="f-badge is-solved">SOLUTION</span>' : ''}
            </div>
            ${children.length ? `<button type="button" style="font-family:var(--font-mono);font-size:10px;color:var(--ink-3)" data-toggle-branch="${reply.id}">${collapsed ? `+ ${children.length} hidden` : '− Collapse'}</button>` : ''}
          </div>
          <div class="f-prose">${formatBody(reply.body)}</div>
          <div class="fr-actions">
            <button type="button" data-vote-reply="${reply.id}" aria-pressed="${voted}">▲ ${reply.votes + (voted ? 1 : 0)}</button>
            <button type="button" data-reply-to="${reply.id}">Reply</button>
            ${t.channel === 'Q&A' ? `<button type="button" class="is-sol" data-mark-solution="${reply.id}" aria-pressed="${Boolean(reply.solution)}">${reply.solution ? 'Accepted ✓' : 'Mark solved'}</button>` : ''}
          </div>
        </div>
        ${!collapsed && children.length ? children.map((c) => renderReplyBranch(t, c, depth + 1)).join('') : ''}
      </div>`
  }

  const renderThread = (id: string) => {
    const t = findThread(id)
    if (!t || !threadView) return
    const author = memberOf(t.authorId, t.anon)
    const voted = votedThreads.has(t.id)
    const saved = savedIds.has(t.id)
    const solution = t.replies.find((r) => r.solution)
    const roots = t.replies.filter((r) => !r.parentId)
    const pollPick = pollPicks[t.id]
    const pollTotal = t.poll
      ? t.poll.options.reduce((s, o) => s + o.votes, 0) +
        (pollPick !== undefined ? 1 : 0)
      : 0

    if (crumb) crumb.textContent = t.title

    threadView.innerHTML = `
      <header class="ftv-head">
        <div class="ft-top">
          <span class="ft-ch">${escapeHtml(t.channel)}</span>
          ${solution ? '<span class="f-badge is-solved">SOLVED</span>' : ''}
          ${t.tags.map((g) => `<button type="button" class="ft-tag" data-filter-tag="${escapeHtml(g)}">#${escapeHtml(g)}</button>`).join('')}
        </div>
        <h1>${escapeHtml(t.title)}</h1>
        <div class="ftv-meta-row">
          <div style="display:flex;align-items:center;gap:10px;font-size:12px;color:var(--ink-3)">
            <button type="button" class="f-author-btn" data-open-member="${author.id}"><img src="${author.avatar}" alt="" class="${author.illus ? 'is-illus' : ''}"/><strong>${escapeHtml(author.name)}</strong></button>
            <span>· ${escapeHtml(t.time)}</span>
          </div>
          <div class="ftv-acts">
            <button type="button" class="f-btn-ghost" style="height:28px;padding:0 10px" data-vote-thread="${t.id}" aria-pressed="${voted}">▲ ${t.votes + (voted ? 1 : 0)}</button>
            <button type="button" class="f-btn-ghost" style="height:28px;padding:0 10px" data-save-thread="${t.id}" aria-pressed="${saved}">${saved ? 'Saved ✓' : 'Save'}</button>
            <button type="button" class="f-btn-ghost" style="height:28px;padding:0 10px" id="ftv-copy-btn">Link</button>
          </div>
        </div>
      </header>

      <article class="ftv-op-card">
        <div class="f-prose">${formatBody(t.body)}</div>
        ${t.image ? `<button type="button" class="f-op-img" id="ftv-img-btn"><img src="${t.image}" alt="${escapeHtml(t.title)}"/></button>` : ''}
        ${
          t.poll
            ? `<div class="f-poll-card"><strong>${escapeHtml(t.poll.q)}</strong>${t.poll.options
                .map((o, idx) => {
                  const v = o.votes + (pollPick === idx ? 1 : 0)
                  const pct = Math.round(
                    (v / Math.max(1, pollTotal)) * 100
                  )
                  return `<button type="button" class="fp-opt" data-poll-opt="${t.id}|${idx}" aria-pressed="${pollPick === idx}"><i style="width:${pollPick !== undefined ? pct : 0}%"></i><span>${escapeHtml(o.label)}</span><span>${pollPick !== undefined ? `${pct}%` : ''}</span></button>`
                })
                .join(
                  ''
                )}<span class="fp-foot">${pollTotal} votes</span></div>`
            : ''
        }
      </article>

      ${solution ? `<div class="f-solved-jump"><span><strong>ACCEPTED SOLUTION</strong> · by ${escapeHtml(memberOf(solution.authorId, solution.anon).name)}</span><button type="button" id="jump-solution-btn">Jump to answer ↓</button></div>` : ''}

      <div class="f-replies-head"><h2>${t.replies.length} ${t.replies.length === 1 ? 'Reply' : 'Replies'}</h2></div>
      <div class="f-replies-tree">${roots.length ? roots.map((r) => renderReplyBranch(t, r, 0)).join('') : `<p class="forum-empty" style="padding:20px 0">No replies yet — start the conversation below.</p>`}</div>

      <form class="f-reply-composer" id="forum-reply-form">
        <div class="frc-target" id="frc-target" hidden><span id="frc-target-txt"></span><button type="button" id="frc-cancel-target">×</button></div>
        <textarea id="forum-reply-input" rows="3" placeholder="Add a thoughtful reply… (⌘Enter to post)" required></textarea>
        <div class="frc-foot">
          <label class="fm-check"><input type="checkbox" id="frc-anon"/><span>Reply anonymously</span></label>
          <button type="submit" class="f-btn-primary">Post reply</button>
        </div>
      </form>`

    const targetBox =
      threadView.querySelector<HTMLElement>('#frc-target')
    const targetTxt =
      threadView.querySelector<HTMLElement>('#frc-target-txt')
    if (replyParentId && targetBox && targetTxt) {
      const parent = t.replies.find((r) => r.id === replyParentId)
      if (parent) {
        targetBox.hidden = false
        targetTxt.textContent = `Replying to ${memberOf(parent.authorId, parent.anon).name}`
      }
    }

    threadView
      .querySelector('#ftv-img-btn')
      ?.addEventListener('click', () => {
        if (lbImg && lightbox && t.image) {
          lbImg.src = t.image
          lightbox.hidden = false
        }
      })
    threadView
      .querySelector('#ftv-copy-btn')
      ?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(
            `${location.origin}${location.pathname}#${t.id}`
          )
        } catch {}
        toast('Thread link copied')
      })
    threadView
      .querySelector('#jump-solution-btn')
      ?.addEventListener('click', () => {
        if (!solution) return
        const el = document.getElementById(`reply-${solution.id}`)
        const card = el?.querySelector('.f-reply-card')
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        card?.classList.add('is-flash')
        setTimeout(() => card?.classList.remove('is-flash'), 1400)
      })
    threadView
      .querySelector('#frc-cancel-target')
      ?.addEventListener('click', () => {
        replyParentId = null
        if (targetBox) targetBox.hidden = true
      })
    threadView
      .querySelector('#forum-reply-form')
      ?.addEventListener('submit', (e) => {
        e.preventDefault()
        const inp = threadView.querySelector<HTMLTextAreaElement>(
          '#forum-reply-input'
        )
        const anon = Boolean(
          threadView.querySelector<HTMLInputElement>('#frc-anon')
            ?.checked
        )
        const body = (inp?.value || '').trim()
        if (!body) return
        t.replies.push({
          id: `r-${Date.now()}`,
          parentId: replyParentId,
          authorId: 'nina',
          anon,
          time: 'Just now',
          body,
          votes: 1
        })
        replyParentId = null
        persist()
        renderThread(t.id)
        renderAside()
        toast('Reply posted')
      })

    renderAside()
  }

  const openThread = (id: string) => {
    if (!findThread(id)) return
    activeThreadId = id
    replyParentId = null
    view = 'thread'
    root.dataset.view = 'thread'
    if (indexView) indexView.hidden = true
    if (threadView) threadView.hidden = false
    if (backBtn) backBtn.hidden = false
    if (sortTabs) sortTabs.hidden = true
    if (crumb) crumb.hidden = false
    renderThread(id)
    document.dispatchEvent(new CustomEvent('window:scroll-top'))
    document.dispatchEvent(new CustomEvent('window:close-drawers'))
  }

  const goIndex = () => {
    view = 'index'
    root.dataset.view = 'index'
    if (threadView) threadView.hidden = true
    if (indexView) indexView.hidden = false
    if (backBtn) backBtn.hidden = true
    if (sortTabs) sortTabs.hidden = false
    if (crumb) crumb.hidden = true
    renderIndex()
  }

  const hideMemberPop = () => {
    if (memberPop) memberPop.hidden = true
  }

  document.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement

    const copyCode = target.closest<HTMLButtonElement>(
      '[data-copy-code]'
    )
    if (copyCode) {
      const code =
        copyCode.closest('.f-code-wrap')?.querySelector('code')
          ?.textContent || ''
      try {
        await navigator.clipboard.writeText(code)
      } catch {}
      copyCode.textContent = 'Copied'
      setTimeout(() => {
        copyCode.textContent = 'Copy'
      }, 1200)
      return
    }

    const chBtn = target.closest<HTMLButtonElement>('[data-channel]')
    if (chBtn?.dataset.channel) {
      channel = chBtn.dataset.channel
      focusIdx = 0
      goIndex()
      document.dispatchEvent(new CustomEvent('window:close-drawers'))
      return
    }

    const tagBtn = target.closest<HTMLButtonElement>(
      '[data-filter-tag]'
    )
    if (tagBtn?.dataset.filterTag) {
      const next = tagBtn.dataset.filterTag
      activeTag = activeTag === next ? '' : next
      focusIdx = 0
      goIndex()
      document.dispatchEvent(new CustomEvent('window:close-drawers'))
      return
    }

    const openBtn = target.closest<HTMLElement>('[data-open-thread]')
    if (openBtn?.dataset.openThread) {
      openThread(openBtn.dataset.openThread)
      return
    }

    const voteT = target.closest<HTMLButtonElement>(
      '[data-vote-thread]'
    )
    if (voteT?.dataset.voteThread) {
      const id = voteT.dataset.voteThread
      if (votedThreads.has(id)) votedThreads.delete(id)
      else votedThreads.add(id)
      persist()
      if (view === 'thread') renderThread(activeThreadId)
      else renderIndex()
      return
    }

    const saveT = target.closest<HTMLButtonElement>(
      '[data-save-thread]'
    )
    if (saveT?.dataset.saveThread) {
      const id = saveT.dataset.saveThread
      if (savedIds.has(id)) {
        savedIds.delete(id)
        toast('Removed bookmark')
      } else {
        savedIds.add(id)
        toast('Saved thread')
      }
      persist()
      syncSidebarCounts()
      if (view === 'thread') renderThread(activeThreadId)
      else renderIndex()
      return
    }

    const voteR = target.closest<HTMLButtonElement>(
      '[data-vote-reply]'
    )
    if (voteR?.dataset.voteReply) {
      const id = voteR.dataset.voteReply
      if (votedReplies.has(id)) votedReplies.delete(id)
      else votedReplies.add(id)
      persist()
      renderThread(activeThreadId)
      return
    }

    const replyTo =
      target.closest<HTMLButtonElement>('[data-reply-to]')
    if (replyTo?.dataset.replyTo) {
      replyParentId = replyTo.dataset.replyTo
      renderThread(activeThreadId)
      const inp = document.getElementById(
        'forum-reply-input'
      ) as HTMLTextAreaElement | null
      inp?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      inp?.focus()
      return
    }

    const solBtn = target.closest<HTMLButtonElement>(
      '[data-mark-solution]'
    )
    if (solBtn?.dataset.markSolution) {
      const t = findThread(activeThreadId)
      if (t) {
        const rid = solBtn.dataset.markSolution
        t.replies.forEach((r) => {
          r.solution = r.id === rid ? !r.solution : false
        })
        persist()
        renderThread(t.id)
        toast('Updated solution mark')
      }
      return
    }

    const togBr = target.closest<HTMLButtonElement>(
      '[data-toggle-branch]'
    )
    if (togBr?.dataset.toggleBranch) {
      const rid = togBr.dataset.toggleBranch
      if (collapsedBranches.has(rid)) collapsedBranches.delete(rid)
      else collapsedBranches.add(rid)
      renderThread(activeThreadId)
      return
    }

    const pollOpt =
      target.closest<HTMLButtonElement>('[data-poll-opt]')
    if (pollOpt?.dataset.pollOpt) {
      const [tid, idxStr] = pollOpt.dataset.pollOpt.split('|')
      pollPicks[tid] = Number(idxStr)
      persist()
      renderThread(tid)
      toast('Vote tallied')
      return
    }

    const asideTab = target.closest<HTMLButtonElement>(
      '[data-aside-tab]'
    )
    if (asideTab?.dataset.asideTab) {
      const tab = asideTab.dataset.asideTab
      document
        .querySelectorAll<HTMLButtonElement>('[data-aside-tab]')
        .forEach((b) => {
          if (b === asideTab) b.dataset.active = 'true'
          else delete b.dataset.active
        })
      if (asideInfo) asideInfo.hidden = tab !== 'info'
      if (asideSaved) asideSaved.hidden = tab !== 'saved'
      return
    }

    if (target.closest('[data-open-composer]')) {
      if (composerModal) composerModal.hidden = false
      fcTitle?.focus()
      return
    }

    if (target.closest('[data-close-composer]')) {
      if (composerModal) composerModal.hidden = true
      return
    }

    const mBtn = target.closest<HTMLElement>('[data-open-member]')
    if (mBtn && memberPop) {
      e.stopPropagation()
      const id = mBtn.dataset.openMember || ''
      const m = id === 'anon' ? memberOf('anon', true) : MEMBERS[id]
      if (!m) return
      memberPop.innerHTML = `<div class="fmp-top"><img src="${m.avatar}" alt="" class="${m.illus ? 'is-illus' : ''}"/><div><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.handle)} · ${escapeHtml(m.role)}</span></div></div><p>${escapeHtml(m.bio)}</p><div class="fmp-foot"><span>Compact card · opt-out</span><button type="button" id="fmp-copy">Copy</button></div>`
      memberPop
        .querySelector('#fmp-copy')
        ?.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(m.handle)
          } catch {}
          toast(`Copied ${m.handle}`)
        })
      const r = mBtn.getBoundingClientRect()
      memberPop.style.left = `${Math.max(12, Math.min(window.innerWidth - 272, r.left))}px`
      memberPop.style.top = `${r.bottom + 8 + 150 > window.innerHeight ? Math.max(12, r.top - 155) : r.bottom + 8}px`
      memberPop.hidden = false
      return
    }

    if (memberPop && !memberPop.hidden && !memberPop.contains(target))
      hideMemberPop()
  })

  backBtn?.addEventListener('click', goIndex)
  sortTabs?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(
      '[data-sort]'
    )
    if (!btn?.dataset.sort) return
    sortMode = btn.dataset.sort as 'latest' | 'top' | 'unanswered'
    sortTabs
      .querySelectorAll<HTMLButtonElement>('[data-sort]')
      .forEach((b) => {
        if (b === btn) b.dataset.active = 'true'
        else delete b.dataset.active
      })
    focusIdx = 0
    renderIndex()
  })
  searchInp?.addEventListener('input', () => {
    query = searchInp.value
    focusIdx = 0
    if (view !== 'index') goIndex()
    else renderIndex()
  })
  document
    .getElementById('forum-clear-filter')
    ?.addEventListener('click', () => {
      activeTag = ''
      query = ''
      if (searchInp) searchInp.value = ''
      renderIndex()
    })
  document
    .getElementById('forum-dismiss-notice')
    ?.addEventListener('click', () => {
      if (noticeEl) noticeEl.hidden = true
    })
  document
    .getElementById('forum-lb-close')
    ?.addEventListener('click', () => {
      if (lightbox) lightbox.hidden = true
    })
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.hidden = true
  })
  composerModal?.addEventListener('click', (e) => {
    if (e.target === composerModal) composerModal.hidden = true
  })
  fcAddPoll?.addEventListener('change', () => {
    if (fcPollBox) fcPollBox.hidden = !fcAddPoll.checked
  })

  composerForm?.addEventListener('submit', (e) => {
    e.preventDefault()
    const title = (fcTitle?.value || '').trim()
    const body = (fcBody?.value || '').trim()
    if (!title || !body) return
    const ch = fcChannel?.value || 'General'
    const tags = (fcTags?.value || '')
      .split(',')
      .map((s) => s.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean)
    let poll: Poll | undefined
    if (fcAddPoll?.checked && fcPollQ?.value.trim()) {
      const opts = (fcPollOpts?.value || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4)
      if (opts.length >= 2)
        poll = {
          q: fcPollQ.value.trim(),
          options: opts.map((label) => ({ label, votes: 0 }))
        }
    }
    const created: Thread = {
      id: `th-${Date.now()}`,
      channel: ch,
      title,
      body,
      authorId: 'nina',
      anon: Boolean(fcAnon?.checked),
      time: 'Just now',
      tags,
      votes: 1,
      poll,
      replies: []
    }
    threads.unshift(created)
    votedThreads.add(created.id)
    composerForm.reset()
    if (fcPollBox) fcPollBox.hidden = true
    if (composerModal) composerModal.hidden = true
    persist()
    openThread(created.id)
    toast('Thread published')
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        lightbox.hidden = true
        return
      }
      if (composerModal && !composerModal.hidden) {
        composerModal.hidden = true
        return
      }
      if (memberPop && !memberPop.hidden) {
        hideMemberPop()
        return
      }
      if (view === 'thread') goIndex()
      return
    }
    const target = e.target as HTMLElement | null
    if (
      (e.metaKey || e.ctrlKey) &&
      e.key === 'Enter' &&
      target?.id === 'forum-reply-input'
    ) {
      target.closest('form')?.requestSubmit()
      return
    }
    const tag = target?.tagName || ''
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    )
      return
    const k = e.key.toLowerCase()
    if (k === 'n') {
      e.preventDefault()
      if (composerModal) composerModal.hidden = false
      fcTitle?.focus()
    } else if (k === '/') {
      e.preventDefault()
      searchInp?.focus()
    } else if (k === 'r' && view === 'thread') {
      e.preventDefault()
      document.getElementById('forum-reply-input')?.focus()
    } else if (view === 'index' && (k === 'j' || k === 'k')) {
      const list = getFiltered()
      if (!list.length) return
      focusIdx =
        k === 'j'
          ? Math.min(list.length - 1, focusIdx + 1)
          : Math.max(0, focusIdx - 1)
      renderIndex()
      threadList
        ?.querySelectorAll('.f-thread-row')
        [focusIdx]?.scrollIntoView({ block: 'nearest' })
    } else if (view === 'index' && e.key === 'Enter') {
      const list = getFiltered()
      if (list[focusIdx] && tag !== 'BUTTON' && tag !== 'A')
        openThread(list[focusIdx].id)
    }
  })

  window.addEventListener('resize', moveGlider, { passive: true })
  renderIndex()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initForum)
} else {
  initForum()
}
