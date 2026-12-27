import type { ChatMedia, SlashCommand } from '../types.ts'

export const SLASH_COMMANDS: SlashCommand[] = [
  { cmd: '/poll', label: 'New poll', desc: 'Open a quick team vote in this stream' },
  { cmd: '/decision', label: 'Log decision', desc: 'Highlight the next message as a team decision' },
  { cmd: '/code', label: 'Code snippet', desc: 'Insert a fenced inline code block' },
  { cmd: '/photo', label: 'Share frame', desc: 'Attach a sample studio reference image' },
  { cmd: '/shrug', label: 'Shrug', desc: 'Append ¯\\_(ツ)_/¯ to your draft' }
]

export const SAMPLE_PHOTOS: ChatMedia[] = [
  {
    url: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1200&q=82',
    alt: 'Warm sunlit living room with timber shadows',
    caption: 'Warm sunlit interior — Espresso & Cream reference'
  },
  {
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82',
    alt: 'Minimalist concrete and glass residence',
    caption: 'Architectural neutral — Broadsheet & Porcelain reference'
  },
  {
    url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82',
    alt: 'Laptop desk setup in natural daylight',
    caption: 'Daylight check on matte display'
  }
]
