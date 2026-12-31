import type { Metadata } from 'next'
import { CatalogView } from '@/components/catalog/catalog-view'
import { Crumbs } from '@/components/ui/kit'
import { T } from '@/lib/i18n'

export const metadata: Metadata = { title: 'Розпродаж', description: 'Товари зі знижками до 30%.' }

export default async function Page({ searchParams }: { searchParams: Promise<unknown> }) {
  await searchParams
  return (
    <div className="wrap">
      <Crumbs items={[['Розпродаж']]} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 rounded-xl bg-destructive p-6 text-destructive-foreground lg:p-9">
        <h1 className="max-w-xl text-5xl md:text-6xl"><T>Ціни збили, як температуру</T></h1>
        <p className="max-w-xs text-lg"><T>Знижки вже враховано. Код вводити не треба.</T></p>
      </div>
      <CatalogView scope={{ sale: true }} />
    </div>
  )
}
