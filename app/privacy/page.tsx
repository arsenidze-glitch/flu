import type { Metadata } from 'next'
import { DocPage } from '@/components/content/doc-page'
import { privacy } from '@/data/pages'

export const metadata: Metadata = { title: privacy.title, description: privacy.lead }

export default function Page() {
  return <DocPage doc={privacy} />
}
