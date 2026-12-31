import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { CatalogView } from '@/components/catalog/catalog-view'
import { Crumbs } from '@/components/ui/kit'
import { categories, products } from '@/lib/catalog'
import { T } from '@/lib/i18n'

export const metadata: Metadata = { title: 'Каталог', description: 'Ліки, вітаміни, медтехніка, догляд за шкірою та товари для дітей.' }

export default async function Page({ searchParams }: { searchParams: Promise<unknown> }) {
  await searchParams
  return (
    <div className="wrap">
      <Crumbs items={[['Каталог']]} />
      <h1 className="mb-5"><T>Каталог</T></h1>
      <div className="mb-10 grid gap-x-6 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <section key={c.slug} className="flex gap-4 border-t-2 border-foreground pt-4">
            <Link href={`/catalog/${c.slug}`} tabIndex={-1} aria-hidden="true" className="size-28 shrink-0 rounded-lg bg-muted p-2"><Image src={c.image} alt="" width={112} height={112} className="pack" /></Link>
            <div>
              <h2 className="text-xl md:text-xl"><Link href={`/catalog/${c.slug}`} className="hover:text-primary"><T>{c.name}</T></Link> <sup className="font-sans text-sm font-normal text-muted-foreground">{products.filter((p) => p.cat === c.slug).length}</sup></h2>
              <ul className="mt-1 columns-2 gap-x-5 text-[15px]">{c.subs.map((s) => <li key={s.slug} className="break-inside-avoid py-0.5"><Link href={`/catalog/${c.slug}/${s.slug}`} className="hover:text-primary hover:underline"><T>{s.name}</T></Link></li>)}</ul>
            </div>
          </section>
        ))}
      </div>
      <h2 className="mb-4"><T>Усі товари</T></h2>
      <CatalogView scope={{}} />
    </div>
  )
}
