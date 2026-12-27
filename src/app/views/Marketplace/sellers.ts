import type { Seller } from './types.ts'

export const SELLERS: Record<string, Seller> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    city: 'Lisbon',
    responseTime: 'Usually ~1h',
    completed: 14,
    mutual: 6,
    verified: true,
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    bio: 'Rotating through calm desk hardware, mechanical boards, and 35mm film bodies.'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    city: 'Berlin',
    responseTime: 'Usually ~2h',
    completed: 9,
    mutual: 4,
    verified: true,
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    bio: 'Building offline-first software and keeping repairable hardware in circulation.'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    city: 'Tokyo',
    responseTime: 'Usually ~3h',
    completed: 19,
    mutual: 5,
    verified: true,
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true,
    bio: 'Camera gear, variable type specimens, and carefully kept studio optics.'
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    city: 'London',
    responseTime: 'Usually ~1h',
    completed: 11,
    mutual: 3,
    verified: true,
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    bio: 'Auditing reference audio gear and collecting small-press architecture books.'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    city: 'New York',
    responseTime: 'Usually ~4h',
    completed: 7,
    mutual: 2,
    verified: true,
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true,
    bio: 'Trading pocket synthesizers, risograph prints, and CSS typography zines.'
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    city: 'Tbilisi',
    responseTime: 'Usually ~30m',
    completed: 22,
    mutual: 9,
    verified: true,
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    bio: 'Curating listening rooms, tape loop libraries, and matte studio monitors.'
  }
}

