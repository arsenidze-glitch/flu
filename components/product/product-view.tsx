'use client'

import { CreditCard, FileText, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CityButton } from '@/components/layout/header'
import { Viewed } from '@/components/home/personal'
import { Btn, Crumbs, Field, Head, Modal, Rating } from '@/components/ui/kit'
import { analogs, brandName, companions, defaultOpts, getCategory, getProduct, money, resolve } from '@/lib/catalog'
import { deliveryMethods, site } from '@/lib/config'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'
import { cn } from '@/lib/utils'
import { addToCart, Capsule, CompareButton, FavButton } from './actions'
import { Gallery } from './gallery'
import { OptionPicker } from './option-picker'
import { CardRail, Labels, ProductRow } from './product-card'
import { Questions, Reviews } from './reviews'
import { StockLine } from './stock'

const anchors = [['about', 'Опис'], ['specs', 'Характеристики'], ['reviews', 'Відгуки'], ['questions', 'Питання'], ['together', 'Вигідніше разом']]

export function ProductView({ id }: { id: string }) {
  const p = getProduct(id)!
  const cat = getCategory(p.cat)!
  const sub = cat.subs.find((s) => s.slug === p.sub)!
  const t = useT()
  const [opts, setOpts] = useState(() => defaultOpts(p))
  const [oneClick, setOneClick] = useState(false)
  const [active, setActive] = useState('')
  const hydrated = useUi((s) => s.hydrated)
  const now = resolve(p, opts)
  const out = now.stock === 'out'
  const similar = analogs(p)
  const pairs = companions(p)

  useEffect(() => {
    if (hydrated) useShop.getState().view(id)
  }, [id, hydrated])
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-30% 0px -60%' })
    anchors.forEach(([a]) => { const el = document.getElementById(a); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])

  const buy = (
    <div className="flex flex-col gap-4 rounded-xl bg-muted p-5">
      <div className="flex items-center justify-between"><StockLine stock={now.stock} /><span className="-mr-2 flex"><FavButton id={p.id} /><CompareButton id={p.id} /></span></div>
      {!out && (
        <div className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-heading text-5xl leading-none font-extrabold tabular-nums">{money(now.price)}</span>
          {now.old && <span><s className="text-muted-foreground">{money(now.old)}</s> <b className="text-destructive">{t('Вигода')} {money(now.old - now.price)}</b></span>}
        </div>
      )}
      {out && <p>{t('Залиште пошту — напишемо, щойно товар з’явиться. Або оберіть доступний аналог нижче.')}</p>}
      <Capsule p={p} opts={opts} big />
      {!out && !p.rx && <Btn tone="outline" onClick={() => setOneClick(true)}>{t('Купити в один клік')}</Btn>}
      {p.rx && <p className="rounded-lg bg-background p-3 text-sm"><FileText className="mb-1 size-5 text-destructive" /><b>{t('Потрібен електронний рецепт.')}</b> {t('Бронюйте онлайн і покажіть код рецепта в аптеці.')}</p>}
      <div className="border-t border-input pt-3">
        <div className="flex items-center justify-between"><b className="flex items-center gap-2"><Truck className="size-5" />{t('Доставка')}</b><CityButton className="text-primary" /></div>
        <ul className="mt-1 text-sm">{deliveryMethods.filter((d) => !p.rx || d.id === 'pickup').map((d) => <li key={d.id} className="flex justify-between gap-3 py-1"><span>{t(d.name)}<span className="text-muted-foreground"> · {t(now.stock === 'order' ? '3–5 днів' : d.note)}</span></span><b className="whitespace-nowrap">{!d.price || now.price >= site.freeDelivery ? t('0 ₴') : money(d.price)}</b></li>)}</ul>
      </div>
      <ul className="flex flex-col gap-2 border-t border-input pt-3 text-sm">
        <li className="flex gap-2"><CreditCard className="size-5 shrink-0" />{t('Картка, Apple Pay, Google Pay або при отриманні')}</li>
        <li className="flex gap-2"><ShieldCheck className="size-5 shrink-0" />{t(p.form === 'Прилад' ? 'Гарантія 24 місяці' : 'Термін придатності від 6 місяців')}</li>
        <li className="flex gap-2"><RotateCcw className="size-5 shrink-0" /><Link href="/warranty" className="underline underline-offset-2 hover:text-primary">{t(p.medicine || p.form === 'Прилад' ? 'Повернення за законом' : 'Повернення 14 днів')}</Link></li>
      </ul>
    </div>
  )

  return (
    <div className="pb-20 lg:pb-0">
      <div className="wrap">
        <Crumbs items={[['Каталог', '/catalog'], [cat.name, `/catalog/${cat.slug}`], [sub.name, `/catalog/${cat.slug}/${sub.slug}`], [p.type]]} />
        <div className="grid gap-x-8 lg:grid-cols-[1fr_21rem]">
          <div className="min-w-0">
            <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
              <Gallery p={p} image={now.image} dim={out} />
              <div className="flex flex-col gap-4">
                <Labels p={p} />
                <h1 className="text-3xl md:text-3xl 2xl:text-4xl">{p.name}</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <a href="#reviews" className="hover:text-primary"><Rating value={p.rating} count={p.reviews} /></a>
                  <span>{t('Виробник')}: <Link href={`/brands/${p.brand}`} className="font-semibold text-primary hover:underline">{brandName(p.brand)}</Link></span>
                  <span className="text-muted-foreground">{t('Код')} {p.id} · {t('Артикул')} {p.sku}</span>
                </div>
                <OptionPicker p={p} opts={opts} onChange={setOpts} />
                <dl className="text-[15px]">{p.specs.slice(2, 7).map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b py-2"><dt className="text-muted-foreground">{t(k)}</dt><dd className="text-right font-medium">{t(v)}</dd></div>)}</dl>
                <a href="#specs" className="text-sm font-semibold text-primary hover:underline">{t('Усі характеристики')}</a>
              </div>
            </div>
            <div className="mt-6 lg:hidden">{buy}</div>
            {out && <section className="mt-8 rounded-xl border-2 border-accent p-5"><Head title="Доступні аналоги" /><CardRail items={similar} label="Доступні аналоги" /></section>}

            <nav aria-label={t('Розділи товару')} className="no-bar sticky top-17 z-20 mt-8 flex gap-6 overflow-x-auto border-b-2 border-foreground bg-background lg:top-21">
              {anchors.map(([a, n]) => <a key={a} href={`#${a}`} aria-current={active === a ? 'location' : undefined} className={cn('flex h-12 items-center border-b-4 border-transparent font-heading text-lg font-extrabold whitespace-nowrap hover:text-primary', active === a && 'border-destructive')}>{t(n)}</a>)}
            </nav>

            <section id="about" className="grid gap-6 py-8 md:grid-cols-[1.4fr_1fr]">
              <div className="flex flex-col gap-3 text-base leading-relaxed"><h2>{t('Опис')}</h2>{p.description.map((d) => <p key={d}>{d}</p>)}</div>
              <ul className="self-start rounded-xl bg-accent p-5 font-heading text-xl leading-tight font-extrabold text-accent-foreground">{p.highlights.map((h) => <li key={h} className="border-b border-foreground/20 py-2.5 last:border-0">{h}</li>)}</ul>
            </section>
            <section id="specs" className="border-t py-8">
              <h2 className="mb-3">{t('Характеристики')}</h2>
              <dl className="gap-x-10 md:columns-2">{[...p.specs, ...p.axes.map((a) => [a.name, a.values.map((v) => t(v.label)).join(', ')] as [string, string])].map(([k, v]) => <div key={k} className="grid break-inside-avoid grid-cols-2 gap-4 border-b py-2.5"><dt className="text-muted-foreground">{t(k)}</dt><dd>{t(v)}</dd></div>)}</dl>
            </section>
            <Reviews p={p} />
            <Questions />
            <Bundle id={id} opts={opts} key={JSON.stringify(opts)} />
          </div>
          <aside aria-label={t('Купівля')} className="hidden self-start lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">{buy}</aside>
        </div>
      </div>
      <div className="mt-8 flex flex-col gap-12">
        <section className="wrap"><Head title="Схожі товари" href={`/catalog/${cat.slug}/${sub.slug}`} /><CardRail items={similar} label="Схожі товари" /></section>
        <section className="wrap"><Head title="З цим беруть" /><CardRail items={pairs} label="З цим беруть" /></section>
        <Viewed skip={id} />
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t bg-background p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <Image src={now.image} alt="" width={44} height={44} className="size-11 rounded-md max-[22rem]:hidden" />
        <Capsule p={p} opts={opts} big />
      </div>
      {oneClick && <OneClick onClose={() => setOneClick(false)} name={`${p.name}, ${money(now.price)}`} />}
    </div>
  )
}

function OneClick({ onClose, name }: { onClose: () => void; name: string }) {
  const t = useT()
  const user = useShop((s) => s.user)
  const [error, setError] = useState('')
  return (
    <Modal title="Купити в один клік" onClose={onClose} className="max-w-md">
      <form noValidate className="flex flex-col gap-4" onSubmit={(e) => {
        e.preventDefault()
        const phone = String(new FormData(e.currentTarget).get('phone')).replace(/\D/g, '')
        if (phone.length < 10) return setError('Введіть 10 цифр номера')
        onClose()
        useUi.getState().toast({ text: 'Дякуємо! Передзвонимо, щоб уточнити доставку.' })
      }}>
        <p>{name}</p>
        <Field label="Телефон" name="phone" type="tel" autoComplete="tel" placeholder="067 123 45 67" required defaultValue={user?.phone} error={error} hint="Передзвонимо й уточнимо доставку" />
        <Btn type="submit" size="lg">{t('Замовити')}</Btn>
      </form>
    </Modal>
  )
}

function Bundle({ id, opts }: { id: string; opts: Record<string, string> }) {
  const t = useT()
  const p = getProduct(id)!
  const items = companions(p).filter((x) => !x.rx).slice(0, 3)
  const [on, setOn] = useState(() => items.map((x) => x.id))
  const now = resolve(p, opts)
  const chosen = items.filter((x) => on.includes(x.id))
  const sum = (now.stock === 'out' ? 0 : now.price) + chosen.reduce((s, x) => s + x.price, 0)
  return (
    <section id="together" className="border-t py-8">
      <h2>{t('Вигідніше разом')}</h2>
      <p className="mb-4 text-muted-foreground">{t('Додайте комплект і застосуйте код FLU10 у кошику: знижка 10% на все.')}</p>
      <div className="grid gap-5 rounded-xl border-2 border-foreground p-4 xl:grid-cols-[1fr_15rem]">
        <div className="grid gap-4 sm:grid-cols-2">
          <ProductRow p={p}><b className="text-sm text-primary">{t('Цей товар')}</b></ProductRow>
          {items.map((x) => <ProductRow key={x.id} p={x}><input type="checkbox" aria-label={x.name} checked={on.includes(x.id)} onChange={() => setOn(on.includes(x.id) ? on.filter((y) => y !== x.id) : [...on, x.id])} className="size-5 accent-primary" /></ProductRow>)}
        </div>
        <div className="flex flex-col justify-center gap-2 rounded-lg bg-accent p-4 text-accent-foreground">
          <s>{money(sum)}</s><b className="font-heading text-3xl leading-none font-extrabold">{money(sum * 0.9)}</b>
          <Btn disabled={!sum} onClick={() => {
            if (now.stock !== 'out') addToCart(p, opts)
            chosen.forEach((x) => useShop.getState().add(x.id, defaultOpts(x)))
            useShop.getState().set({ promo: 'FLU10' })
            useUi.getState().set({ cartOpen: true })
          }}>{t('Взяти комплект')}</Btn>
        </div>
      </div>
    </section>
  )
}
