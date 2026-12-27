import type { Member } from './types.ts'

export const MEMBERS: Record<string, Member> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    city: 'Lisbon',
    tz: 'Europe/Lisbon',
    bio: 'Working on low-fatigue reading interfaces and calm color systems.',
    mutual: 6,
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    city: 'Berlin',
    tz: 'Europe/Berlin',
    bio: 'Browser layout performance, local-first sync, and crisp tooling.',
    mutual: 4,
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    city: 'Tokyo',
    tz: 'Asia/Tokyo',
    bio: 'Variable typography, optical balance, and night photography.',
    mutual: 5,
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    city: 'London',
    tz: 'Europe/London',
    bio: 'Print architecture, accessibility audits, and quiet coffee walks.',
    mutual: 3,
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    city: 'New York',
    tz: 'America/New_York',
    bio: 'Independent zines, CSS grid geometry, and camera gear.',
    mutual: 2,
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    city: 'Tbilisi',
    tz: 'Asia/Tbilisi',
    bio: 'Curating Tempo community gatherings and listening rooms.',
    mutual: 9,
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}
