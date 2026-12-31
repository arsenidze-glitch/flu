'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Logo } from '@/components/brand/logo'
import { Btn } from '@/components/ui/kit'
import { categories } from '@/lib/catalog'
import { site } from '@/lib/config'
import { useT } from '@/lib/i18n'

const columns: [string, [string, string][]][] = [
  ['Каталог', categories.map((c) => [c.name, `/catalog/${c.slug}`])],
  ['Покупцям', [['Доставка й оплата', '/delivery'], ['Гарантія та повернення', '/warranty'], ['Акції', '/promotions'], ['Розпродаж', '/sale'], ['Новинки', '/new'], ['Бренди', '/brands'], ['Питання', '/faq']]],
  ['Про нас', [['Про компанію', '/about'], ['Контакти', '/contacts'], ['Відгуки про магазин', '/reviews'], ['Поради', '/blog'], ['Публічна оферта', '/offer'], ['Конфіденційність', '/privacy']]],
  ['Мій кабінет', [['Замовлення', '/account/orders'], ['Обране', '/favorites'], ['Порівняння', '/compare'], ['Бонуси', '/account/bonus'], ['Переглянуті', '/account/viewed']]],
]

export function Footer() {
  const t = useT()
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'ok'>('idle')
  return (
    <footer className="mt-14 bg-foreground pb-20 text-background lg:pb-0">
      <div className="wrap grid gap-x-8 gap-y-10 py-10 lg:grid-cols-[1.3fr_3fr]">
        <div className="flex flex-col gap-5">
          <Logo className="h-16 self-start [&_.stroke-background]:stroke-foreground" level={1} />
          <div>
            <a href={site.phoneHref} className="font-heading text-2xl font-extrabold hover:text-accent">{site.phone}</a>
            <p className="text-background/75">{t(site.hours)}, {t('безкоштовно')}</p>
            <a href={`mailto:${site.email}`} className="underline underline-offset-4 hover:text-accent">{site.email}</a>
          </div>
          <form noValidate onSubmit={(e) => { e.preventDefault(); setState(/^\S+@\S+\.\S+$/.test(email) ? 'ok' : 'error') }} className="max-w-sm">
            <label htmlFor="news" className="mb-2 block text-sm">{t('Поради фармацевта раз на два тижні')}</label>
            {state === 'ok' ? <p role="status" className="font-semibold text-accent">{t('Готово, ви підписані.')}</p> : (
              <>
                <div className="flex rounded-full bg-background p-1">
                  <input id="news" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" aria-invalid={state === 'error'} className="min-w-0 flex-1 rounded-full bg-transparent px-3 text-foreground outline-none placeholder:text-muted-foreground" />
                  <Btn type="submit" tone="lemon" size="sm" className="hover:bg-primary hover:text-primary-foreground">{t('Підписатися')}</Btn>
                </div>
                {state === 'error' && <p role="alert" className="mt-1.5 text-sm text-accent">{t('Введіть коректну пошту')}</p>}
              </>
            )}
          </form>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {columns.map(([title, links]) => (
            <nav key={title} aria-label={t(title)}>
              <h3 className="mb-3">{t(title)}</h3>
              <ul className="flex flex-col text-[15px] text-background/80">{links.map(([n, h]) => <li key={h}><Link href={h} className="block py-1 hover:text-accent">{t(n)}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="ruler h-2.5 text-background/40" />
      <div className="wrap flex flex-col gap-3 py-6 text-sm text-background/75 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
        <p className="max-w-3xl font-semibold text-background">{t('Самолікування може бути шкідливим для вашого здоров’я. Перед застосуванням ознайомтеся з інструкцією та проконсультуйтеся з лікарем.')}</p>
        <p className="lg:text-right">© 2027 flu.com.ua<br />{t('Ліцензія')}: {t(site.license)}</p>
      </div>
    </footer>
  )
}
