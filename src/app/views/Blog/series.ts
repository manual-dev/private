import type { BlogSeries } from './types.ts'

export const INITIAL_SERIES: BlogSeries[] = [
  {
    id: 'surface-craft',
    title: 'Surface Craft',
    description:
      'Dark rooms, light paper themes, and disciplined accent color.',
    postIds: ['b-1', 'b-4', 'b-3']
  },
  {
    id: 'fast-ui',
    title: 'Fast Interfaces',
    description:
      'Compositor motion, lightweight DOM updates, and zero-jank layouts.',
    postIds: ['b-2', 'b-6']
  },
  {
    id: 'practical-design',
    title: 'Practical Design',
    description:
      'Typography, code blocks, and stripping features nobody uses.',
    postIds: ['b-5', 'b-7']
  }
]

