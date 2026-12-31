import type { Metadata } from 'next'
import { CheckoutView } from '@/components/checkout/checkout-view'

export const metadata: Metadata = { title: 'Кошик і оформлення', robots: { index: false } }

export default function Page() {
  return <CheckoutView />
}
