import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { CatalogView } from '@/components/catalog/catalog-view'
import { CopyCode } from '@/components/content/copy-code'
import { Crumbs } from '@/components/ui/kit'
import { promotions } from '@/data/content'
import { T } from '@/lib/i18n'
import { tone } from '@/lib/tone'
import { cn } from '@/lib/utils'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<unknown> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = promotions.find((x) => x.slug === slug)
  return p ? { title: p.title, description: p.short } : {}
}

export default async function Page({ params, searchParams }: Props) {
  await searchParams
  const { slug } = await params
  const p = promotions.find((x) => x.slug === slug)
  if (!p) notFound()
  return (
    <div className="wrap">
      <Crumbs items={[['Акції', '/promotions'], [p.title]]} />
      <div className={cn('mb-6 grid overflow-hidden rounded-xl md:grid-cols-2', tone[p.tone])}>
        <div className="flex flex-col items-start gap-4 p-6 lg:p-10"><h1 className="text-4xl md:text-5xl">{p.title}</h1><p className="text-lg">{p.short}</p>{p.code && <CopyCode code={p.code} />}<p className="mt-auto text-sm"><T>Діє до</T> {p.until}</p></div>
        <Image src={p.image} alt="" width={800} height={450} priority className={cn('h-64 w-full md:h-96', p.image.startsWith('/scenes') ? 'object-cover object-right' : 'bg-background object-contain p-6')} />
      </div>
      <ul className="mb-8 grid gap-x-8 gap-y-2 text-sm text-muted-foreground md:grid-cols-3">{p.terms.map((x) => <li key={x} className="border-t pt-2">{x}</li>)}</ul>
      <CatalogView scope={p.filter} />
    </div>
  )
}
