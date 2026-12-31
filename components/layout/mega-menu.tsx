'use client'

import { ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { brandName, categories, money, scoped } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function MegaMenu({ onClose }: { onClose: () => void }) {
  const [active, setActive] = useState(categories[0])
  const t = useT()
  const items = scoped({ cat: active.slug })
  const deal = items.find((p) => p.old) ?? items[0]
  const brandSlugs = [...new Set(items.map((p) => p.brand))]
  return (
    <>
      <button type="button" aria-label={t('Закрити')} tabIndex={-1} onClick={onClose} className="fixed inset-0 top-20 -z-10 hidden cursor-default bg-foreground/50 lg:block" />
      <div id="mega" className="absolute inset-x-0 top-full hidden border-b bg-background shadow-xl lg:block">
        <div className="wrap grid max-h-[calc(100dvh-6rem)] grid-cols-[17rem_1fr] overflow-y-auto xl:grid-cols-[17rem_1fr_17rem]">
          <ul className="border-r py-4 pr-3">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/catalog/${c.slug}`} onClick={onClose} onMouseEnter={() => setActive(c)} onFocus={() => setActive(c)} className={cn('flex h-12 items-center gap-3 rounded-lg px-2 font-medium', active.slug === c.slug && 'bg-secondary text-primary')}>
                  <Image src={c.image} alt="" width={36} height={36} className="pack size-9" />
                  <span className="flex-1">{t(c.name)}</span>
                  <ChevronRight className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="p-6">
            <div className="mb-4 flex items-baseline justify-between">
              <Link href={`/catalog/${active.slug}`} onClick={onClose} className="font-heading text-2xl font-extrabold hover:text-primary">{t(active.name)}</Link>
              <span className="text-sm text-muted-foreground">{t('Товарів')}: {items.length}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-6 2xl:grid-cols-3">
              {active.subs.map((s) => {
                const list = scoped({ cat: active.slug, sub: s.slug })
                return (
                  <div key={s.slug} className="flex gap-3">
                    <Link href={`/catalog/${active.slug}/${s.slug}`} onClick={onClose} tabIndex={-1} aria-hidden="true" className="size-20 shrink-0 rounded-lg bg-muted p-1.5">
                      <Image src={s.image} alt="" width={80} height={80} className="pack" />
                    </Link>
                    <div className="min-w-0">
                      <Link href={`/catalog/${active.slug}/${s.slug}`} onClick={onClose} className="font-semibold hover:text-primary">{t(s.name)}</Link>
                      <ul className="mt-1 text-sm text-muted-foreground">
                        {[...new Map(list.map((p) => [p.type, p])).values()].slice(0, 3).map((p) => (
                          <li key={p.id} className="truncate"><Link href={`/search?q=${encodeURIComponent(p.type)}`} onClick={onClose} className="hover:text-primary hover:underline">{p.type}</Link></li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-6 flex flex-wrap gap-2 border-t pt-4">
              {brandSlugs.map((b) => (
                <Link key={b} href={`/catalog/${active.slug}?brand=${b}`} onClick={onClose} className="rounded-full border px-3 py-1 text-sm hover:border-primary hover:text-primary">{brandName(b)}</Link>
              ))}
            </div>
          </div>
          {deal && (
            <Link href={`/product/${deal.slug}`} onClick={onClose} className="my-6 hidden flex-col rounded-xl bg-accent p-5 text-accent-foreground xl:flex">
              <span className="font-heading text-xl font-extrabold">{t(deal.old ? 'Вигідно зараз' : 'Радимо')}</span>
              <Image src={deal.image} alt="" width={220} height={220} className="pack m-auto" />
              <span className="line-clamp-2 text-sm">{deal.name}</span>
              <span className="mt-1 font-heading text-2xl font-extrabold">{money(deal.price)}</span>
            </Link>
          )}
        </div>
      </div>
    </>
  )
}
