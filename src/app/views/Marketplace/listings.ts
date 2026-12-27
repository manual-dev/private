import { SAFE_PICKUP_SPOTS } from './meta.ts'
import type { BagItem, Listing } from './types.ts'

export const LISTING_IMAGES = {
  keyboard:
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1100&q=82',
  keyboardAlt:
    'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1100&q=82',
  headphones:
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1100&q=82',
  camera:
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1100&q=82',
  cameraAlt:
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1100&q=82',
  synth:
    'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82',
  monitor:
    'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1100&q=82',
  lamp: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=82',
  zine: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1100&q=82',
  game: 'https://images.unsplash.com/photo-1672872476232-da16b45c9001?auto=format&fit=crop&w=1100&q=82',
  type: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1100&q=82',
  tape: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1100&q=82',
  film: 'https://images.unsplash.com/photo-1495121553079-4c61bcce1894?auto=format&fit=crop&w=1100&q=82',
  deskBox:
    'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1100&q=82'
}

export const SEED_LISTINGS: Listing[] = [
  {
    id: 'mk-1',
    title: 'HHKB Professional Hybrid Type-S (Charcoal, Blank)',
    mode: 'sale',
    category: 'keyboards',
    priceUsd: 215,
    typicalLowUsd: 230,
    typicalHighUsd: 275,
    obo: true,
    condition: 'like-new',
    fulfillment: ['pickup', 'shipping'],
    city: 'Lisbon',
    pickupSpot: SAFE_PICKUP_SPOTS.Lisbon,
    sellerId: 'maya',
    postedAt: '2026-12-23T14:20:00Z',
    year: 2024,
    usage: 'Light studio use (~8 months)',
    flaws:
      'Faint thumb shine on left side of the spacebar; otherwise spotless.',
    included: [
      'Original box & manual',
      'Braided coiled USB-C cable',
      'Factory rubber mat pad'
    ],
    provenance:
      'Bought new from PFU Europe; stabilizers gently lubed with Tribosys 3203.',
    images: [LISTING_IMAGES.keyboard, LISTING_IMAGES.keyboardAlt],
    description:
      'Whisper-quiet Topre domes tuned for late-night writing rooms. Only moving it on because I settled on a split ergo layout for travel.',
    qa: [
      {
        id: 'qa-1',
        by: 'Tomas Lind',
        text: 'Does Bluetooth pair cleanly with Linux/Wayland without drop-outs?',
        time: '2h ago'
      },
      {
        id: 'qa-2',
        by: 'Maya Lin',
        text: 'Yes, tested daily on Fedora and macOS across four host slots.',
        time: '1h ago',
        isSeller: true
      }
    ]
  },
  {
    id: 'mk-2',
    title: 'Ashes of Neon — DRM-Free Offline Edition',
    mode: 'digital',
    category: 'software',
    priceUsd: 16,
    originalPriceUsd: 25,
    typicalLowUsd: 18,
    typicalHighUsd: 25,
    condition: 'drm-free',
    fulfillment: ['digital'],
    sellerId: 'daniel',
    postedAt: '2026-12-23T11:00:00Z',
    year: 2026,
    usage: 'Instant offline download (2.4 GB)',
    flaws:
      'No cloud save daemon included — stores plain save files locally.',
    included: [
      'macOS, Linux & Windows offline installers',
      'Original synth soundtrack (FLAC)',
      'Digital artbook PDF'
    ],
    provenance:
      'Published directly by Kurogane Interactive · verified 45fps handheld.',
    license: 'Lifetime personal offline license · zero launcher',
    checksum: 'sha256:8f4e91c0...b2a7d1',
    images: [LISTING_IMAGES.game],
    description:
      'All-time low release week edition. Atmospheric tactical noir built for low-power displays and zero-telemetry local play.',
    qa: [
      {
        id: 'qa-3',
        by: 'Claire Moreau',
        text: 'Will future patch installers stay in my library without expiring?',
        time: '4h ago'
      }
    ]
  },
  {
    id: 'mk-3',
    title: 'Fujifilm X100V Silver + Weather Filter Kit',
    mode: 'sale',
    category: 'cameras',
    priceUsd: 1180,
    typicalLowUsd: 1220,
    typicalHighUsd: 1450,
    obo: true,
    condition: 'like-new',
    fulfillment: ['pickup', 'shipping'],
    city: 'Tokyo',
    pickupSpot: SAFE_PICKUP_SPOTS.Tokyo,
    sellerId: 'hana',
    postedAt: '2026-12-22T20:10:00Z',
    year: 2023,
    usage: 'Shutter count: 4,200',
    flaws: 'Tiny pin-sized brassing mark next to the tripod socket.',
    included: [
      'Haoge square lens hood',
      'B+W weather-sealing UV filter',
      '2x NP-W126S batteries & rope strap'
    ],
    provenance:
      'Single owner from Map Camera Shinjuku; sensor & EVF clean.',
    images: [LISTING_IMAGES.camera, LISTING_IMAGES.cameraAlt],
    description:
      'Kept in a padded sling for evening street photography. Selling simply to fund a medium-format darkroom enlarger.',
    qa: []
  },
  {
    id: 'mk-4',
    title: 'BenQ PD2725U 27" 4K Matte Designer Monitor',
    mode: 'sale',
    category: 'displays',
    priceUsd: 420,
    typicalLowUsd: 450,
    typicalHighUsd: 560,
    condition: 'like-new',
    fulfillment: ['pickup'],
    city: 'Tbilisi',
    pickupSpot: SAFE_PICKUP_SPOTS.Tbilisi,
    sellerId: 'nina',
    postedAt: '2026-12-22T15:00:00Z',
    year: 2024,
    usage: '1,180 panel hours · zero dead pixels',
    flaws: 'Minor scuff on the underside of the cable cover flap.',
    included: [
      'Factory calibration sheet',
      'Thunderbolt 3 cable (65W PD)',
      'Hotkey Puck G2 & original stand'
    ],
    provenance:
      'Used exclusively for low-brightness color & daylight theme testing.',
    images: [LISTING_IMAGES.monitor],
    description:
      'Crisp matte anti-glare coating that handles both warm espresso dark modes and sunlit Broadsheet paper themes effortlessly. Local pickup only so you can inspect the panel live.',
    qa: []
  },
  {
    id: 'mk-5',
    title: 'Sony MDR-7506 Studio Monitor Headphones',
    mode: 'sale',
    category: 'audio',
    priceUsd: 68,
    typicalLowUsd: 65,
    typicalHighUsd: 92,
    condition: 'good',
    fulfillment: ['pickup', 'shipping'],
    city: 'London',
    pickupSpot: SAFE_PICKUP_SPOTS.London,
    sellerId: 'claire',
    postedAt: '2026-12-22T09:40:00Z',
    year: 2021,
    usage: 'Regular editing use (~2 yrs)',
    flaws:
      'Hairline paint wear on left gimbal screw; fresh earpads installed.',
    included: [
      'Yaxi velvet earpads (installed)',
      'Original 1/4" screw adapter',
      'Soft travel pouch'
    ],
    provenance:
      'Classic foldable studio workhorse; coiled cable strain relief intact.',
    images: [LISTING_IMAGES.headphones],
    description:
      'Reliable neutral monitoring pair with upgraded velvet pads for long listening sessions. Tested across both channels before listing.',
    qa: []
  },
  {
    id: 'mk-6',
    title: 'OP-1 Original (Rev. 2) Portable Synth & Sampler',
    mode: 'sale',
    category: 'audio',
    priceUsd: 690,
    typicalLowUsd: 650,
    typicalHighUsd: 820,
    obo: true,
    condition: 'good',
    fulfillment: ['pickup', 'shipping'],
    city: 'New York',
    pickupSpot: SAFE_PICKUP_SPOTS['New York'],
    sellerId: 'tomas',
    postedAt: '2026-12-21T18:30:00Z',
    year: 2020,
    usage: 'Desk-bound, battery holds 12h+',
    flaws:
      'Slight yellowing on the ochre encoder cap; OLED display has zero burn-in.',
    included: [
      'Analog Cases hard shell',
      'Decksaver smoked cover',
      'Original USB-mini charging cable'
    ],
    provenance: 'Firmware 246 installed; all keys bounce evenly.',
    tradeFor:
      'Open to partial trade for a stereo tape delay or 27" matte display.',
    images: [LISTING_IMAGES.synth],
    description:
      'Beloved four-track sketchpad that travelled nowhere outside my apartment. Includes protective hard case and cover so it ships safely.',
    qa: []
  },
  {
    id: 'mk-7',
    title: 'Artemide Tolomeo Mini Desk Lamp (Aluminum)',
    mode: 'sale',
    category: 'desk',
    priceUsd: 165,
    typicalLowUsd: 185,
    typicalHighUsd: 245,
    condition: 'good',
    fulfillment: ['pickup', 'shipping'],
    city: 'Berlin',
    pickupSpot: SAFE_PICKUP_SPOTS.Berlin,
    sellerId: 'daniel',
    postedAt: '2026-12-21T11:15:00Z',
    year: 2019,
    usage: 'Home office lamp',
    flaws: 'Short superficial scratch on the weighted base rim.',
    included: ['2700K warm high-CRI LED bulb', 'EU Type-C plug'],
    provenance:
      'Original spring-balance aluminum arm; holds tension solidly.',
    images: [LISTING_IMAGES.lamp],
    description:
      'Iconic balanced task lamp throwing calm indirect light across paper notes and mechanical keyboards.',
    qa: []
  },
  {
    id: 'mk-8',
    title: 'Swiss Grid & Risograph Zine Lot (9 Small-Press Issues)',
    mode: 'sale',
    category: 'print',
    priceUsd: 38,
    typicalLowUsd: 40,
    typicalHighUsd: 65,
    condition: 'mint',
    fulfillment: ['pickup', 'shipping'],
    city: 'New York',
    pickupSpot: SAFE_PICKUP_SPOTS['New York'],
    sellerId: 'tomas',
    postedAt: '2026-12-20T16:45:00Z',
    year: 2025,
    usage: 'Read once, stored flat',
    flaws: 'None — crisp corners, zero annotations.',
    included: [
      '9 numbered booklets (A5/B5)',
      'Acid-free archival sleeve'
    ],
    provenance:
      'Collected at Brooklyn Art Book Fair & Tempo print swaps.',
    images: [LISTING_IMAGES.zine],
    description:
      'Nine independent essays and layout experiments covering editorial grids, variable optical sizing, and calm web systems.',
    qa: []
  },
  {
    id: 'mk-9',
    title: 'Tempo Optical Type Specimen Pack (OTF + Source)',
    mode: 'digital',
    category: 'software',
    priceUsd: 24,
    typicalLowUsd: 24,
    typicalHighUsd: 38,
    condition: 'drm-free',
    fulfillment: ['digital'],
    sellerId: 'hana',
    postedAt: '2026-12-20T09:00:00Z',
    year: 2026,
    usage: 'Direct download (42 MB)',
    flaws: 'Cyrillic glyphs slated for v1.2 free update.',
    included: [
      'Variable serif & mono fonts',
      'Figma & CSS tokens',
      'Print specimen PDF'
    ],
    provenance: 'Independent foundry release by Hana Sato.',
    license: 'Commercial indie license (up to 5 seats)',
    checksum: 'sha256:31a8f7c4...9d0e22',
    images: [LISTING_IMAGES.type],
    description:
      'Optical-size reading specimens built specifically for dark espresso interfaces, crisp calendar numerals, and editorial blog layouts.',
    qa: []
  },
  {
    id: 'mk-10',
    title: 'Winter Tape Loops Vol. 3 — 24-bit FLAC Stems',
    mode: 'digital',
    category: 'software',
    priceUsd: 12,
    typicalLowUsd: 10,
    typicalHighUsd: 18,
    condition: 'drm-free',
    fulfillment: ['digital'],
    sellerId: 'nina',
    postedAt: '2026-12-19T19:30:00Z',
    year: 2026,
    usage: '48 lossless loops (680 MB)',
    flaws: 'Includes gentle analog cassette hiss by design.',
    included: [
      '48 WAV/FLAC loops',
      'Ableton & Octatrack slices',
      'Liner notes'
    ],
    provenance:
      'Recorded live during December listening sessions in Tbilisi.',
    license: 'CC-BY-4.0 royalty-free for personal & indie projects',
    checksum: 'sha256:6b2c0d19...e4f81a',
    images: [LISTING_IMAGES.tape],
    description:
      'Felted upright piano, rain on courtyard zinc, and warm cassette saturation ready for ambient sets, podcasts, or focus players.',
    qa: []
  },
  {
    id: 'mk-11',
    title: 'Olympus OM-1n 35mm Film Body + 50mm f/1.8',
    mode: 'trade',
    category: 'cameras',
    priceUsd: 0,
    condition: 'good',
    fulfillment: ['pickup', 'shipping'],
    city: 'Lisbon',
    pickupSpot: SAFE_PICKUP_SPOTS.Lisbon,
    sellerId: 'maya',
    postedAt: '2026-12-19T10:15:00Z',
    year: 1982,
    usage: 'CLA & fresh light seals (2025)',
    flaws:
      'Light brassing on bottom plate; meter runs accurately on 1.35V adapter.',
    included: [
      '50mm f/1.8 Zuiko MC lens',
      'MR-9 voltage adapter',
      'Leather wrist strap'
    ],
    provenance: 'Serviced by Oficina Analógica Lisbon last spring.',
    tradeFor:
      'Compact field recorder (Zoom H5 / Sony PCM) or small desktop synth.',
    images: [LISTING_IMAGES.film],
    description:
      'Mechanical all-metal classic with a huge bright viewfinder. Looking for a fair straight swap rather than cash.',
    qa: []
  },
  {
    id: 'mk-12',
    title: 'Spare Keycap Sets + USB-C Coiled Cable Box',
    mode: 'free',
    category: 'keyboards',
    priceUsd: 0,
    condition: 'good',
    fulfillment: ['pickup'],
    city: 'Tbilisi',
    pickupSpot: SAFE_PICKUP_SPOTS.Tbilisi,
    sellerId: 'nina',
    postedAt: '2026-12-18T14:00:00Z',
    year: 2025,
    usage: 'Leftovers from studio keyboard builds',
    flaws:
      'Partial Cherry/MT3 sets — great for 60% boards or macro pads.',
    included: [
      '2 partial PBT keycap trays',
      '1 matte beige USB-C cable',
      'Wire puller'
    ],
    provenance:
      'Community pass-it-on shelf — free to anyone who will put them to use.',
    images: [LISTING_IMAGES.deskBox],
    description:
      'Cleaning out the workshop shelf before year-end. Happy to leave it at the Fabrika courtyard table during the next salon.',
    qa: []
  },
  // Wanted (ISO) requests
  {
    id: 'iso-1',
    title: 'ISO: Matte 24"–27" 1440p/4K USB-C Display',
    mode: 'iso',
    category: 'displays',
    priceUsd: 380,
    condition: 'good',
    fulfillment: ['pickup', 'shipping'],
    city: 'Berlin',
    sellerId: 'daniel',
    postedAt: '2026-12-23T09:15:00Z',
    flaws:
      'Minor cosmetic casing scuffs totally fine — just zero dead pixels.',
    included: ['Power cable & stand preferred'],
    provenance:
      'Buying for a home coding setup; can pick up around Kreuzberg.',
    images: [LISTING_IMAGES.monitor],
    description:
      'Looking for an anti-glare monitor with single-cable USB-C power delivery (60W+). Flexible on brand — Dell UltraSharp, BenQ, or LG all welcome.',
    qa: []
  },
  {
    id: 'iso-2',
    title: 'ISO: Sony PCM-D100 or Clean Stereo Field Recorder',
    mode: 'iso',
    category: 'audio',
    priceUsd: 450,
    condition: 'good',
    fulfillment: ['pickup', 'shipping'],
    city: 'Tbilisi',
    sellerId: 'nina',
    postedAt: '2026-12-22T12:40:00Z',
    flaws: 'Missing windscreen okay; clean mic capsules essential.',
    included: ['Recorder + SD card preferred'],
    provenance: 'Cash or trade against tape packs & studio gear.',
    tradeFor:
      'Cash up to $450 or trade with BenQ PD2725U + difference.',
    images: [LISTING_IMAGES.tape],
    description:
      'Recording courtyard acoustics and rainy tram rides for Winter Tape Loops Vol. 4.',
    qa: []
  },
  {
    id: 'iso-3',
    title: 'ISO: Independent Web-Design & Type Zines (2020–2026)',
    mode: 'iso',
    category: 'print',
    priceUsd: 45,
    condition: 'good',
    fulfillment: ['pickup', 'shipping'],
    city: 'London',
    sellerId: 'claire',
    postedAt: '2026-12-21T08:10:00Z',
    flaws: 'Marginalia or dog-eared pages genuinely welcome.',
    included: ['Single issues or small bundles'],
    provenance:
      'Building a small shared reading shelf at the London meetup.',
    images: [LISTING_IMAGES.zine],
    description:
      'Hunting small-run print booklets about readable interfaces, sustainable web craft, and independent publishing.',
    qa: []
  },
  {
    id: 'iso-4',
    title: 'ISO: Quiet Tactile Switch Tester or Project Keyboard',
    mode: 'iso',
    category: 'keyboards',
    priceUsd: 45,
    condition: 'parts',
    fulfillment: ['pickup', 'shipping'],
    city: 'Tokyo',
    sellerId: 'hana',
    postedAt: '2026-12-19T22:00:00Z',
    flaws:
      'Broken PCB or missing stabilizers totally fine for modding.',
    included: ['Case + plate minimum'],
    provenance:
      'Weekend soldering practice & switch acoustics comparison.',
    images: [LISTING_IMAGES.keyboardAlt],
    description:
      'Looking for an inexpensive aluminum tray or switch tester to compare silent tactile switches.',
    qa: []
  }
]

export const DEFAULT_SAVED = ['mk-1', 'mk-3', 'mk-8']
export const DEFAULT_BAG: BagItem[] = [
  { listingId: 'mk-2', fulfillment: 'digital' }
]
export const DEFAULT_COMPARE: string[] = []

