import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { CatalogView } from '@/components/catalog/catalog-view'
import { Crumbs } from '@/components/ui/kit'
import { getBrand, scoped } from '@/lib/catalog'
import { T } from '@/lib/i18n'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<unknown> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = getBrand((await params).slug)
  return b ? { title: `${b.name} — товари бренду`, description: b.text } : {}
}

export default async function Page({ params, searchParams }: Props) {
  await searchParams
  const b = getBrand((await params).slug)
  if (!b) notFound()
  return (
    <div className="wrap">
      <Crumbs items={[['Бренди', '/brands'], [b.name]]} />
      <div className="mb-6 grid items-center gap-6 rounded-xl bg-muted p-6 lg:grid-cols-[1fr_auto] lg:p-8">
        <div><h1 className="text-5xl md:text-7xl">{b.name}</h1><p className="mt-2 font-semibold"><T>{b.focus}</T>, <T>{b.country}</T></p><p className="mt-3 max-w-2xl text-lg leading-snug">{b.text}</p></div>
        <div className="hidden lg:flex">{scoped({ brand: b.slug }).slice(0, 3).map((p) => <Image key={p.id} src={p.image} alt="" width={180} height={180} className="pack -ml-6" />)}</div>
      </div>
      <CatalogView scope={{ brand: b.slug }} />
    </div>
  )
}
