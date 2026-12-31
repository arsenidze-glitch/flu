'use client'

import { useState } from 'react'
import { BtnLink, Crumbs, Empty, Fold } from '@/components/ui/kit'
import { faq } from '@/data/content'
import { useT } from '@/lib/i18n'

export function FaqList() {
  const t = useT()
  const [q, setQ] = useState('')
  const groups = faq.map((g) => ({ ...g, items: g.items.filter((i) => i.join(' ').toLowerCase().includes(q.trim().toLowerCase())) })).filter((g) => g.items.length)
  return (
    <div className="wrap">
      <Crumbs items={[['Питання']]} />
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h1>{t('Питання та відповіді')}</h1><input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('Знайти відповідь')} placeholder={t('Знайти відповідь')} className="field max-w-sm" /></div>
      {groups.map((g) => <section key={g.group} className="grid gap-3 border-t-2 border-foreground py-6 lg:grid-cols-[20rem_1fr]"><h2>{t(g.group)}</h2><div>{g.items.map(([a, b]) => <Fold key={a} title={<span className="text-lg">{a}</span>} open={!!q}><p className="max-w-3xl text-base leading-relaxed">{b}</p></Fold>)}</div></section>)}
      {!groups.length && <Empty title="Нічого не знайшли" text="Поставте питання фармацевту — відповімо протягом дня."><BtnLink href="/contacts">{t('Написати нам')}</BtnLink></Empty>}
    </div>
  )
}
