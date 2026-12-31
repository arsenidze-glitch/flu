'use client'

import { ArrowLeft, Clock, Search, TrendingUp, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { StockLine } from '@/components/product/stock'
import { byTypes, money, suggest } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { popular } from '@/lib/popular'
import { useShop } from '@/lib/store'
import { cn } from '@/lib/utils'

export function SearchBox({ onFocus }: { onFocus?: () => void }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const t = useT()
  const { searches, remember, set } = useShop()
  const result = suggest(q)
  const typed = q.trim().length > 1

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', out)
    return () => document.removeEventListener('pointerdown', out)
  }, [open])

  const go = (text: string) => {
    if (!text.trim()) return
    remember(text)
    setQ(text)
    setOpen(false)
    input.current?.blur()
    router.push(`/search?q=${encodeURIComponent(text.trim())}`)
  }
  const chip = 'inline-flex h-9 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm hover:bg-accent hover:text-accent-foreground'

  return (
    <div ref={root} className={cn('min-w-0 flex-1 lg:relative', open && 'max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:flex max-lg:flex-col max-lg:bg-background')} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); go(q) }} className={cn('flex items-center rounded-full bg-background', open && 'max-lg:m-3 max-lg:border-2 max-lg:border-primary')}>
        {open && <button type="button" aria-label={t('Назад')} onClick={() => setOpen(false)} className="grid size-10 place-items-center lg:hidden"><ArrowLeft className="size-5" /></button>}
        <input
          ref={input}
          type="search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => { setOpen(true); onFocus?.() }}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault() }}
          placeholder={t('Назва, діюча речовина або симптом')}
          aria-label={t('Пошук товарів')}
          className="h-10 min-w-0 flex-1 bg-transparent pl-4 text-base outline-none placeholder:text-muted-foreground lg:text-[15px] [&::-webkit-search-cancel-button]:hidden"
        />
        {q && <button type="button" aria-label={t('Очистити')} onClick={() => { setQ(''); input.current?.focus() }} className="grid size-9 place-items-center text-muted-foreground"><X className="size-4" /></button>}
        <button type="submit" aria-label={t('Знайти')} className="grid h-10 w-11 shrink-0 place-items-center rounded-full text-primary hover:bg-secondary"><Search className="size-5" /></button>
      </form>
      {open && (
        <div className="flex-1 overflow-y-auto bg-background p-4 lg:absolute lg:inset-x-0 lg:top-[calc(100%+0.75rem)] lg:max-h-[75dvh] lg:rounded-xl lg:border lg:shadow-xl">
          {!typed ? (
            <div className="flex flex-col gap-5">
              {searches.length > 0 && (
                <section>
                  <div className="mb-2 flex justify-between text-sm"><b>{t('Ви шукали')}</b><button type="button" onClick={() => set({ searches: [] })} className="text-primary hover:underline">{t('Очистити')}</button></div>
                  <div className="flex flex-wrap gap-2">{searches.map((s) => <button key={s} type="button" onClick={() => go(s)} className={chip}><Clock className="size-4" />{s}</button>)}</div>
                </section>
              )}
              <section>
                <b className="mb-2 block text-sm">{t('Часто шукають')}</b>
                <div className="flex flex-wrap gap-2">{popular.map((s) => <button key={s} type="button" onClick={() => go(s)} className={chip}><TrendingUp className="size-4" />{s}</button>)}</div>
              </section>
              <Hits items={byTypes(['Вітамін D3', 'Термометр безконтактний', 'Спрей назальний з морською водою'])} title={t('Популярне зараз')} />
            </div>
          ) : result.total === 0 && !result.categories.length && !result.brands.length ? (
            <div className="py-6 text-center">
              <p className="font-semibold">{t('Нічого не знайшли')}</p>
              <p className="text-sm text-muted-foreground">{t('Перевірте написання або введіть діючу речовину.')}</p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-[13rem_1fr]">
              <div className="flex flex-col gap-1">
                {result.categories.map((c) => (
                  <Link key={c.href} href={c.href} onClick={() => remember(q)} className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-secondary">
                    <Image src={c.image} alt="" width={36} height={36} className="pack size-9" />
                    <span className="text-sm leading-tight font-medium">{t(c.name)}{c.parent && <span className="block font-normal text-muted-foreground">{t(c.parent)}</span>}</span>
                  </Link>
                ))}
                {result.brands.map((b) => <Link key={b.slug} href={`/brands/${b.slug}`} className="rounded-lg p-2 text-sm hover:bg-secondary"><b>{b.name}</b> <span className="text-muted-foreground">{t('бренд')}</span></Link>)}
              </div>
              <div>
                <Hits items={result.products} onPick={() => remember(q)} />
                {result.total > 0 && <button type="button" onClick={() => go(q)} className="mt-2 h-11 w-full rounded-full bg-secondary font-semibold text-primary hover:bg-border">{t('Усі результати')}: {result.total}</button>}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Hits({ items, title, onPick }: { items: ReturnType<typeof byTypes>; title?: string; onPick?: () => void }) {
  return (
    <section>
      {title && <b className="mb-1 block text-sm">{title}</b>}
      <ul>
        {items.map((p) => (
          <li key={p.id}>
            <Link href={`/product/${p.slug}`} onClick={onPick} className="flex items-center gap-3 rounded-lg p-1.5 hover:bg-secondary">
              <span className="size-14 shrink-0 rounded-lg bg-muted p-1"><Image src={p.image} alt="" width={56} height={56} className="pack" /></span>
              <span className="min-w-0 flex-1 text-sm leading-tight"><span className="line-clamp-2">{p.name}</span><StockLine stock={p.stock} className="mt-0.5" /></span>
              <span className="text-right font-semibold whitespace-nowrap">{money(p.price)}{p.old && <s className="block text-sm font-normal text-muted-foreground">{money(p.old)}</s>}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
