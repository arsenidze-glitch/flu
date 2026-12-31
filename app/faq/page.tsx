import type { Metadata } from 'next'
import { FaqList } from '@/components/content/faq-list'
import { faq } from '@/data/content'

export const metadata: Metadata = { title: 'Питання та відповіді', description: 'Замовлення, доставка, оплата й повернення.' }

export default function Page() {
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.flatMap((g) => g.items).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <FaqList />
    </>
  )
}
