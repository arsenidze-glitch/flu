import type { MetadataRoute } from 'next'
import { articles, promotions } from '@/data/content'
import { brands, categories, products } from '@/lib/catalog'
import { site } from '@/lib/config'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '', '/catalog', '/brands', '/promotions', '/new', '/sale', '/blog', '/about', '/contacts', '/delivery', '/warranty', '/reviews', '/faq',
    ...categories.flatMap((c) => [`/catalog/${c.slug}`, ...c.subs.map((s) => `/catalog/${c.slug}/${s.slug}`)]),
    ...products.map((p) => `/product/${p.slug}`),
    ...brands.map((b) => `/brands/${b.slug}`),
    ...promotions.map((p) => `/promotions/${p.slug}`),
    ...articles.map((a) => `/blog/${a.slug}`),
  ].map((path) => ({ url: site.url + path }))
}
