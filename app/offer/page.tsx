import type { Metadata } from 'next'
import { DocPage } from '@/components/content/doc-page'
import { offer } from '@/data/pages'

export const metadata: Metadata = { title: offer.title, description: offer.lead }

export default function Page() {
  return <DocPage doc={offer} />
}
