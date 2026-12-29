import { beforeEach, describe, expect, it } from 'bun:test'

import {
  classifyTransition,
  extractMorphKeyFromPath,
  resolveMorphTargets
} from './transitions.ts'

function createFakeDom(
  railHrefs: string[] = [
    '/',
    '/forum',
    '/chat',
    '/hangouts',
    '/blog',
    '/social',
    '/events',
    '/marketplace',
    '/wiki'
  ],
  sidebarHrefs: string[] = []
) {
  const railLinks = railHrefs.map((href) => ({
    href: `http://localhost:3000${href}`
  }))
  const sidebarLinks = sidebarHrefs.map((href) => ({
    href: `http://localhost:3000${href}`
  }))

  ;(globalThis as Record<string, unknown>).location = new URL(
    'http://localhost:3000/'
  )
  ;(globalThis as Record<string, unknown>).document = {
    querySelectorAll(selector: string) {
      if (selector === '#rail a[href]') {
        return railLinks
      }
      return []
    },
    getElementById(id: string) {
      if (id === 'window-sidebar' && sidebarLinks.length > 0) {
        return {
          querySelectorAll(selector: string) {
            if (selector === 'a[href]') {
              return sidebarLinks
            }
            return []
          }
        }
      }
      return null
    }
  }
  ;(globalThis as Record<string, unknown>).window = {
    navigation: {
      currentEntry: { index: 2 }
    }
  }
}

describe('extractMorphKeyFromPath', () => {
  it('extracts scoped keys for supported detail routes', () => {
    expect(extractMorphKeyFromPath('/forum/t-1480')).toBe('forum:t-1480')
    expect(extractMorphKeyFromPath('/blog/my-post/')).toBe('blog:my-post')
    expect(extractMorphKeyFromPath('/marketplace/item/desk-lamp')).toBe(
      'market:desk-lamp'
    )
    expect(extractMorphKeyFromPath('/events/ev-42')).toBe('event:ev-42')
    expect(extractMorphKeyFromPath('/social/post/p%201')).toBe('social:p 1')
  })

  it('ignores non-detail routes and tab routes', () => {
    expect(extractMorphKeyFromPath('/forum')).toBeUndefined()
    expect(extractMorphKeyFromPath('/events/week')).toBeUndefined()
    expect(extractMorphKeyFromPath('/events/month')).toBeUndefined()
    expect(extractMorphKeyFromPath('/events/map')).toBeUndefined()
    expect(extractMorphKeyFromPath('/wiki/page/home')).toBeUndefined()
  })
})

describe('resolveMorphTargets', () => {
  it('returns scoped morph targets for drill-in and drill-out', () => {
    const blogList = new URL('http://localhost:3000/blog')
    const blogArticle = new URL('http://localhost:3000/blog/hello-world')
    const inTargets = resolveMorphTargets(blogList, blogArticle, 'drill-in')

    expect(inTargets).toEqual([
      {
        attr: 'data-vt-media',
        key: 'blog:hello-world',
        name: 'vt-media-blog-hello-world',
        className: 'vt-morph-media'
      },
      {
        attr: 'data-vt-title',
        key: 'blog:hello-world',
        name: 'vt-title-blog-hello-world',
        className: 'vt-morph-title'
      }
    ])

    const outTargets = resolveMorphTargets(blogArticle, blogList, 'drill-out')
    expect(outTargets).toEqual(inTargets)
  })

  it('returns title-only for forum and avatar-only for social', () => {
    const forumTargets = resolveMorphTargets(
      new URL('http://localhost:3000/forum'),
      new URL('http://localhost:3000/forum/t-1480'),
      'drill-in'
    )
    expect(forumTargets.map((t) => t.className)).toEqual(['vt-morph-title'])

    const socialTargets = resolveMorphTargets(
      new URL('http://localhost:3000/social'),
      new URL('http://localhost:3000/social/post/p-9'),
      'drill-in'
    )
    expect(socialTargets.map((t) => t.className)).toEqual(['vt-morph-avatar'])
  })

  it('returns empty for non-drill transition types', () => {
    expect(
      resolveMorphTargets(
        new URL('http://localhost:3000/blog'),
        new URL('http://localhost:3000/blog/hello'),
        'crossfade'
      )
    ).toEqual([])
  })
})

describe('classifyTransition', () => {
  beforeEach(() => {
    createFakeDom(undefined, ['/chat/general', '/chat/design', '/chat/dev'])
  })

  it('classifies same-path query changes as filter-swap', () => {
    expect(
      classifyTransition(
        new URL('http://localhost:3000/blog'),
        new URL('http://localhost:3000/blog?filter=Design')
      )
    ).toBe('filter-swap')
  })

  it('classifies /themes as sheet-in and sheet-out', () => {
    expect(
      classifyTransition(
        new URL('http://localhost:3000/forum'),
        new URL('http://localhost:3000/themes')
      )
    ).toBe('sheet-in')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/themes'),
        new URL('http://localhost:3000/forum')
      )
    ).toBe('sheet-out')
  })

  it('classifies outer rail switches by rail order', () => {
    expect(
      classifyTransition(
        new URL('http://localhost:3000/forum'),
        new URL('http://localhost:3000/blog')
      )
    ).toBe('app-down')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/blog'),
        new URL('http://localhost:3000/forum')
      )
    ).toBe('app-up')
  })

  it('classifies sibling tabs directionally', () => {
    expect(
      classifyTransition(
        new URL('http://localhost:3000/events'),
        new URL('http://localhost:3000/events/month')
      )
    ).toBe('tab-forward')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/events/month'),
        new URL('http://localhost:3000/events/week')
      )
    ).toBe('tab-back')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/marketplace'),
        new URL('http://localhost:3000/marketplace/saved')
      )
    ).toBe('tab-forward')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/social/saved'),
        new URL('http://localhost:3000/social')
      )
    ).toBe('tab-back')
  })

  it('classifies wiki subpage read/edit/history tabs', () => {
    expect(
      classifyTransition(
        new URL('http://localhost:3000/wiki/page/intro'),
        new URL('http://localhost:3000/wiki/page/intro/edit')
      )
    ).toBe('tab-forward')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/wiki/page/intro/history'),
        new URL('http://localhost:3000/wiki/page/intro')
      )
    ).toBe('tab-back')
  })

  it('classifies chat room switches by sidebar position', () => {
    expect(
      classifyTransition(
        new URL('http://localhost:3000/chat/general'),
        new URL('http://localhost:3000/chat/dev')
      )
    ).toBe('room-forward')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/chat/dev'),
        new URL('http://localhost:3000/chat/general')
      )
    ).toBe('room-back')
  })

  it('classifies master-detail depth changes and traverse fallback', () => {
    expect(
      classifyTransition(
        new URL('http://localhost:3000/forum'),
        new URL('http://localhost:3000/forum/t-1480')
      )
    ).toBe('drill-in')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/forum/t-1480'),
        new URL('http://localhost:3000/forum')
      )
    ).toBe('drill-out')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/forum/t-1'),
        new URL('http://localhost:3000/forum/t-2'),
        { navigationType: 'traverse', destination: { index: 1 } }
      )
    ).toBe('drill-out')
    expect(
      classifyTransition(
        new URL('http://localhost:3000/forum/t-1'),
        new URL('http://localhost:3000/forum/t-2')
      )
    ).toBe('crossfade')
  })
})
