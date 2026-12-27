import type { EventPrefs, RsvpRecord, TempoEvent } from './types.ts'

export const PHOTOS = {
  room: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1200&q=82',
  desk: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82',
  lake: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=82',
  night:
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=82',
  arch: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82',
  stage:
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=82',
  meetup:
    'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=82',
  mic: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1200&q=82',
  workshop:
    'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=82',
  studio:
    'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=82',
  notes:
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=82',
  coffee:
    'https://images.unsplash.com/photo-1453928582365-b6ad33cbcf64?auto=format&fit=crop&w=1200&q=82'
}

export const SEED_EVENTS: TempoEvent[] = [
  {
    id: 'ev-1',
    title: 'Quiet UI Salon: Dark Surfaces & Night Reading',
    format: 'hybrid',
    topic: 'design',
    start: '2026-12-20T14:00:00Z',
    durationMin: 120,
    hostId: 'maya',
    city: 'Tbilisi',
    venue: 'Fabrika Courtyard Hall',
    address: 'E. Ninoshvili St 8, Tbilisi 0102',
    transit: '5 min walk from Marjanishvili Metro',
    lat: 41.7097,
    lng: 44.8037,
    venueTz: 'Asia/Tbilisi',
    platform: 'Tempo Live Room',
    streamUrl: 'https://meet.tempo.local/quiet-ui-salon',
    capacity: 60,
    goingCount: 48,
    privateCount: 11,
    listedGuests: ['maya', 'daniel', 'claire'],
    price: 'Free',
    access: ['step-free', 'captions', 'quiet-corner'],
    image: PHOTOS.room,
    desc: 'An unhurried evening comparing low-fatigue reading themes on OLED laptops and matte displays. In-person tea table in Tbilisi plus a live captioned stream.',
    runOfShow: [
      { offsetMin: 0, label: 'Doors, tea, and table setup' },
      { offsetMin: 25, label: 'Opening talk: retiring noisy chrome' },
      { offsetMin: 70, label: 'Side-by-side display lab & Q&A' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Daniel Okafor',
        text: 'Will we compare OLED black vs espresso at 30% brightness?',
        votes: 9,
        anon: false,
        createdAt: '2026-12-18T11:20:00Z'
      },
      {
        id: 'q2',
        by: 'Anonymous attendee',
        text: 'Is step-free ramp access via the courtyard entrance?',
        votes: 5,
        anon: true,
        createdAt: '2026-12-19T08:45:00Z'
      }
    ]
  },
  {
    id: 'ev-2',
    title: 'Live Office Hours: 120Hz Compositor Debugging',
    format: 'virtual',
    topic: 'engineering',
    start: '2026-12-20T15:30:00Z',
    durationMin: 60,
    hostId: 'daniel',
    platform: 'Tempo Live Room',
    streamUrl: 'https://meet.tempo.local/compositor-hours',
    capacity: 40,
    goingCount: 27,
    privateCount: 6,
    listedGuests: ['daniel', 'tomas'],
    price: 'Free',
    access: ['captions'],
    image: PHOTOS.desk,
    desc: 'Drop in with Chrome DevTools traces or stubborn CSS layout animations. Screen sharing is optional and audio-only participants are always welcome.',
    runOfShow: [
      { offsetMin: 0, label: 'Collect traces from chat' },
      { offsetMin: 10, label: 'Live profiling & transform fixes' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Tomas Lind',
        text: 'Can we look at grid-template-columns animation alternatives?',
        votes: 7,
        anon: false,
        createdAt: '2026-12-19T14:15:00Z'
      }
    ]
  },
  {
    id: 'ev-3',
    title: 'Morning Coffee & Sketchwalk',
    format: 'physical',
    topic: 'craft',
    start: '2026-12-21T09:00:00Z',
    durationMin: 120,
    hostId: 'claire',
    city: 'London',
    venue: 'Clerkenwell Green Bench',
    address: 'Clerkenwell Green, London EC1R 0EB',
    transit: 'Farringdon Station (Elizabeth Line)',
    lat: 51.5228,
    lng: -0.1045,
    venueTz: 'Europe/London',
    capacity: 22,
    goingCount: 16,
    privateCount: 4,
    listedGuests: ['claire', 'maya'],
    price: 'Free',
    access: ['step-free', 'quiet-corner'],
    image: PHOTOS.coffee,
    desc: 'Bring a pocket notebook, pen, or film camera for a slow two-hour loop sketching winter shadows and signage around Clerkenwell.',
    runOfShow: [
      { offsetMin: 0, label: 'Meet by the fountain with coffee' },
      { offsetMin: 15, label: 'Slow loop through St John Street' },
      { offsetMin: 100, label: 'Optional table flip-through' }
    ],
    qa: []
  },
  {
    id: 'ev-4',
    title: 'Typography Critique & Variable Fonts Workshop',
    format: 'virtual',
    topic: 'typography',
    start: '2026-12-22T17:00:00Z',
    durationMin: 90,
    hostId: 'hana',
    platform: 'Jitsi Meet',
    streamUrl: 'https://meet.tempo.local/variable-type',
    capacity: 30,
    goingCount: 30,
    privateCount: 9,
    listedGuests: ['hana', 'maya', 'claire'],
    price: 'Free',
    access: ['captions'],
    image: PHOTOS.workshop,
    desc: 'Hands-on optical sizing critique focusing on serif prose, tabular numerals for calendars, and crisp small-label contrast.',
    runOfShow: [
      { offsetMin: 0, label: 'Intro to optical size axes' },
      { offsetMin: 30, label: 'Live critiques of reader screens' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Anonymous attendee',
        text: 'Will notes be shared for anyone stuck on the waitlist?',
        votes: 14,
        anon: true,
        createdAt: '2026-12-19T18:00:00Z'
      }
    ]
  },
  {
    id: 'ev-5',
    title: 'Winter Light Architecture Walk',
    format: 'physical',
    topic: 'architecture',
    start: '2026-12-22T10:00:00Z',
    durationMin: 120,
    hostId: 'claire',
    city: 'Tbilisi',
    venue: 'Sololaki Corner Terrace',
    address: 'Lado Asatiani St 24, Tbilisi',
    transit: '10 min walk from Freedom Square',
    lat: 41.6897,
    lng: 44.8005,
    venueTz: 'Asia/Tbilisi',
    capacity: 20,
    goingCount: 14,
    privateCount: 3,
    listedGuests: ['claire', 'nina'],
    price: 'Free',
    access: ['quiet-corner'],
    image: PHOTOS.arch,
    desc: 'Afternoon study of carved timber balconies, limestone facades, and low December sunlight across Old Tbilisi courtyards.',
    runOfShow: [
      { offsetMin: 0, label: 'Gather & hand out route cards' },
      { offsetMin: 90, label: 'Tea stop at Sololaki courtyard' }
    ],
    qa: []
  },
  {
    id: 'ev-6',
    title: 'Year-End Print & Zine Swap',
    format: 'physical',
    topic: 'community',
    start: '2026-12-23T22:00:00Z',
    durationMin: 150,
    hostId: 'tomas',
    city: 'New York',
    venue: 'DUMBO Reading Loft',
    address: '55 Water St, Brooklyn, NY 11201',
    transit: 'F Train to York Street',
    lat: 40.7033,
    lng: -73.9881,
    venueTz: 'America/New_York',
    capacity: 45,
    goingCount: 31,
    privateCount: 7,
    listedGuests: ['tomas', 'daniel'],
    price: 'Free',
    access: ['step-free', 'child-friendly'],
    image: PHOTOS.meetup,
    desc: 'Bring extra risograph prints, booklets, or favorite essays to trade. Long tables, warm cider, and zero name-tag networking pressure.',
    runOfShow: [
      { offsetMin: 0, label: 'Lay out tables & browse' },
      { offsetMin: 60, label: 'Five-minute maker show & tell' }
    ],
    qa: []
  },
  {
    id: 'ev-7',
    title: 'Ambient Listening Session: Winter Tape Loops',
    format: 'virtual',
    topic: 'audio',
    start: '2026-12-25T19:00:00Z',
    durationMin: 120,
    hostId: 'nina',
    platform: 'Tempo Audio Room',
    streamUrl: 'https://meet.tempo.local/winter-loops',
    capacity: 0,
    goingCount: 54,
    privateCount: 19,
    listedGuests: ['nina', 'hana', 'maya'],
    price: 'Free',
    access: ['captions', 'quiet-corner'],
    image: PHOTOS.mic,
    desc: 'Cameras off, low-bitrate friendly live audio stream featuring gentle piano loops, field recordings, and quiet text chat.',
    runOfShow: [
      { offsetMin: 0, label: 'Set 1 · Cassette rain & felted piano' },
      { offsetMin: 60, label: 'Set 2 · Open community picks' }
    ],
    qa: []
  },
  {
    id: 'ev-8',
    title: 'Small Web Systems Meetup: Local-first Apps',
    format: 'hybrid',
    topic: 'engineering',
    start: '2026-12-27T16:00:00Z',
    durationMin: 150,
    hostId: 'daniel',
    city: 'Berlin',
    venue: 'Kreuzberg Project Space',
    address: 'Oranienstraße 45, 10969 Berlin',
    transit: 'U8 Kottbusser Tor',
    lat: 52.5015,
    lng: 13.4184,
    venueTz: 'Europe/Berlin',
    capacity: 80,
    goingCount: 62,
    privateCount: 15,
    listedGuests: ['daniel', 'tomas', 'claire'],
    price: '€12 / Free online',
    access: ['step-free', 'captions'],
    image: PHOTOS.stage,
    desc: 'Two concise demos on offline sync engines and zero-telemetry user preferences, followed by an open hallway conversation.',
    runOfShow: [
      { offsetMin: 0, label: 'Check-in & espresso' },
      {
        offsetMin: 30,
        label: 'Talk 1: Browser storage without tears'
      },
      {
        offsetMin: 80,
        label: 'Talk 2: Privacy-first community cards'
      }
    ],
    qa: []
  },
  {
    id: 'ev-9',
    title: 'Color Contrast & Daylight Theme Clinic',
    format: 'virtual',
    topic: 'design',
    start: '2026-12-29T13:00:00Z',
    durationMin: 75,
    hostId: 'hana',
    platform: 'Tempo Live Room',
    streamUrl: 'https://meet.tempo.local/daylight-clinic',
    capacity: 45,
    goingCount: 29,
    privateCount: 8,
    listedGuests: ['hana', 'nina'],
    price: 'Free',
    access: ['captions'],
    image: PHOTOS.studio,
    desc: 'Testing warm paper themes like Vellum and Matcha directly outdoors on laptop displays so muted text never disappears in sunlight.',
    runOfShow: [
      { offsetMin: 0, label: 'Quick luminance calibration' },
      { offsetMin: 20, label: 'Theme reviews & token tweaks' }
    ],
    qa: []
  },
  {
    id: 'ev-10',
    title: 'Midnight Ramen & Photo Walk',
    format: 'physical',
    topic: 'craft',
    start: '2026-12-30T11:00:00Z',
    durationMin: 150,
    hostId: 'hana',
    city: 'Tokyo',
    venue: 'Shinjuku East Plaza',
    address: '3-38-1 Shinjuku, Tokyo 160-0022',
    transit: 'JR Shinjuku East Exit',
    lat: 35.6938,
    lng: 139.7034,
    venueTz: 'Asia/Tokyo',
    capacity: 16,
    goingCount: 13,
    privateCount: 5,
    listedGuests: ['hana', 'tomas'],
    price: 'Free (pay own meal)',
    access: ['quiet-corner'],
    image: PHOTOS.night,
    desc: 'Late-evening street color walk hunting neon reflections against wet asphalt, finishing at a small standing ramen counter.',
    runOfShow: [
      { offsetMin: 0, label: 'Meet under the East Exit awning' },
      { offsetMin: 95, label: 'Ramen stop & card reviews' }
    ],
    qa: []
  },
  {
    id: 'ev-11',
    title: '2027 Tempo Community Roadmap Townhall',
    format: 'hybrid',
    topic: 'community',
    start: '2027-01-02T15:00:00Z',
    durationMin: 120,
    hostId: 'maya',
    city: 'Lisbon',
    venue: 'Príncipe Real Library Annex',
    address: 'Praça do Príncipe Real 14, Lisbon',
    transit: 'Metro Rato (Yellow Line)',
    lat: 38.7161,
    lng: -9.1489,
    venueTz: 'Europe/Lisbon',
    capacity: 150,
    goingCount: 94,
    privateCount: 28,
    listedGuests: ['maya', 'nina', 'daniel', 'claire'],
    price: 'Free',
    access: [
      'step-free',
      'captions',
      'quiet-corner',
      'child-friendly'
    ],
    image: PHOTOS.lake,
    desc: 'Open planning conversation across forum, chat, blog, and events. Anonymous questions accepted ahead of time with live written summary.',
    runOfShow: [
      { offsetMin: 0, label: '2026 recap & lessons learned' },
      {
        offsetMin: 35,
        label: 'Privacy model: compact cards vs profiles'
      },
      { offsetMin: 75, label: 'Open Q&A and next milestones' }
    ],
    qa: [
      {
        id: 'q1',
        by: 'Anonymous attendee',
        text: 'Can we make member directory opt-out the permanent default?',
        votes: 21,
        anon: true,
        createdAt: '2026-12-17T09:10:00Z'
      }
    ]
  },
  {
    id: 'ev-12',
    title: 'Post-mortem: Retiring Static Noise Overlays',
    format: 'virtual',
    topic: 'design',
    start: '2026-12-14T16:00:00Z',
    durationMin: 60,
    hostId: 'maya',
    platform: 'Tempo Live Room',
    streamUrl: 'https://meet.tempo.local/noise-postmortem',
    capacity: 60,
    goingCount: 41,
    privateCount: 12,
    listedGuests: ['maya', 'hana'],
    price: 'Free',
    access: ['captions'],
    image: PHOTOS.notes,
    desc: 'Past session reviewing why removing SVG film grain textures immediately improved text crispness and battery life across every theme.',
    runOfShow: [
      { offsetMin: 0, label: 'Before/after readability tests' },
      { offsetMin: 35, label: 'GPU layer notes & Q&A' }
    ],
    qa: []
  }
]

export const DEFAULT_RSVPS: Record<string, RsvpRecord> = {
  'ev-1': {
    status: 'going',
    plusOne: 0,
    showCard: true,
    note: 'Bringing a matte monitor to compare Espresso & Broadsheet.',
    reminder: true
  },
  'ev-2': {
    status: 'going',
    plusOne: 0,
    showCard: false,
    note: 'Joining audio-only for the grid-template trace review.',
    reminder: true
  }
}

export const DEFAULT_SAVED = ['ev-4', 'ev-7', 'ev-11']

export const DEFAULT_PREFS: EventPrefs = {
  tz: 'local',
  weekStart: 1,
  hourFmt: '24',
  showCard: true,
  showCity: false,
  anonQa: true
}
