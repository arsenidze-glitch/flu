import type { Metadata } from 'next'
import { Result } from '@/components/checkout/result'

export const metadata: Metadata = { title: 'Замовлення прийнято', robots: { index: false } }

export default function Page() {
  return <Result ok />
}
