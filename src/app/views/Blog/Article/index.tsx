import { getContext } from '#context'

import { BlogLayout } from '../layout.tsx'

export const route = '/blog/:slug'

export async function BlogArticleView() {
  const slug = getContext().params.slug ?? ''
  return (
    <BlogLayout
      mode='article'
      slug={slug}
    />
  )
}

export default BlogArticleView
