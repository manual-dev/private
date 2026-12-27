import type { BlogAuthor } from './types.ts'

export const CURRENT_USER_ID = 'nina'

export const AUTHORS: Record<string, BlogAuthor> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    bio: 'Writing about surface contrast, dark and light theme calibration, and calm reading interfaces.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Browser rendering internals, compositor animations, and keeping interactive apps fast.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editor',
    bio: 'Shaping product stories, release posts, and photography across the community.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illustrated: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Type & Systems',
    bio: 'Typography rhythm, accessible contrast scales, and shared CSS token contracts.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend Engineer',
    bio: 'Theme architecture, syntax-well polarity, and testing UIs across 59 palettes.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illustrated: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Product Lead',
    bio: 'Publishing product notes, community updates, and practical engineering write-ups.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

