'use client'

import { Check as CheckIcon, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Scale } from '@/components/brand/logo'
import { useRecommended } from '@/components/home/personal'
import { CardGrid } from '@/components/product/product-card'
import { Btn, BtnLink, Empty, Field, Select, Switch } from '@/components/ui/kit'
import { demoOrders, orderSteps } from '@/data/content'
import { byIds, detailLines, money } from '@/lib/catalog'
import { cities } from '@/lib/config'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'
import type { Order } from '@/lib/types'
import { cn } from '@/lib/utils'

const toast = (text: string) => useUi.getState().toast({ text })
const useOrders = () => [...useShop((s) => s.orders), ...demoOrders]

function repeat(o: Order) {
  const { add } = useShop.getState()
  const live = detailLines(o.lines).filter((l) => l.stock !== 'out')
  live.forEach((l) => add(l.line.id, l.line.opts, l.line.qty))
  if (live.length) useUi.getState().set({ cartOpen: true })
  if (live.length < o.lines.length) useUi.getState().toast({ text: 'Частини товарів зараз немає', error: true })
}

function Status({ o }: { o: Order }) {
  const t = useT()
  return <span className={cn('rounded-md px-2 py-0.5 text-sm font-semibold', o.failed ? 'bg-destructive text-destructive-foreground' : o.status === 4 ? 'bg-secondary' : 'bg-accent text-accent-foreground')}>{t(o.failed ? 'Не оплачено' : orderSteps[o.status])}</span>
}

function OrderCard({ o }: { o: Order }) {
  const t = useT()
  return (
    <article className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border p-4">
      <div className="min-w-40"><Link href={`/account/orders/${o.id}`} className="font-heading text-xl font-extrabold hover:text-primary">{o.id}</Link><p className="text-sm text-muted-foreground">{o.date}</p></div>
      <Status o={o} />
      <div className="flex gap-1.5">{detailLines(o.lines).slice(0, 4).map((l) => <Image key={l.key} src={l.image} alt={l.product.name} width={52} height={52} className="rounded-md border" />)}</div>
      <b className="ml-auto text-lg">{money(o.total)}</b>
      <Btn tone="soft" size="sm" onClick={() => repeat(o)}>{t('Повторити')}</Btn>
    </article>
  )
}

export function Profile() {
  const t = useT()
  const user = useShop((s) => s.user)
  const orders = useOrders()
  const [err, setErr] = useState('')
  if (!user) return null
  return (
    <div className="flex flex-col gap-8">
      <h1>{t('Профіль')}</h1>
      <div className="grid gap-4 xl:grid-cols-[1fr_18rem]">
        <section className="flex flex-col gap-3"><h2 className="text-xl md:text-xl">{t('Останнє замовлення')}</h2><OrderCard o={orders[0]} /></section>
        <Link href="/account/bonus" className="rounded-xl bg-accent p-5 text-accent-foreground"><span>{t('Бонусів на рахунку')}</span><b className="block font-heading text-5xl leading-none font-extrabold">186</b><span className="text-sm">{t('1 бонус = 1 ₴')}</span></Link>
      </div>
      <form noValidate className="grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const v = (k: string) => String(f.get(k) ?? '').trim()
        if (!v('name') || !/^\S+@\S+\.\S+$/.test(v('email'))) return setErr('Введіть коректну пошту')
        setErr('')
        useShop.getState().set({ user: { name: v('name'), email: v('email'), phone: v('phone'), birthday: v('birthday') } })
        toast('Дані збережено')
      }}>
        <h2 className="text-xl sm:col-span-2 md:text-xl">{t('Персональні дані')}</h2>
        <Field label="Ім’я та прізвище" name="name" autoComplete="name" defaultValue={user.name} required />
        <Field label="Телефон" name="phone" type="tel" autoComplete="tel" defaultValue={user.phone} />
        <Field label="Електронна пошта" name="email" type="email" autoComplete="email" defaultValue={user.email} error={err} required />
        <Field label="Дата народження" name="birthday" type="date" defaultValue={user.birthday} />
        <Btn type="submit" className="justify-self-start">{t('Зберегти')}</Btn>
      </form>
    </div>
  )
}

export function Orders() {
  const t = useT()
  const [tab, setTab] = useState<'all' | 'active' | 'done'>('all')
  const orders = useOrders().filter((o) => tab === 'all' || (tab === 'done') === (o.status === 4))
  return (
    <div>
      <h1 className="mb-5">{t('Замовлення')}</h1>
      <div role="group" aria-label={t('Статус')} className="mb-5 inline-flex rounded-full bg-secondary p-1">{([['all', 'Усі'], ['active', 'Активні'], ['done', 'Завершені']] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={cn('h-9 rounded-full px-4 text-sm font-semibold', tab === k && 'bg-background')}>{t(n)}</button>)}</div>
      <div className="flex flex-col gap-3">{orders.map((o) => <OrderCard key={o.id} o={o} />)}</div>
    </div>
  )
}

