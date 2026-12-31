import type { Metadata } from 'next'
import { DocPage } from '@/components/content/doc-page'
import { warranty } from '@/data/pages'

export const metadata: Metadata = { title: warranty.title, description: warranty.lead }

export default function Page() {
  return <DocPage doc={warranty} />
}
