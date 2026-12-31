import type { Metadata } from 'next'
import Link from 'next/link'
import { CatalogView } from '@/components/catalog/catalog-view'
import { ForYou } from '@/components/home/personal'
import { popular } from '@/lib/popular'
import { BtnLink, Crumbs, Empty } from '@/components/ui/kit'
import { plural, searchProducts, suggest } from '@/lib/catalog'
import { T } from '@/lib/i18n'

export const metadata: Metadata = { title: 'Пошук', robots: { index: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : (raw ?? '')).slice(0, 80)
  const n = searchProducts(q).length
  const { categories } = suggest(q)
  return (
    <div className="flex flex-col gap-12">
      <div className="wrap">
        <Crumbs items={[['Пошук']]} />
        {n > 0 ? (
          <>
            <h1>«{q}» <span className="align-middle font-sans text-base font-normal tracking-normal text-muted-foreground">{n} <T>{plural(n, 'товар', 'товари', 'товарів')}</T></span></h1>
            <div className="mt-3 mb-5 flex flex-wrap gap-x-5 gap-y-1 text-sm">{categories.map((c) => <Link key={c.href} href={c.href} className="font-semibold text-primary hover:underline"><T>{c.name}</T></Link>)}</div>
            <CatalogView scope={{ q }} />
          </>
        ) : (
          <>
            <h1 className="sr-only">Пошук</h1>
            <Empty mood="sad" title={q ? 'Нічого не знайшли' : 'Що шукаємо?'} text="Перевірте написання, введіть діючу речовину або оберіть один із частих запитів.">
              {popular.map((x) => <BtnLink key={x} tone="light" size="sm" href={`/search?q=${encodeURIComponent(x)}`}>{x}</BtnLink>)}
            </Empty>
          </>
        )}
      </div>
      {n === 0 && <ForYou />}
    </div>
  )
}
