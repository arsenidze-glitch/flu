'use client'

import Image from 'next/image'
import { useState } from 'react'
import { ProductCard } from '@/components/product/product-card'
import { symptoms } from '@/data/content'
import { byTypes } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function SymptomPicker({ initial }: { initial?: string }) {
  const t = useT()
  const [id, setId] = useState(symptoms.find((s) => s.id === initial)?.id ?? symptoms[0].id)
  const i = symptoms.findIndex((s) => s.id === id)
  const s = symptoms[i]
  return (
    <section id="symptoms" className="wrap scroll-mt-24">
      <h2 className="mb-5">{t('Що турбує?')}</h2>
      <div role="tablist" aria-label={t('Що турбує?')} className="no-bar relative flex overflow-x-auto" onKeyDown={(e) => {
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!step) return
        const next = (i + step + symptoms.length) % symptoms.length
        setId(symptoms[next].id)
        ;(e.currentTarget.children[next] as HTMLElement).focus()
      }}>
        {symptoms.map((x, n) => (
          <button key={x.id} id={`sym-${x.id}`} role="tab" type="button" aria-selected={x.id === id} aria-controls="sym-panel" tabIndex={x.id === id ? 0 : -1} onClick={() => setId(x.id)} className="group/tab relative min-w-28 flex-1 pb-2 text-left -outline-offset-2">
            <span className={cn('font-heading text-lg font-extrabold whitespace-nowrap transition-colors sm:text-xl', x.id === id ? 'text-destructive' : 'group-hover/tab:text-primary')}>{t(x.name)}</span>
            <span className="ruler mt-2 block h-3 text-foreground/40" />
            <span className={cn('block h-3 transition-colors duration-300', n <= i ? 'bg-destructive' : 'bg-secondary', n === 0 && 'rounded-l-full', (n === i || n === symptoms.length - 1) && 'rounded-r-full')} />
          </button>
        ))}
      </div>
      <div id="sym-panel" role="tabpanel" aria-labelledby={`sym-${id}`} className="mt-4 grid gap-5 lg:grid-cols-[19rem_1fr]">
        <div className="flex gap-4 rounded-xl bg-muted p-4 lg:flex-col">
          <Image src="/scenes/pharmacist.webp" alt="" width={300} height={220} className="size-20 rounded-lg object-cover lg:h-44 lg:w-full lg:object-[50%_20%]" />
          <div className="flex flex-col gap-3"><h3>{t('Радить фармацевт')}</h3><p>{t(s.advice)}</p><p className="font-semibold text-destructive">{t(s.doctor)}</p></div>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 lg:gap-x-5">{byTypes(s.types).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </div>
    </section>
  )
}
