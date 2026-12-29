import { BlogLayout } from './layout.tsx'

export const route = '/blog'

export async function BlogView() {
  return <BlogLayout mode='index' />
}

export default BlogView