export function OrderDetail({ id }: { id: string }) {
  const t = useT()
  const o = useOrders().find((x) => x.id === id)
  if (!o) return <Empty mood="sad" title="Замовлення не знайдено" text="Перевірте номер або відкрийте список замовлень."><BtnLink href="/account/orders">{t('Замовлення')}</BtnLink></Empty>
  const lines = detailLines(o.lines)
  const goods = lines.reduce((s, l) => s + l.price * l.line.qty, 0)
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center gap-4"><h1>{o.id}</h1><Status o={o} /><span className="text-muted-foreground">{o.date}</span><Btn tone="soft" className="ml-auto" onClick={() => repeat(o)}>{t('Повторити замовлення')}</Btn></div>
      <section aria-label={t('Статус')} className="rounded-xl bg-muted p-5">
        <Scale value={(o.status + 0.5) / orderSteps.length} label={t('Статус')} />
        <ol className="mt-3 grid grid-cols-5 gap-1 text-center text-xs sm:text-sm">{orderSteps.map((s, i) => <li key={s} className={cn(i <= o.status ? 'font-bold' : 'text-muted-foreground')} aria-current={i === o.status ? 'step' : undefined}>{i < o.status && <CheckIcon className="mx-auto size-4 text-primary" />}{t(s)}</li>)}</ol>
      </section>
      <div className="grid gap-8 xl:grid-cols-[1fr_20rem]">
        <ul>{lines.map((l) => <li key={l.key} className="flex items-center gap-4 border-b py-3"><Image src={l.image} alt="" width={64} height={64} /><div className="flex-1"><Link href={`/product/${l.product.slug}`} className="hover:text-primary">{l.product.name}</Link><p className="text-sm text-muted-foreground">{l.label}</p></div><span className="whitespace-nowrap">{l.line.qty} × {money(l.price)}</span></li>)}</ul>
        <dl className="flex flex-col gap-3 self-start rounded-xl border p-5">
          {[['Доставка', `${t(o.delivery)}, ${o.address}`], ['Оплата', t(o.payment)], ['Товари', money(goods)], ['Разом', money(o.total)]].map(([k, v]) => <div key={k}><dt className="text-sm text-muted-foreground">{t(k)}</dt><dd className="font-semibold">{v}</dd></div>)}
        </dl>
      </div>
    </div>
  )
}

export function Addresses() {
  const t = useT()
  const { addresses, set, city } = useShop()
  const [err, setErr] = useState('')
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1>{t('Адреси')}</h1>
      {addresses.length ? <ul>{addresses.map((a) => <li key={a.id} className="flex items-center gap-3 border-b py-3"><span className="flex-1"><b>{a.title}</b><br />{t(a.city)}, {a.text}</span><button type="button" aria-label={`${t('Видалити')}: ${a.title}`} onClick={() => set({ addresses: addresses.filter((x) => x.id !== a.id) })} className="grid size-11 place-items-center rounded-full hover:bg-secondary"><Trash2 className="size-5" /></button></li>)}</ul> : <p className="text-muted-foreground">{t('Збережіть адресу, щоб не вводити її щоразу.')}</p>}
      <form noValidate className="grid gap-4 rounded-xl bg-muted p-5 sm:grid-cols-2" onSubmit={(e) => {
        e.preventDefault()
        const el = e.currentTarget
        const f = new FormData(el)
        const text = String(f.get('text')).trim()
        if (text.length < 5) return setErr('Вкажіть вулицю та будинок')
        setErr('')
        set({ addresses: [...addresses, { id: String(Date.now()), title: String(f.get('title')).trim() || t('Адреса'), city: String(f.get('city')), text }] })
        el.reset()
        toast('Адресу збережено')
      }}>
        <h2 className="text-xl sm:col-span-2 md:text-xl">{t('Нова адреса')}</h2>
        <Field label="Назва" name="title" placeholder={t('Дім, робота')} />
        <Select label="Місто" name="city" defaultValue={city}>{cities.map((c) => <option key={c} value={c}>{t(c)}</option>)}</Select>
        <Field label="Вулиця, будинок, квартира" name="text" autoComplete="street-address" className="sm:col-span-2" required error={err} />
        <Btn type="submit" className="justify-self-start">{t('Зберегти')}</Btn>
      </form>
    </div>
  )
}

