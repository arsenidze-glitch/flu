'use client'

import { ChevronLeft, ChevronRight, Grid2x2, Grid3x3, List, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ProductCard } from '@/components/product/product-card'
import { stockText } from '@/components/product/stock'
import { Btn, Check, Empty, Fold, Modal, Rating } from '@/components/ui/kit'
import { brandName, categories, plural, scoped, type Scope } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

const groups: { key: string; name: string; get: (p: Product) => string; label?: (v: string) => string; search?: boolean }[] = [
  { key: 'brand', name: 'Виробник', get: (p) => p.brand, label: brandName, search: true },
  { key: 'form', name: 'Форма', get: (p) => p.form, search: true },
  { key: 'stock', name: 'Наявність', get: (p) => p.stock, label: (v) => stockText[v as Product['stock']] },
  { key: 'for', name: 'Для кого', get: (p) => p.audience },
  { key: 'country', name: 'Країна', get: (p) => p.country },
  { key: 'cat', name: 'Розділ', get: (p) => p.cat, label: (v) => categories.find((c) => c.slug === v)!.name },
]
const flags: { key: string; name: string; test: (p: Product) => boolean }[] = [
  { key: 'sale', name: 'Зі знижкою', test: (p) => !!p.old },
  { key: 'hit', name: 'Хіти', test: (p) => !!p.hit },
  { key: 'new', name: 'Новинки', test: (p) => !!p.isNew },
  { key: 'otc', name: 'Без рецепта', test: (p) => !p.rx },
]
const sorts: [string, string, (a: Product, b: Product) => number][] = [
  ['popular', 'Спочатку популярні', (a, b) => b.reviews - a.reviews],
  ['cheap', 'Від дешевих до дорогих', (a, b) => a.price - b.price],
  ['pricey', 'Від дорогих до дешевих', (a, b) => b.price - a.price],
  ['rating', 'За рейтингом', (a, b) => b.rating - a.rating],
  ['sale', 'За розміром знижки', (a, b) => (b.old ? b.old / b.price : 1) - (a.old ? a.old / a.price : 1)],
]

