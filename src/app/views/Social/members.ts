import type { SocialMember } from './types.ts'

export const CURRENT_USER_ID = 'nina'

export const MEMBERS: Record<string, SocialMember> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    banner:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=75',
    online: true,
    following: true,
    bio: 'Type systems, quiet interfaces, and afternoon drafting room light.',
    location: 'San Francisco',
    joined: 'Mar 2024',
    followers: 418,
    followingCount: 92,
    website: 'mayalin.design'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Maintainer',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    banner:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=75',
    online: true,
    following: true,
    bio: 'CSS architecture, rendering engines, and fast defaults that age well.',
    location: 'London',
    joined: 'Jan 2024',
    followers: 604,
    followingCount: 141,
    website: 'dokafor.dev'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editorial',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    banner:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=75',
    online: true,
    illustrated: true,
    following: false,
    bio: 'Curating the weekly Blog digest, slow reads, and community salons.',
    location: 'Kyoto',
    joined: 'May 2024',
    followers: 356,
    followingCount: 78
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Steward',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    banner:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=75',
    online: false,
    following: true,
    bio: 'Community handbooks, architecture walks, and medium-format film rolls.',
    location: 'Lyon',
    joined: 'Feb 2024',
    followers: 512,
    followingCount: 118
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Themes',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    banner:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=75',
    online: true,
    illustrated: true,
    following: false,
    bio: 'Palette math, contrast budgets, and 59 themes and counting.',
    location: 'Copenhagen',
    joined: 'Apr 2024',
    followers: 489,
    followingCount: 64
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'You',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    banner:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=75',
    online: true,
    following: true,
    bio: 'Building calm software for curious teams.',
    location: 'Seattle',
    joined: 'Jan 2024',
    followers: 294,
    followingCount: 83
  }
}

export const MEMBER_LIST = Object.values(MEMBERS)

export const ONLINE_MEMBER_IDS = [
  'maya',
  'daniel',
  'hana',
  'tomas',
  'nina'
]
