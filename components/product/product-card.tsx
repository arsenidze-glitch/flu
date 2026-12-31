'use client'

import { Eye } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Rating } from '@/components/ui/kit'
import { brandName, defaultOpts, money, resolve, sceneOf } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useUi } from '@/lib/store'
import type { Opts, Product } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Capsule, CompareButton, FavButton } from './actions'
import { StockLine } from './stock'

export function Labels({ p, className }: { p: Product; className?: string }) {
  const t = useT()
  const tag = 'rounded-md px-1.5 py-0.5 text-sm leading-5 font-bold'
  return (
    <span className={cn('flex flex-wrap gap-1', className)}>
      {p.old && <span className={cn(tag, 'bg-destructive text-destructive-foreground')}>−{Math.round((1 - p.price / p.old) * 100)}%</span>}
      {p.rx && <span className={cn(tag, 'bg-foreground text-background')}>{t('Рецепт')}</span>}
      {p.hit && <span className={cn(tag, 'bg-accent text-accent-foreground')}>{t('Хіт')}</span>}
      {p.isNew && <span className={cn(tag, 'bg-primary text-primary-foreground')}>{t('Нове')}</span>}
    </span>
  )
}

export function MiniOptions({ p, opts, onChange }: { p: Product; opts: Opts; onChange: (o: Opts) => void }) {
  const t = useT()
  const axis = p.axes[0]
  if (!axis) return null
  if (axis.view === 'select' || axis.values.length > 5)
    return (
      <select aria-label={t(axis.name)} value={opts[axis.id]} onChange={(e) => onChange({ ...opts, [axis.id]: e.target.value })} className="h-8 rounded-md border border-input bg-background px-2 text-sm">
        {axis.values.map((v) => <option key={v.id} value={v.id} disabled={v.stock === 'out'}>{t(axis.name)}: {v.label}</option>)}
      </select>
    )
  return (
    <div role="group" aria-label={t(axis.name)} className="flex flex-wrap gap-1">
      {axis.values.map((v) => (
        <button key={v.id} type="button" title={v.label} aria-label={v.label} aria-pressed={opts[axis.id] === v.id} onClick={() => onChange({ ...opts, [axis.id]: v.id })} className={cn('h-8 rounded-md border px-1.5 text-sm transition-colors', v.image && 'w-8 px-0', opts[axis.id] === v.id ? 'border-foreground bg-foreground text-background' : 'border-border hover:border-primary', v.image && 'bg-background', v.stock === 'out' && 'opacity-40')}>
          {v.image ? <Image src={v.image} alt="" width={30} height={30} /> : t(v.label)}
        </button>
      ))}
    </div>
  )
}

export function ProductCard({ p, view = 'grid', priority }: { p: Product; view?: 'grid' | 'list'; priority?: boolean }) {
  const t = useT()
  const [opts, setOpts] = useState(() => defaultOpts(p))
  const now = resolve(p, opts)
  const out = now.stock === 'out'
  const href = `/product/${p.slug}`

  const media = (
    <div className={cn('group/img relative overflow-hidden rounded-lg bg-muted', view === 'list' ? 'w-32 shrink-0 self-start sm:w-48' : 'aspect-square')}>
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block aspect-square">
        <Image src={now.image} alt="" width={320} height={320} priority={priority} className={cn('pack size-full p-4 transition duration-300 group-hover/img:scale-105', out && 'opacity-50 grayscale')} />
        <Image src={sceneOf(p)} alt="" fill sizes="320px" className="object-cover opacity-0 transition-opacity delay-150 duration-300 group-hover/img:opacity-100 motion-reduce:hidden max-lg:hidden" />
      </Link>
      <Labels p={p} className="absolute top-2 left-2 max-w-[60%]" />
      <div className="absolute top-1 right-1 flex flex-col">
        <FavButton id={p.id} />
        <CompareButton id={p.id} className="hidden sm:grid" />
        <button type="button" aria-label={`${t('Швидкий перегляд')}: ${p.name}`} title={t('Швидкий перегляд')} onClick={() => useUi.getState().set({ quick: p.id })} className="hidden size-10 place-items-center rounded-full transition hover:bg-background hover:text-primary focus-visible:opacity-100 lg:grid lg:opacity-0 lg:group-hover/img:opacity-100"><Eye className="size-5" /></button>
      </div>
    </div>
  )
  const title = (
    <>
      <div className="flex items-center justify-between gap-2 text-sm">
        <Link href={`/brands/${p.brand}`} className="truncate font-semibold hover:text-primary">{brandName(p.brand)}</Link>
        <Rating value={p.rating} count={p.reviews} />
      </div>
      <Link href={href} className={cn('line-clamp-3 leading-snug hover:text-primary', view === 'grid' && 'sm:line-clamp-2')}>{p.name}</Link>
    </>
  )
  const oldPrice = (
    <p className="h-5 text-sm">
      {now.old && !out && <><s className="text-muted-foreground">{money(now.old)}</s> <span className="font-semibold text-destructive">−{money(now.old - now.price)}</span></>}
    </p>
  )

  if (view === 'list')
    return (
      <article className="flex gap-4 border-b py-4">
        {media}
        <div className="flex min-w-0 flex-1 flex-col gap-4 md:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {title}
            <ul className="hidden list-inside list-disc text-sm text-muted-foreground sm:block">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
            <MiniOptions p={p} opts={opts} onChange={setOpts} />
            <span className="text-sm text-muted-foreground">{t('Артикул')} {p.sku}</span>
          </div>
          <div className="flex flex-col gap-1 md:w-52"><StockLine stock={now.stock} />{oldPrice}<Capsule p={p} opts={opts} /></div>
        </div>
      </article>
    )

  return (
    <article className="flex h-full min-w-0 flex-col gap-2">
      {media}
      <div className="flex flex-1 flex-col gap-1.5">
        {title}
        <p className="hidden truncate text-sm text-muted-foreground sm:block">{p.highlights[0]} · {p.form}</p>
        <div className="mt-auto flex flex-col gap-1.5 pt-1">
          <MiniOptions p={p} opts={opts} onChange={setOpts} />
          <StockLine stock={now.stock} />
          {oldPrice}
          <Capsule p={p} opts={opts} />
        </div>
      </div>
    </article>
  )
}

export function CardGrid({ items, className }: { items: Product[]; className?: string }) {
  return <div className={cn('grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 xl:grid-cols-5 2xl:grid-cols-6', className)}>{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}

export function CardRail({ items, label }: { items: Product[]; label: string }) {
  const t = useT()
  return (
    <div tabIndex={0} role="region" aria-label={t(label)} className="no-bar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:px-0">
      {items.map((p) => <div key={p.id} className="w-44 shrink-0 snap-start scroll-ml-4 sm:w-56"><ProductCard p={p} /></div>)}
    </div>
  )
}

/** Compact horizontal row used in ranked lists, kits and recommendations. */
export function ProductRow({ p, children }: { p: Product; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={`/product/${p.slug}`} className="size-16 shrink-0 rounded-lg bg-muted p-1.5"><Image src={p.image} alt="" width={64} height={64} className="pack" /></Link>
      <div className="min-w-0 flex-1">
        <Link href={`/product/${p.slug}`} className="line-clamp-2 text-[15px] leading-snug hover:text-primary">{p.name}</Link>
        <span className="font-semibold">{money(p.price)}</span>{p.old && <s className="ml-2 text-sm text-muted-foreground">{money(p.old)}</s>}
      </div>
      {children}
    </div>
  )
}
