import type { Metadata } from 'next'
import { Favorites } from '@/components/product/saved-views'

export const metadata: Metadata = { title: 'Обране', robots: { index: false } }

export default function Page() {
  return <Favorites />
}
