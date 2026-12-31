import type { Metadata } from 'next'
import Link from 'next/link'
import { Crumbs } from '@/components/ui/kit'
import { brands, products } from '@/lib/catalog'
import { T } from '@/lib/i18n'

export const metadata: Metadata = { title: 'Бренди', description: 'Каталог брендів онлайн-аптеки flu.com.ua.' }

export default function Page() {
  const sorted = [...brands].sort((a, b) => a.name.localeCompare(b.name))
  const letters = [...new Set(sorted.map((b) => b.name[0].toUpperCase()))]
  return (
    <div className="wrap">
      <Crumbs items={[['Бренди']]} />
      <h1><T>Бренди</T></h1>
      <nav aria-label="Алфавіт" className="my-5 flex flex-wrap gap-1 border-b pb-4">{letters.map((l) => <a key={l} href={`#${l}`} className="grid size-11 place-items-center rounded-full font-heading text-xl font-extrabold hover:bg-accent">{l}</a>)}</nav>
      <div>
        {letters.map((l) => (
          <section key={l} id={l} className="grid gap-4 border-b py-6 sm:grid-cols-[6rem_1fr]">
            <h2 className="text-5xl leading-none text-primary md:text-6xl">{l}</h2>
            <ul className="grid gap-x-8 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
              {sorted.filter((b) => b.name[0].toUpperCase() === l).map((b) => <li key={b.slug}><Link href={`/brands/${b.slug}`} className="group block"><span className="font-heading text-2xl font-extrabold group-hover:text-primary">{b.name}</span> <span className="text-sm text-muted-foreground">{products.filter((p) => p.brand === b.slug).length}</span><span className="block"><T>{b.focus}</T>, <T>{b.country}</T></span></Link></li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
