import type { ChatMember } from './types.ts'

export const CURRENT_USER_ID = 'nina'

export const MEMBERS: Record<string, ChatMember> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    presence: 'Active'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Maintainer',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    presence: 'Deep focus'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editorial',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    presence: 'Active',
    illustrated: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    presence: 'In a huddle'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Themes',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    presence: 'Away',
    illustrated: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Product',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    presence: 'Active'
  }
}

const CSS_SNIPPET = `.shell[data-preset="espresso"] {
  --bg: #0e0b09;
  --panel-bg: #15110e;
  --surface: #1e1815;
  --accent: #e59c4c;
}`

const SCROLL_SNIPPET = `.stream-scroll {
  scrollbar-gutter: stable;
}
@media (max-width: 860px) {
  .stream-scroll {
    scrollbar-gutter: auto;
  }
}`
