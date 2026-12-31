import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CatalogView } from '@/components/catalog/catalog-view'
import { Crumbs } from '@/components/ui/kit'
import { getCategory, plural, scoped } from '@/lib/catalog'
import { T } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<unknown> }

function find(slug: string[]) {
  const cat = getCategory(slug[0])
  const sub = cat?.subs.find((s) => s.slug === slug[1])
  return !cat || slug.length > 2 || (slug[1] && !sub) ? null : { cat, sub }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = find((await params).slug)
  if (!found) return {}
  const { cat, sub } = found
  return { title: sub ? `${sub.name} — ${cat.name}` : cat.name, description: cat.text.slice(0, 160), alternates: { canonical: `/catalog/${cat.slug}${sub ? `/${sub.slug}` : ''}` } }
}

export default async function Page({ params, searchParams }: Props) {
  await searchParams
  const found = find((await params).slug)
  if (!found) notFound()
  const { cat, sub } = found
  const count = scoped({ cat: cat.slug, sub: sub?.slug }).length
  return (
    <div className="wrap">
      <Crumbs items={[['Каталог', '/catalog'], ...(sub ? ([[cat.name, `/catalog/${cat.slug}`], [sub.name]] as [string, string?][]) : ([[cat.name]] as [string][]))]} />
      <div className="mb-5 grid items-stretch gap-4 lg:grid-cols-[1fr_auto]">
        <div>
          <h1><T>{(sub ?? cat).name}</T> <span className="align-middle font-sans text-base font-normal tracking-normal text-muted-foreground">{count} <T>{plural(count, 'товар', 'товари', 'товарів')}</T></span></h1>
          <nav aria-label="Підкатегорії" className="no-bar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:gap-3 lg:px-0">
            {sub && <Link href={`/catalog/${cat.slug}`} className="grid h-24 shrink-0 place-items-center rounded-xl border px-5 font-semibold hover:border-primary hover:text-primary"><T>Усі</T></Link>}
            {cat.subs.map((s) => (
              <Link key={s.slug} href={`/catalog/${cat.slug}/${s.slug}`} aria-current={s.slug === sub?.slug ? 'page' : undefined} className={cn('flex h-24 shrink-0 items-center gap-2 rounded-xl bg-muted pr-5 pl-2 font-semibold transition-colors hover:text-primary', s.slug === sub?.slug && 'bg-accent text-accent-foreground')}>
                <Image src={s.image} alt="" width={76} height={76} className="pack" /><span className="max-w-32 leading-tight"><T>{s.name}</T></span>
              </Link>
            ))}
          </nav>
        </div>
        {!sub && <Image src={cat.scene} alt="" width={320} height={170} className="hidden h-full max-h-40 w-80 rounded-xl object-cover xl:block" priority />}
      </div>
      <CatalogView scope={{ cat: cat.slug, sub: sub?.slug }} />
      <section className="mt-12 max-w-3xl border-t pt-6 text-muted-foreground"><h2 className="mb-2 text-xl text-foreground md:text-xl">{(sub ?? cat).name} в онлайн-аптеці flu.com.ua</h2><p>{cat.text}</p></section>
    </div>
  )
}
