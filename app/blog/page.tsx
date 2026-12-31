import type { Metadata } from 'next'
import { BlogList } from '@/components/content/blog-list'

export const metadata: Metadata = { title: 'Поради', description: 'Статті фармацевтів про аптечку, прилади, вітаміни та догляд.' }

export default function Page() {
  return <BlogList />
}