export function Bonus() {
  const t = useT()
  const history: [string, string, number][] = [['29 грудня 2026', 'Замовлення FL-24817', 21], ['2 грудня 2026', 'Замовлення FL-23950', 17], ['20 листопада 2026', 'Списання на замовлення', -40], ['14 жовтня 2026', 'Замовлення FL-22106', 138], ['14 жовтня 2026', 'Вітальні бонуси', 50]]
  return (
    <div className="flex flex-col gap-8">
      <h1>{t('Бонуси')}</h1>
      <div className="grid gap-6 rounded-xl bg-primary p-6 text-primary-foreground md:grid-cols-[auto_1fr] md:items-end md:p-8">
        <div><p>{t('На рахунку')}</p><p className="font-heading text-7xl leading-none font-extrabold">186</p></div>
        <div className="rounded-lg bg-background p-4 text-foreground"><p className="mb-2">{t('Рівень «Теплий»: повертаємо 5%. До рівня «Гарячий» —')} <b>{money(1770)}</b></p><Scale value={0.65} label={t('Прогрес рівня')} /><p className="mt-2 flex justify-between text-sm"><span>3%</span><span>5%</span><span>8%</span></p></div>
      </div>
      <section><h2 className="mb-2 text-xl md:text-xl">{t('Історія')}</h2><table className="w-full max-w-3xl"><tbody>{history.map(([d, n, v]) => <tr key={d + n} className="border-b"><td className="py-3 pr-4 text-sm text-muted-foreground">{d}</td><td>{n}</td><td className={cn('text-right font-bold', v > 0 ? 'text-primary' : 'text-destructive')}>{v > 0 ? '+' : '−'}{Math.abs(v)}</td></tr>)}</tbody></table></section>
      <p className="max-w-2xl text-muted-foreground">{t('Бонуси нараховуються після отримання замовлення. Ними можна оплатити до 30% суми, крім рецептурних препаратів.')}</p>
    </div>
  )
}

export function Offers() {
  const t = useT()
  const items = useRecommended(10)
  const { promo, set } = useShop()
  return (
    <div className="flex flex-col gap-8">
      <h1>{t('Пропозиції')}</h1>
      <div className="grid gap-3 sm:grid-cols-3">{[['FLU10', 'Знижка 10%'], ['MALYNA', '−50 ₴ від 500 ₴'], ['LEMON', 'Безкоштовна доставка']].map(([c, n]) => <div key={c} className="flex flex-col gap-3 rounded-xl border-2 border-dashed border-foreground p-4"><b className="font-heading text-2xl font-extrabold">{c}</b><span>{t(n)}</span><Btn size="sm" tone={promo === c ? 'lemon' : 'primary'} onClick={() => { set({ promo: c }); toast('Код додано до кошика') }}>{t(promo === c ? 'Застосовано' : 'Застосувати')}</Btn></div>)}</div>
      <section><h2 className="mb-4">{t('Підібрали для вас')}</h2><CardGrid items={items} className="xl:grid-cols-4 2xl:grid-cols-5" /></section>
    </div>
  )
}

export function ViewedPage() {
  const t = useT()
  const viewed = useShop((s) => s.viewed)
  return (
    <div>
      <div className="mb-5 flex items-center justify-between"><h1>{t('Переглянуті')}</h1>{viewed.length > 0 && <Btn tone="ghost" size="sm" onClick={() => useShop.getState().set({ viewed: [] })}>{t('Очистити')}</Btn>}</div>
      {viewed.length ? <CardGrid items={byIds(viewed)} className="xl:grid-cols-4 2xl:grid-cols-5" /> : <Empty title="Ви ще нічого не дивилися" text="Відкриті товари з’являться тут."><BtnLink href="/catalog">{t('До каталогу')}</BtnLink></Empty>}
    </div>
  )
}

export function Notifications() {
  const t = useT()
  const { settings, set, notify } = useShop()
  const rows = [['orders', 'Статус замовлення на пошту'], ['sms', 'SMS, коли замовлення готове'], ['stock', 'Надходження товарів, на які я чекаю'], ['promo', 'Акції та поради фармацевта']]
  return (
    <div className="max-w-2xl">
      <h1 className="mb-4">{t('Сповіщення')}</h1>
      <div className="divide-y">{rows.map(([k, n]) => <Switch key={k} checked={!!settings[k]} onChange={(e) => set({ settings: { ...settings, [k]: e.target.checked } })}>{t(n)}</Switch>)}</div>
      {notify.length > 0 && <section className="mt-8"><h2 className="mb-3 text-xl md:text-xl">{t('Чекаєте на надходження')}</h2><ul>{byIds(notify).map((p) => <li key={p.id} className="flex items-center justify-between gap-3 border-b py-2"><Link href={`/product/${p.slug}`} className="hover:text-primary">{p.name}</Link><Btn size="sm" tone="ghost" onClick={() => set({ notify: notify.filter((x) => x !== p.id) })}>{t('Скасувати')}</Btn></li>)}</ul></section>}
    </div>
  )
}
