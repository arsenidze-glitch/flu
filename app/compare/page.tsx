import type { Metadata } from 'next'
import { Compare } from '@/components/product/saved-views'

export const metadata: Metadata = { title: 'Порівняння товарів', robots: { index: false } }

export default function Page() {
  return <Compare />
}