export function CatalogView({ scope }: { scope: Scope }) {
  const t = useT()
  const params = useSearchParams()
  const top = useRef<HTMLDivElement>(null)
  const [panel, setPanel] = useState<'filter' | 'sort' | null>(null)
  const [extra, setExtra] = useState(0)
  const key = JSON.stringify(scope)
  const base = useMemo(() => scoped(JSON.parse(key)), [key])

  const list = (k: string) => params.get(k)?.split(',').filter(Boolean) ?? []
  const lo = Number(params.get('min')) || 0
  const hi = Number(params.get('max')) || Infinity
  const minRating = Number(params.get('rating')) || 0
  const sort = params.get('sort') ?? (scope.q ? '' : 'popular')
  const view = params.get('view') ?? 'grid'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const size = view === 'dense' ? 24 : view === 'list' ? 12 : 20

  const update = (patch: Record<string, string | null>, keepPage = false) => {
    const next = new URLSearchParams(params.toString())
    if (!keepPage) next.delete('page')
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k)
    setExtra(0)
    window.history.replaceState(null, '', `?${next}`)
  }
  const toggle = (k: string, v: string) => {
    const cur = list(k)
    update({ [k]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(',') || null })
  }
  const passes = (p: Product, skip?: string) =>
    groups.every((g) => g.key === skip || !list(g.key).length || list(g.key).includes(g.get(p))) &&
    flags.every((f) => f.key === skip || !params.get(f.key) || f.test(p)) &&
    (skip === 'price' || (p.price >= lo && p.price <= hi)) &&
    (skip === 'rating' || p.rating >= minRating)

  const found = base.filter((p) => passes(p))
  const order = sorts.find((s) => s[0] === sort)
  if (order) found.sort(order[2])
  found.sort((a, b) => Number(a.stock === 'out') - Number(b.stock === 'out'))
  const pages = Math.max(1, Math.ceil(found.length / size))
  const shown = found.slice((page - 1) * size, (page + extra) * size)
  const last = page + extra

  const prices = base.map((p) => p.price)
  const bounds: [number, number] = [Math.min(...prices, 0 || Infinity), Math.max(...prices, 0)]
  const chips = [
    ...groups.flatMap((g) => list(g.key).map((v) => ({ id: g.key + v, text: t(g.label?.(v) ?? v), off: () => toggle(g.key, v) }))),
    ...flags.filter((f) => params.get(f.key)).map((f) => ({ id: f.key, text: t(f.name), off: () => update({ [f.key]: null }) })),
    ...(lo || hi < Infinity ? [{ id: 'price', text: `${lo || bounds[0]}–${hi < Infinity ? hi : bounds[1]} ₴`, off: () => update({ min: null, max: null }) }] : []),
    ...(minRating ? [{ id: 'rating', text: `${t('Рейтинг від')} ${minRating}`, off: () => update({ rating: null }) }] : []),
  ]
  const reset = () => update(Object.fromEntries([...groups.map((g) => g.key), ...flags.map((f) => f.key), 'min', 'max', 'rating'].map((k) => [k, null])))
  const goPage = (n: number) => { update({ page: n > 1 ? String(n) : null }, true); top.current?.scrollIntoView({ behavior: 'smooth' }) }

  const filters = (
    <div>
      <Fold title={t('Ціна, ₴')} open><PriceRange key={`${lo}-${hi}-${key}`} bounds={bounds} lo={lo} hi={hi} onApply={(a, b) => update({ min: a > bounds[0] ? String(a) : null, max: b < bounds[1] ? String(b) : null })} /></Fold>
      {groups.filter((g) => !scope[g.key as keyof Scope]).map((g) => {
        const counts = new Map<string, number>()
        base.forEach((p) => counts.set(g.get(p), counts.get(g.get(p)) ?? 0))
        base.filter((p) => passes(p, g.key)).forEach((p) => counts.set(g.get(p), counts.get(g.get(p))! + 1))
        if (counts.size < 2) return null
        return (
          <Fold key={g.key} title={t(g.name)} open={['brand', 'form', 'stock'].includes(g.key) || list(g.key).length > 0}>
            <FilterList items={[...counts].sort((a, b) => b[1] - a[1]).map(([v, n]) => ({ v, n, text: t(g.label?.(v) ?? v) }))} active={list(g.key)} onToggle={(v) => toggle(g.key, v)} search={g.search} />
          </Fold>
        )
      })}
      <Fold title={t('Рейтинг')} open>
        {[4.8, 4.5, 4].map((r) => (
          <label key={r} className="flex min-h-9 items-center gap-2.5"><input type="radio" name="rating" checked={minRating === r} onClick={() => minRating === r && update({ rating: null })} onChange={() => update({ rating: String(r) })} className="size-5 accent-primary" /><Rating value={r} /> <span className="text-sm">{t('і вище')}</span><span className="ml-auto text-sm text-muted-foreground">{base.filter((p) => passes(p, 'rating') && p.rating >= r).length}</span></label>
        ))}
      </Fold>
      <Fold title={t('Особливості')} open>
        {flags.map((f) => <Check key={f.key} checked={!!params.get(f.key)} onChange={(e) => update({ [f.key]: e.target.checked ? '1' : null })}><span className="flex-1">{t(f.name)}</span><span className="text-sm text-muted-foreground">{base.filter((p) => passes(p, f.key) && f.test(p)).length}</span></Check>)}
      </Fold>
    </div>
  )
  const quick = [...flags.map((f) => ({ id: f.key, text: f.name, on: !!params.get(f.key), n: base.filter(f.test).length, click: () => update({ [f.key]: params.get(f.key) ? null : '1' }) })), ...[...new Set(base.map((p) => p.form))].slice(0, 6).map((v) => ({ id: v, text: v, on: list('form').includes(v), n: 1, click: () => toggle('form', v) }))].filter((q) => q.n)

  if (!base.length) return null
  return (
    <div ref={top} className="scroll-mt-28">
      <div className="no-bar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
        {quick.map((q) => <button key={q.id} type="button" aria-pressed={q.on} onClick={q.click} className={cn('h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium', q.on ? 'border-primary bg-primary text-primary-foreground' : 'border-input hover:border-primary hover:text-primary')}>{t(q.text)}</button>)}
      </div>
      <div className="grid gap-8 lg:grid-cols-[16.5rem_1fr]">
        <aside aria-label={t('Фільтри')} className="hidden self-start lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pr-3">{filters}</aside>
        <div className="min-w-0">
          <div className="sticky top-17 z-20 -mx-4 mb-4 flex items-center gap-2 border-b bg-background px-4 py-2 lg:static lg:mx-0 lg:px-0 lg:pt-0">
            <Btn tone="soft" size="sm" className="lg:hidden" onClick={() => setPanel('filter')}><SlidersHorizontal className="size-4" />{t('Фільтри')}{chips.length > 0 && ` (${chips.length})`}</Btn>
            <Btn tone="soft" size="sm" className="min-w-0 shrink lg:hidden" onClick={() => setPanel('sort')}><span className="truncate">{t(order?.[1] ?? 'За відповідністю')}</span></Btn>
            <p aria-live="polite" className="hidden text-sm text-muted-foreground lg:block">{found.length} {t(plural(found.length, 'товар', 'товари', 'товарів'))}</p>
            <label className="ml-auto hidden items-center gap-2 text-sm lg:flex">{t('Сортування')}
              <select value={order ? sort : ''} onChange={(e) => update({ sort: e.target.value })} className="h-9 rounded-lg border border-input bg-background px-2 font-medium">{scope.q && <option value="">{t('За відповідністю')}</option>}{sorts.map(([id, n]) => <option key={id} value={id}>{t(n)}</option>)}</select>
            </label>
            <div role="group" aria-label={t('Вигляд')} className="ml-auto flex rounded-full bg-secondary p-0.5 lg:ml-0">
              {([['grid', Grid2x2, 'Плитка'], ['dense', Grid3x3, 'Щільна плитка'], ['list', List, 'Список']] as const).map(([v, Icon, n]) => <button key={v} type="button" aria-label={t(n)} title={t(n)} aria-pressed={view === v} onClick={() => update({ view: v === 'grid' ? null : v })} className={cn('grid size-9 place-items-center rounded-full', view === v ? 'bg-background text-primary' : 'text-muted-foreground', v === 'dense' && 'max-sm:hidden')}><Icon className="size-4.5" /></button>)}
            </div>
          </div>
          {chips.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {chips.map((c) => <button key={c.id} type="button" onClick={c.off} aria-label={`${t('Прибрати фільтр')}: ${c.text}`} className="inline-flex h-8 items-center gap-1 rounded-full bg-accent pr-2 pl-3 text-sm text-accent-foreground hover:bg-foreground hover:text-background">{c.text}<X className="size-4" /></button>)}
              <button type="button" onClick={reset} className="px-2 text-sm font-semibold text-primary hover:underline">{t('Скинути все')}</button>
            </div>
          )}
          {!found.length ? (
            <Empty title="За цими фільтрами нічого немає" text="Приберіть одну з умов або скиньте всі фільтри."><Btn onClick={reset}>{t('Скинути все')}</Btn></Empty>
          ) : view === 'list' ? (
            <div>{shown.map((p) => <ProductCard key={p.id} p={p} view="list" />)}</div>
          ) : (
            <div className={cn('grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:gap-x-5', view === 'dense' ? 'xl:grid-cols-5 2xl:grid-cols-6' : 'xl:grid-cols-4 2xl:grid-cols-5')}>{shown.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}</div>
          )}
          {pages > 1 && (
            <div className="mt-8 flex flex-col items-center gap-4 border-t pt-6">
              {last < pages && <Btn tone="outline" onClick={() => setExtra(extra + 1)}>{t('Показати ще')} {Math.min(size, found.length - last * size)}</Btn>}
              <nav aria-label={t('Сторінки')} className="flex gap-1">
                <button type="button" aria-label={t('Попередня')} disabled={page === 1} onClick={() => goPage(page - 1)} className="grid size-11 place-items-center rounded-full hover:bg-secondary disabled:opacity-40"><ChevronLeft className="size-5" /></button>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" aria-current={n >= page && n <= last ? 'page' : undefined} onClick={() => goPage(n)} className={cn('grid size-11 place-items-center rounded-full font-semibold', n >= page && n <= last ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary')}>{n}</button>)}
                <button type="button" aria-label={t('Наступна')} disabled={last >= pages} onClick={() => goPage(last + 1)} className="grid size-11 place-items-center rounded-full hover:bg-secondary disabled:opacity-40"><ChevronRight className="size-5" /></button>
              </nav>
            </div>
          )}
        </div>
      </div>
      {panel === 'filter' && <Modal side="left" title="Фільтри" onClose={() => setPanel(null)} footer={<div className="flex gap-2"><Btn tone="soft" onClick={reset}>{t('Скинути')}</Btn><Btn className="flex-1" onClick={() => setPanel(null)}>{t('Показати')} {found.length}</Btn></div>}>{filters}</Modal>}
      {panel === 'sort' && <Modal side="bottom" title="Сортування" onClose={() => setPanel(null)}>{sorts.map(([id, n]) => <button key={id} type="button" aria-pressed={sort === id} onClick={() => { update({ sort: id }); setPanel(null) }} className={cn('flex min-h-12 w-full items-center border-b last:border-0', sort === id && 'font-bold text-primary')}>{t(n)}</button>)}</Modal>}
    </div>
  )
}

