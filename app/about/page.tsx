import type { Metadata } from 'next'
import Image from 'next/image'
import { Face, Logo } from '@/components/brand/logo'
import { BtnLink, Crumbs } from '@/components/ui/kit'
import { T } from '@/lib/i18n'

export const metadata: Metadata = { title: 'Про компанію', description: 'Як працює онлайн-аптека flu.com.ua і що означає наш логотип.' }

export default function Page() {
  const rules = [
    ['Спочатку діюча речовина', 'У картці ліків видно, що саме ви купуєте. Так легше порівняти ціни й не прийняти одне й те саме двічі.'],
    ['Порада має межу', 'Під кожною підбіркою за симптомом написано, коли потрібен лікар, а не ще один товар.'],
    ['Рецепт — це рецепт', 'Препарати за рецептом не продаємо без нього. Навіть якщо дуже треба.'],
  ]
  return (
    <div className="wrap">
      <Crumbs items={[['Про компанію']]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col justify-between gap-10 rounded-xl bg-accent p-6 text-accent-foreground lg:p-10"><h1 className="text-5xl md:text-6xl">Аптека, після якої легше</h1><p className="max-w-lg text-xl leading-snug">Ми робимо онлайн-аптеку для щоденного життя: знайти за хвилину, зрозуміти склад, отримати поруч.</p></div>
        <Image src="/scenes/pharmacist.webp" alt="Фармацевтка за стійкою аптеки" width={900} height={700} priority className="aspect-[4/3] w-full rounded-xl object-cover object-top" />
      </div>
      <dl className="my-12 grid gap-8 md:grid-cols-3">{rules.map(([h, p]) => <div key={h} className="border-t-2 border-foreground pt-4"><dt className="font-heading text-2xl font-extrabold">{h}</dt><dd className="mt-2 text-lg leading-snug">{p}</dd></div>)}</dl>
      <section className="grid items-center gap-8 rounded-xl bg-primary p-6 text-primary-foreground lg:grid-cols-2 lg:p-12">
        <Logo level={0.6} className="h-auto w-full max-w-md [&_.stroke-background]:stroke-primary" />
        <div className="flex flex-col gap-4 text-lg leading-snug">
          <h2 className="text-4xl md:text-4xl">Логотип, який одужує</h2>
          <p>Літера «l» — термометр. «ü» — усміхнене обличчя: дві крапки стали очима, а сама літера — посмішкою. Разом виходить історія покупки: була температура, стало легше.</p>
          <p>У шапці сайту стовпчик термометра росте разом із кошиком. Заповнився — доставка безкоштовна.</p>
          <div className="flex flex-wrap gap-8 pt-2 [&_.stroke-background]:stroke-primary"><Face mood="happy" className="w-20" /><Face mood="neutral" className="w-20" /><Face mood="sick" className="w-20" /><Face mood="sad" className="w-20" /></div>
        </div>
      </section>
      <div className="mt-8 flex flex-wrap gap-2"><BtnLink href="/contacts"><T>Контакти</T></BtnLink><BtnLink tone="outline" href="/reviews"><T>Відгуки про магазин</T></BtnLink></div>
    </div>
  )
}
