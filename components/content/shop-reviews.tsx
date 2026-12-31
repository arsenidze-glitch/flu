'use client'

import { useState } from 'react'
import { ReviewForm } from '@/components/product/reviews'
import { Btn, Crumbs, Rating } from '@/components/ui/kit'
import { shopReviews } from '@/data/content'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function ShopReviews() {
  const t = useT()
  const [form, setForm] = useState(false)
  const [own, setOwn] = useState<typeof shopReviews>([])
  const all = [...own, ...shopReviews]
  const avg = all.reduce((s, r) => s + r.rating, 0) / all.length
  return (
    <div className="wrap">
      <Crumbs items={[['Відгуки про магазин']]} />
      <div className="mb-8 flex flex-wrap items-center gap-x-8 gap-y-4"><h1>{t('Відгуки про магазин')}</h1><Rating value={avg} count={all.length} className="text-lg" /><Btn className="sm:ml-auto" onClick={() => setForm(true)}>{t('Залишити відгук')}</Btn></div>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {all.map((r, i) => <li key={r.name + r.text} className={cn('mb-4 break-inside-avoid rounded-xl p-6', i % 5 === 0 ? 'bg-accent text-accent-foreground' : 'bg-muted')}><Rating value={r.rating} /><p className={cn('my-3 leading-snug', i % 5 === 0 ? 'font-heading text-2xl font-extrabold' : 'text-lg')}>{r.text}</p><p className="text-sm">{r.name}{r.city && `, ${t(r.city)}`} · {r.date}</p></li>)}
      </ul>
      {form && <ReviewForm onClose={() => setForm(false)} onSend={(r) => setOwn([{ ...r, city: '', date: t('щойно') }, ...own])} />}
    </div>
  )
}
