import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Crumbs } from '@/components/ui/kit'
import { promotions } from '@/data/content'
import { T } from '@/lib/i18n'
import { tone } from '@/lib/tone'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Акції', description: 'Чинні акції та промокоди flu.com.ua.' }

export default function Page() {
  return (
    <div className="wrap">
      <Crumbs items={[['Акції']]} />
      <h1 className="mb-5"><T>Акції</T></h1>
      <ul className="grid gap-4 md:grid-cols-6">
        {promotions.map((p, i) => (
          <li key={p.slug} className={cn(['md:col-span-4', 'md:col-span-2', 'md:col-span-3', 'md:col-span-3', 'md:col-span-2', 'md:col-span-4'][i])}>
            <Link href={`/promotions/${p.slug}`} className={cn('group flex h-full min-h-72 flex-col justify-between overflow-hidden rounded-xl sm:flex-row', tone[p.tone])}>
              <span className="flex flex-1 flex-col gap-2 p-6"><span className="font-heading text-3xl leading-none font-extrabold text-balance">{p.title}</span><span>{p.short}</span><span className="mt-auto pt-4 text-sm"><T>до</T> {p.until}</span></span>
              {p.image.startsWith('/scenes') ? <Image src={p.image} alt="" width={420} height={320} className="h-44 w-full object-cover object-right transition-transform duration-500 group-hover:scale-105 sm:h-auto sm:w-1/2" /> : <Image src={p.image} alt="" width={170} height={170} className="m-4 size-36 shrink-0 self-end rounded-full bg-background p-2" />}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
