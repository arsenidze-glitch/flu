'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Crumbs } from '@/components/ui/kit'
import { articles } from '@/data/content'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function BlogList() {
  const t = useT()
  const [topic, setTopic] = useState<string | null>(null)
  const list = articles.filter((a) => !topic || a.topic === topic)
  return (
    <div className="wrap">
      <Crumbs items={[['Поради']]} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1>{t('Поради без паніки')}</h1>
        <div className="flex flex-wrap gap-2">{[null, ...new Set(articles.map((a) => a.topic))].map((x) => <button key={x ?? 'all'} type="button" aria-pressed={topic === x} onClick={() => setTopic(x)} className={cn('h-9 rounded-full border px-4 text-sm font-medium', topic === x ? 'border-primary bg-primary text-primary-foreground' : 'hover:border-primary')}>{t(x ?? 'Усі теми')}</button>)}</div>
      </div>
      <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((a, i) => (
          <article key={a.slug} className={cn('group relative flex flex-col gap-3', i === 0 && !topic && 'sm:col-span-2 sm:row-span-2')}>
            <Image src={a.image} alt="" width={900} height={600} className={cn('w-full rounded-xl object-cover', i === 0 && !topic ? 'min-h-64 flex-1' : 'aspect-[4/3]')} priority={i === 0} />
            <p className="text-sm text-muted-foreground">{t(a.topic)} · {a.date} · {a.minutes} {t('хв')}</p>
            <h2 className={cn(i === 0 && !topic ? 'text-3xl md:text-4xl' : 'text-xl md:text-xl')}><Link href={`/blog/${a.slug}`} className="after:absolute after:inset-0 group-hover:text-primary">{a.title}</Link></h2>
            <p>{a.lead}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
