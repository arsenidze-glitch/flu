import type { Metadata } from 'next'
import { ShopReviews } from '@/components/content/shop-reviews'

export const metadata: Metadata = { title: 'Відгуки про магазин', description: 'Що кажуть покупці flu.com.ua.' }

export default function Page() {
  return <ShopReviews />
}
