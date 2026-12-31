import type { Metadata } from 'next'
import { Scale } from '@/components/brand/logo'
import { BtnLink, Crumbs, Fold } from '@/components/ui/kit'
import { faq } from '@/data/content'
import { money } from '@/lib/catalog'
import { deliveryMethods, paymentMethods, site } from '@/lib/config'
import { T } from '@/lib/i18n'

export const metadata: Metadata = { title: 'Доставка й оплата', description: `Безкоштовна доставка від ${site.freeDelivery} ₴, самовивіз від 1 години.` }

export default function Page() {
  return (
    <div className="wrap">
      <Crumbs items={[['Доставка й оплата']]} />
      <h1 className="mb-6"><T>Доставка й оплата</T></h1>
      <div className="mb-10 rounded-xl bg-accent p-6 text-accent-foreground lg:p-8"><p className="mb-5 font-heading text-3xl leading-none font-extrabold md:text-5xl"><T>Від 700 ₴ — безкоштовно</T></p><Scale value={1} label="Поріг безкоштовної доставки" /></div>
      <table className="w-full max-w-5xl text-left">
        <thead><tr className="border-b-2 border-foreground"><th scope="col" className="py-3 font-heading text-lg font-extrabold"><T>Спосіб</T></th><th scope="col" className="font-heading text-lg font-extrabold"><T>Строк</T></th><th scope="col" className="text-right font-heading text-lg font-extrabold"><T>До 700 ₴</T></th><th scope="col" className="hidden text-right font-heading text-lg font-extrabold sm:table-cell"><T>Від 700 ₴</T></th></tr></thead>
        <tbody>{deliveryMethods.map((d) => <tr key={d.id} className="border-b"><th scope="row" className="py-4 pr-2 font-semibold"><T>{d.name}</T></th><td><T>{d.note}</T></td><td className="text-right whitespace-nowrap">{d.price ? money(d.price) : '0 ₴'}</td><td className="hidden text-right font-semibold text-primary sm:table-cell">0 ₴</td></tr>)}</tbody>
      </table>
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section><h2 className="mb-3"><T>Оплата</T></h2><ul>{paymentMethods.map((p) => <li key={p.id} className="border-b py-3"><b><T>{p.name}</T></b><br /><span className="text-muted-foreground"><T>{p.note}</T></span></li>)}</ul></section>
        <section><h2 className="mb-3"><T>Питання про доставку</T></h2>{faq[1].items.map(([q, a]) => <Fold key={q} title={q}><p>{a}</p></Fold>)}<BtnLink tone="soft" href="/faq" className="mt-5"><T>Усі питання</T></BtnLink></section>
      </div>
    </div>
  )
}
