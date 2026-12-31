import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CardGrid, ProductRow } from '@/components/product/product-card'
import { Crumbs, Head } from '@/components/ui/kit'
import { articles } from '@/data/content'
import { byTypes } from '@/lib/catalog'
import { T } from '@/lib/i18n'

type Props = { params: Promise<{ slug: string }> }
const find = async (params: Props['params']) => {
  const { slug } = await params
  return articles.find((a) => a.slug === slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await find(params)
  return a ? { title: a.title, description: a.lead, openGraph: { type: 'article', images: [a.image] } } : {}
}

export default async function Page({ params }: Props) {
  const a = await find(params)
  if (!a) notFound()
  const items = byTypes(a.types)
  return (
    <article className="wrap">
      <Crumbs items={[['Поради', '/blog'], [a.title]]} />
      <header className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-end">
        <div className="flex flex-col gap-4 lg:pb-6"><p className="text-muted-foreground"><T>{a.topic}</T> · {a.date} · {a.minutes} <T>хв</T></p><h1 className="text-4xl md:text-6xl">{a.title}</h1><p className="max-w-xl text-xl leading-snug">{a.lead}</p></div>
        <Image src={a.image} alt="" width={900} height={640} priority className="aspect-[4/3] w-full rounded-xl object-cover" />
      </header>
      <div className="mt-10 grid gap-10 lg:grid-cols-[14rem_1fr_20rem]">
        <nav aria-label="Зміст" className="hidden self-start lg:sticky lg:top-28 lg:block"><ul>{a.body.map((s, i) => <li key={s.h}><a href={`#p${i}`} className="block border-b py-2 hover:text-primary">{s.h}</a></li>)}</ul></nav>
        <div className="flex max-w-2xl flex-col gap-8 text-lg leading-relaxed">
          {a.body.map((s, i) => <section key={s.h} id={`p${i}`}><h2 className="mb-3">{s.h}</h2>{s.p.map((p) => <p key={p} className="mb-3">{p}</p>)}</section>)}
          <p className="rounded-xl bg-muted p-5 text-base">Матеріал має довідковий характер і не замінює консультації лікаря.</p>
        </div>
        <aside className="self-start rounded-xl border-2 border-foreground p-5 lg:sticky lg:top-28"><h2 className="mb-4 text-xl md:text-xl"><T>Товари зі статті</T></h2><div className="flex flex-col gap-4">{items.map((p) => <ProductRow key={p.id} p={p} />)}</div></aside>
      </div>
      <section className="mt-14"><Head title="Читати далі" href="/blog" link="Усі статті" /><ul className="grid gap-6 sm:grid-cols-3">{articles.filter((x) => x.slug !== a.slug).slice(0, 3).map((x) => <li key={x.slug}><Link href={`/blog/${x.slug}`} className="group flex flex-col gap-2"><Image src={x.image} alt="" width={500} height={320} className="aspect-video w-full rounded-xl object-cover" /><b className="font-heading text-xl leading-tight font-extrabold group-hover:text-primary">{x.title}</b></Link></li>)}</ul></section>
      <section className="mt-14"><Head title="Може знадобитися" /><CardGrid items={items} className="lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4" /></section>
    </article>
  )
}