function FilterList({ items, active, onToggle, search }: { items: { v: string; n: number; text: string }[]; active: string[]; onToggle: (v: string) => void; search?: boolean }) {
  const t = useT()
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)
  const match = items.filter((i) => i.text.toLowerCase().includes(q.toLowerCase()))
  const visible = all || q ? match : match.filter((i, n) => n < 6 || active.includes(i.v))
  return (
    <div>
      {search && items.length > 6 && <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Знайти у списку')} aria-label={t('Знайти у списку')} className="field mb-2 h-9 text-sm" />}
      {visible.map((i) => <Check key={i.v} checked={active.includes(i.v)} disabled={!i.n && !active.includes(i.v)} onChange={() => onToggle(i.v)}><span className="flex-1">{i.text}</span><span className="text-sm text-muted-foreground">{i.n}</span></Check>)}
      {!visible.length && <p className="text-sm text-muted-foreground">{t('Нічого не знайшли')}</p>}
      {!q && match.length > 6 && <button type="button" onClick={() => setAll(!all)} className="mt-1 text-sm font-semibold text-primary hover:underline">{all ? t('Згорнути') : `${t('Показати всі')} (${match.length})`}</button>}
    </div>
  )
}

function PriceRange({ bounds, lo, hi, onApply }: { bounds: [number, number]; lo: number; hi: number; onApply: (a: number, b: number) => void }) {
  const t = useT()
  const [a, setA] = useState(String(lo || bounds[0]))
  const [b, setB] = useState(String(hi < Infinity ? hi : bounds[1]))
  const first = useRef(true)
  useEffect(() => { first.current = false }, [])
  const span = Math.max(1, bounds[1] - bounds[0])
  const pos = (v: string) => Math.min(100, Math.max(0, ((Number(v) - bounds[0]) / span) * 100))
  const apply = () => onApply(Math.min(Number(a) || 0, Number(b) || Infinity), Math.max(Number(a) || 0, Number(b) || bounds[1]))
  const range = 'pointer-events-none absolute inset-x-0 bottom-0 h-4 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-3 [&::-moz-range-thumb]:border-destructive [&::-moz-range-thumb]:bg-background [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-3 [&::-webkit-slider-thumb]:border-destructive [&::-webkit-slider-thumb]:bg-background'
  return (
    <form onSubmit={(e) => { e.preventDefault(); apply() }}>
      <div className="flex items-center gap-2">
        <input inputMode="numeric" aria-label={t('Ціна від')} value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, ''))} onBlur={apply} className="field h-10" />–
        <input inputMode="numeric" aria-label={t('Ціна до')} value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, ''))} onBlur={apply} className="field h-10" />
        <button type="submit" className="sr-only">{t('Застосувати')}</button>
      </div>
      <div className="relative mt-3 h-7">
        <div className="ruler absolute inset-x-0 top-0 h-2.5 text-foreground/40" />
        <div className="absolute inset-x-0 bottom-1 h-2 rounded-full bg-secondary"><div className="absolute h-2 bg-destructive" style={{ left: `${pos(a)}%`, right: `${100 - pos(b)}%` }} /></div>
        <input type="range" aria-label={t('Ціна від')} min={bounds[0]} max={bounds[1]} value={Number(a) || bounds[0]} onChange={(e) => setA(String(Math.min(Number(e.target.value), Number(b))))} onPointerUp={apply} onKeyUp={apply} className={range} />
        <input type="range" aria-label={t('Ціна до')} min={bounds[0]} max={bounds[1]} value={Number(b) || bounds[1]} onChange={(e) => setB(String(Math.max(Number(e.target.value), Number(a))))} onPointerUp={apply} onKeyUp={apply} className={range} />
      </div>
    </form>
  )
}
