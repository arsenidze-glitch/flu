'use client'

import { X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ForYou } from '@/components/home/personal'
import { Btn, BtnLink, Check, Crumbs, Empty, Rating, Skeleton } from '@/components/ui/kit'
import { brandName, byIds, categories, defaultOpts, money } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Capsule } from './actions'
import { CardGrid } from './product-card'
import { StockLine, stockText } from './stock'

export function Favorites() {
  const t = useT()
  const hydrated = useUi((s) => s.hydrated)
  const items = byIds(useShop((s) => s.fav))
  const [cat, setCat] = useState<string | null>(null)
  const cats = categories.filter((c) => items.some((p) => p.cat === c.slug))
  const available = items.filter((p) => p.stock !== 'out')
  return (
    <div className="flex flex-col gap-12">
      <div className="wrap">
        <Crumbs items={[['Обране']]} />
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1>{t('Обране')} {items.length > 0 && <span className="text-muted-foreground">{items.length}</span>}</h1>{available.length > 0 && <Btn onClick={() => { available.forEach((p) => useShop.getState().add(p.id, defaultOpts(p))); useUi.getState().set({ cartOpen: true }) }}>{t('Усе в кошик')} · {money(available.reduce((s, p) => s + p.price, 0))}</Btn>}</div>
        {!hydrated ? <Skeleton className="h-80" /> : !items.length ? <Empty title="Тут поки порожньо" text="Натисніть на серце в картці, щоб зберегти товар."><BtnLink href="/catalog">{t('До каталогу')}</BtnLink></Empty> : (
          <>
            {cats.length > 1 && <div className="mb-5 flex flex-wrap gap-2">{cats.map((c) => <button key={c.slug} type="button" aria-pressed={cat === c.slug} onClick={() => setCat(cat === c.slug ? null : c.slug)} className={cn('h-9 rounded-full border px-4 text-sm font-medium', cat === c.slug && 'border-primary bg-primary text-primary-foreground')}>{t(c.name)}</button>)}</div>}
            <CardGrid items={items.filter((p) => !cat || !cats.some((c) => c.slug === cat) || p.cat === cat)} />
          </>
        )}
      </div>
      {hydrated && !items.length && <ForYou />}
    </div>
  )
}

export function Compare() {
  const t = useT()
  const hydrated = useUi((s) => s.hydrated)
  const items = byIds(useShop((s) => s.compare))
  const [diff, setDiff] = useState(false)
  const keys = [...new Set(items.flatMap((p) => p.specs.map((s) => s[0])))]
  const rows = [
    ['Наявність', ...items.map((p) => t(stockText[p.stock]))],
    ...keys.map((k) => [k, ...items.map((p) => (k === 'Бренд' ? brandName(p.brand) : (p.specs.find((s) => s[0] === k)?.[1] ?? '—')))]),
    ['Варіанти', ...items.map((p) => p.axes.map((a) => a.values.map((v) => t(v.label)).join(', ')).join('; ') || '—')],
  ]
  const isDiff = (r: string[]) => new Set(r.slice(1)).size > 1
  const shown = diff ? rows.filter(isDiff) : rows
  return (
    <div className="wrap">
      <Crumbs items={[['Порівняння']]} />
      <div className="mb-5 flex flex-wrap items-center gap-x-8 gap-y-2"><h1>{t('Порівняння')}</h1>{items.length > 1 && <Check checked={diff} onChange={(e) => setDiff(e.target.checked)}>{t('Лише відмінності')}</Check>}{items.length > 0 && <Btn tone="ghost" size="sm" onClick={() => useShop.getState().set({ compare: [] })}>{t('Очистити')}</Btn>}</div>
      {!hydrated ? <Skeleton className="h-80" /> : !items.length ? <Empty title="Немає що порівнювати" text="Додайте два або більше товарів: ми підсвітимо відмінності."><BtnLink href="/catalog/devices">{t('Порівняти медтехніку')}</BtnLink></Empty> : (
        <div tabIndex={0} role="region" aria-label={t('Порівняння')} className="relative overflow-x-auto overscroll-x-contain">
          <table className="w-full table-fixed border-separate border-spacing-0" style={{ minWidth: `${7 + items.length * 11}rem` }}>
            <thead><tr>
              <th scope="col" className="sticky left-0 z-10 w-28 bg-background p-0 lg:w-52"><span className="sr-only">{t('Характеристика')}</span></th>
              {items.map((p) => (
                <th key={p.id} scope="col" className="px-2 pb-4 text-left align-top font-normal">
                  <div className="flex h-full flex-col gap-2">
                    <div className="relative rounded-lg bg-muted p-3"><Image src={p.image} alt="" width={180} height={180} className="pack mx-auto" /><button type="button" aria-label={`${t('Прибрати')}: ${p.name}`} onClick={() => useShop.getState().toggleCompare(p.id)} className="absolute top-1 right-1 grid size-10 place-items-center rounded-full hover:bg-background"><X className="size-5" /></button></div>
                    <Link href={`/product/${p.slug}`} className="line-clamp-3 min-h-16 text-[15px] leading-snug hover:text-primary">{p.name}</Link>
                    <Rating value={p.rating} count={p.reviews} /><StockLine stock={p.stock} /><Capsule p={p} opts={defaultOpts(p)} />
                  </div>
                </th>
              ))}
            </tr></thead>
            <tbody>{shown.map((r) => <tr key={r[0]} className={cn(isDiff(r) && 'bg-accent/25')}><th scope="row" className="sticky left-0 z-10 border-t bg-background py-3 pr-2 text-left text-sm font-normal text-muted-foreground">{t(r[0])}</th>{r.slice(1).map((v, i) => <td key={i} className="border-t px-2 py-3 align-top text-[15px]">{t(v)}</td>)}</tr>)}</tbody>
          </table>
          {!shown.length && <p className="py-6">{t('Характеристики повністю збігаються.')}</p>}
        </div>
      )}
    </div>
  )
}
