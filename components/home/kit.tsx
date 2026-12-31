'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Btn } from '@/components/ui/kit'
import { defaultOpts, money } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

export function Kit({ items }: { items: Product[] }) {
  const t = useT()
  const [on, setOn] = useState(() => items.map((p) => p.id))
  const chosen = items.filter((p) => on.includes(p.id))
  const total = chosen.reduce((s, p) => s + p.price, 0)
  return (
    <section className="wrap">
      <div className="grid overflow-hidden rounded-xl bg-primary text-primary-foreground lg:grid-cols-[1fr_1.7fr]">
        <div className="relative min-h-64"><Image src="/scenes/first-aid.webp" alt="" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" /></div>
        <div className="p-5 lg:p-8">
          <h2><T2>Домашня аптечка за одну хвилину</T2></h2>
          <p className="mt-1 mb-5 max-w-xl text-primary-foreground/85"><T2>Зніміть позначку з того, що вже є вдома. Решту покладемо в кошик.</T2></p>
          <div className="grid gap-x-6 sm:grid-cols-2">
            {items.map((p) => (
              <label key={p.id} className={cn('flex items-center gap-3 border-t border-primary-foreground/25 py-2', !on.includes(p.id) && 'opacity-60')}>
                <input type="checkbox" checked={on.includes(p.id)} onChange={() => setOn(on.includes(p.id) ? on.filter((x) => x !== p.id) : [...on, p.id])} className="size-5 shrink-0 accent-accent" />
                <Image src={p.image} alt="" width={44} height={44} className="rounded-md" />
                <span className="line-clamp-2 flex-1 text-sm leading-tight">{p.name}</span><b className="whitespace-nowrap">{money(p.price)}</b>
              </label>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Btn tone="lemon" size="lg" disabled={!chosen.length} onClick={() => { chosen.forEach((p) => useShop.getState().add(p.id, defaultOpts(p))); useUi.getState().set({ cartOpen: true }) }}>{t('Додати обране')}: {chosen.length}</Btn>
            <b className="font-heading text-3xl font-extrabold">{money(total)}</b>
          </div>
        </div>
      </div>
    </section>
  )
}

function T2({ children }: { children: string }) {
  return <>{useT()(children)}</>
}
