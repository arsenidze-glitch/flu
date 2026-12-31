import type { Metadata } from 'next'
import Image from 'next/image'
import { CatalogView } from '@/components/catalog/catalog-view'
import { Crumbs } from '@/components/ui/kit'
import { T } from '@/lib/i18n'

export const metadata: Metadata = { title: 'Новинки', description: 'Нові товари в онлайн-аптеці flu.com.ua.' }

export default async function Page({ searchParams }: { searchParams: Promise<unknown> }) {
  await searchParams
  return (
    <div className="wrap">
      <Crumbs items={[['Новинки']]} />
      <div className="mb-6 grid overflow-hidden rounded-xl bg-primary text-primary-foreground sm:grid-cols-[1fr_auto]">
        <div className="p-6 lg:p-9">
          <h1 className="text-4xl md:text-5xl"><T>Новинки</T></h1>
          <p className="mt-3 max-w-md text-lg"><T>Щойно з’явилися на полицях. Перевірили склад, терміни й документи.</T></p>
        </div>
        <Image src="/scenes/skin.webp" alt="" width={420} height={220} className="hidden h-56 w-md object-cover sm:block" priority />
      </div>
      <CatalogView scope={{ isNew: true }} />
    </div>
  )
}
