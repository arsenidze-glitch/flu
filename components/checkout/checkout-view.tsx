'use client'

import { Tag, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Scale } from '@/components/brand/logo'
import { CartItem } from '@/components/cart/cart-item'
import { ForYou } from '@/components/home/personal'
import { Area, Btn, BtnLink, Check, Crumbs, Empty, Field, Select, Skeleton } from '@/components/ui/kit'
import { money, plural } from '@/lib/catalog'
import { cities, deliveryMethods, paymentMethods, promoCodes, site } from '@/lib/config'
import { useT } from '@/lib/i18n'
import { useCart, useShop, useUi } from '@/lib/store'
import type { Order } from '@/lib/types'
import { cn } from '@/lib/utils'

const tile = 'relative flex cursor-pointer flex-col rounded-lg border-2 p-3 transition-colors has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:outline-2 has-focus-visible:outline-ring has-disabled:cursor-not-allowed has-disabled:opacity-45 hover:border-input'

export function CheckoutView() {
  const t = useT()
  const router = useRouter()
  const hydrated = useUi((s) => s.hydrated)
  const { city, user, promo, addresses, set } = useShop()
  const [method, setMethod] = useState<(typeof deliveryMethods)[number]['id']>('branch')
  const [payment, setPayment] = useState('card')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [address, setAddress] = useState('')
  const [bill, setBill] = useState(false)
  const hasRx = useCart().lines.some((l) => l.product.rx)
  const delivery = deliveryMethods.find((d) => d.id === (hasRx ? 'pickup' : method))!
  const cart = useCart(delivery.price)

  if (!hydrated) return <div className="wrap grid gap-6 py-8 lg:grid-cols-[1fr_24rem]"><div className="flex flex-col gap-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64" /><Skeleton className="h-48" /></div><Skeleton className="h-80" /></div>
  if (!cart.lines.length && !sending)
    return (
      <div className="flex flex-col gap-10">
        <div className="wrap"><Crumbs items={[['Кошик']]} /><h1 className="sr-only">{t('Кошик')}</h1><Empty title="Кошик порожній" text="Почніть із популярних товарів або знайдіть потрібне за симптомом."><BtnLink href="/catalog">{t('До каталогу')}</BtnLink><BtnLink tone="light" href="/#symptoms">{t('За симптомом')}</BtnLink></Empty></div>
        <ForYou />
      </div>
    )

  const applyCode = () => {
    const c = code.trim().toUpperCase()
    const rule = promoCodes[c]
    if (!rule) return setCodeError('Такого коду немає або він уже не діє')
    if (rule.min && cart.sum < rule.min) return setCodeError('Для цього коду потрібна сума від 500 ₴')
    setCodeError('')
    setCode('')
    set({ promo: c })
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const next: Record<string, string> = {}
    if (v('name').split(/\s+/).length < 2) next.name = 'Вкажіть ім’я та прізвище'
    if (!/^(\+?38)?0\d{9}$/.test(v('phone').replace(/[\s()-]/g, ''))) next.phone = 'Введіть номер у форматі 067 123 45 67'
    if (v('email') && !/^\S+@\S+\.\S+$/.test(v('email'))) next.email = 'Введіть коректну пошту'
    if (delivery.id !== 'pickup' && !address.trim()) next.address = 'Заповніть поле доставки'
    if (!f.get('terms')) next.terms = 'Потрібна ваша згода'
    setErrors(next)
    if (Object.keys(next).length) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
      return
    }
    setSending(true)
    await new Promise((r) => setTimeout(r, 1100))
    const failed = payment === 'card' && v('demo') === 'on'
    const order: Order = {
      id: `FL-${String(Date.now()).slice(-6)}`,
      date: new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).replace(' р.', ''),
      status: 0,
      lines: useShop.getState().cart,
      total: cart.total,
      delivery: delivery.name,
      address: delivery.id === 'pickup' ? site.address : `${city}, ${address}`,
      payment: paymentMethods.find((p) => p.id === payment)!.name,
      failed,
    }
    useShop.setState((s) => ({ orders: [order, ...s.orders], ...(failed ? {} : { cart: [], promo: null }) }))
    router.push(failed ? '/checkout/failed' : '/checkout/success')
  }

  const saved = addresses.filter((a) => a.city === city)
  const left = site.freeDelivery - cart.sum
  const legend = 'mb-3 font-heading text-2xl font-extrabold'
  const row = 'flex justify-between gap-4'

  return (
    <div className="wrap">
      <Crumbs items={[['Кошик і оформлення']]} />
      <h1 className="mb-5">{t('Кошик і оформлення')}</h1>
      <form noValidate onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1fr_24rem] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-9">
          <section aria-label={t('Товари')}>
            <div className="rounded-lg bg-muted p-4"><p className="mb-2">{left > 0 ? <>{t('До безкоштовної доставки')} <b>{money(left)}</b></> : <b className="text-primary">{t('Доставка безкоштовна')}</b>}</p><Scale value={cart.sum / site.freeDelivery} label={t('До безкоштовної доставки')} /></div>
            <ul>{cart.lines.map((l) => <CartItem key={l.key} item={l} />)}</ul>
          </section>
          <fieldset>
            <legend className={legend}>{t('Хто отримує')}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ім’я та прізвище" name="name" autoComplete="name" required defaultValue={user?.name} error={errors.name} />
              <Field label="Телефон" name="phone" type="tel" autoComplete="tel" placeholder="067 123 45 67" required defaultValue={user?.phone} error={errors.phone} />
              <Field label="Електронна пошта" name="email" type="email" autoComplete="email" defaultValue={user?.email} error={errors.email} hint="Надішлемо чек і статус" />
              {!user && <p className="self-center text-sm text-muted-foreground">{t('Реєстрація не потрібна.')} <Link href="/login?next=/checkout" className="font-semibold text-primary hover:underline">{t('Увійти, щоб заповнити автоматично')}</Link></p>}
            </div>
          </fieldset>
          <fieldset>
            <legend className={legend}>{t('Доставка')}</legend>
            {hasRx && <p className="mb-3 rounded-lg bg-accent p-3 text-accent-foreground">{t('У кошику є рецептурний препарат, тому доступний лише самовивіз.')}</p>}
            <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
              {deliveryMethods.map((d) => (
                <label key={d.id} className={tile}>
                  <input type="radio" name="delivery" checked={delivery.id === d.id} disabled={hasRx && d.id !== 'pickup'} onChange={() => { setMethod(d.id); setAddress(''); setErrors({}) }} className="sr-only" />
                  <b className="leading-tight">{t(d.name)}</b><span className="text-sm text-muted-foreground">{t(d.note)}</span><span className="mt-auto pt-2 font-semibold">{!d.price || cart.freeDelivery ? t('Безкоштовно') : money(d.price)}</span>
                </label>
              ))}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-[14rem_1fr]">
              {delivery.id === 'pickup' ? <p className="col-span-full rounded-lg bg-muted p-4"><b>{t('Аптека')}</b>, {t(site.address)}. {t(site.hours)}</p> : (
                <>
                  <Select label="Місто" value={city} onChange={(e) => set({ city: e.target.value })}>{cities.map((c) => <option key={c} value={c}>{t(c)}</option>)}</Select>
                  <Field label={delivery.field} name="address" autoComplete="street-address" required value={address} onChange={(e) => setAddress(e.target.value)} error={errors.address} inputMode={delivery.id === 'courier' ? 'text' : 'numeric'} />
                  {delivery.id === 'courier' && saved.length > 0 && <div className="col-span-full flex flex-wrap gap-2">{saved.map((a) => <Btn key={a.id} tone="soft" size="sm" onClick={() => setAddress(a.text)}>{a.title}: {a.text}</Btn>)}</div>}
                </>
              )}
            </div>
          </fieldset>
          <fieldset>
            <legend className={legend}>{t('Оплата')}</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {paymentMethods.map((p) => <label key={p.id} className={tile}><input type="radio" name="payment" checked={payment === p.id} onChange={() => setPayment(p.id)} className="sr-only" /><b>{t(p.name)}</b><span className="text-sm text-muted-foreground">{t(p.note)}</span></label>)}
            </div>
            {payment === 'card' && <Check name="demo" className="mt-3 text-sm text-muted-foreground">{t('Демо: показати сценарій неуспішної оплати')}</Check>}
          </fieldset>
          <Area label="Коментар до замовлення" name="comment" placeholder={t('Наприклад: не телефонуйте, напишіть у месенджер')} />
        </div>

        <aside aria-label={t('Підсумок')} className="flex flex-col gap-4 rounded-xl bg-muted p-5 pb-24 lg:sticky lg:top-24 lg:pb-5">
          {promo && promoCodes[promo] ? (
            <div className="flex items-center gap-2 rounded-lg bg-accent p-3 text-accent-foreground"><Tag className="size-5" /><span className="flex-1"><b>{promo}</b><span className="block text-sm">{t(cart.promoValid ? promoCodes[promo].label : 'Для цього коду потрібна сума від 500 ₴')}</span></span><button type="button" aria-label={t('Прибрати код')} onClick={() => set({ promo: null })} className="grid size-9 place-items-center"><X className="size-4" /></button></div>
          ) : (
            <div>
              <label htmlFor="promo" className="mb-1.5 block text-sm font-medium">{t('Промокод')}</label>
              <div className="flex gap-2"><input id="promo" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); applyCode() } }} aria-invalid={!!codeError} aria-describedby="promo-note" placeholder="FLU10" className="field uppercase" /><Btn tone="outline" onClick={applyCode}>{t('Додати')}</Btn></div>
              <p id="promo-note" className={cn('mt-1.5 text-sm', codeError ? 'text-destructive' : 'text-muted-foreground')}>{codeError ? t(codeError) : `${t('Спробуйте')}: FLU10, MALYNA, LEMON`}</p>
            </div>
          )}
          <dl className="flex flex-col gap-2">
            <div className={row}><dt>{cart.count} {t(plural(cart.count, 'товар', 'товари', 'товарів'))}</dt><dd>{money(cart.full)}</dd></div>
            {cart.saved > 0 && <div className={cn(row, 'text-destructive')}><dt>{t('Знижка на товари')}</dt><dd>−{money(cart.saved)}</dd></div>}
            {cart.promoOff > 0 && <div className={cn(row, 'text-destructive')}><dt>{t('Промокод')}</dt><dd>−{money(cart.promoOff)}</dd></div>}
            <div className={row}><dt>{t('Доставка')}</dt><dd>{cart.delivery ? money(cart.delivery) : t('Безкоштовно')}</dd></div>
            <div className="ruler h-2.5 text-foreground/40" />
            <div className="flex items-end justify-between"><dt className="font-semibold">{t('До сплати')}</dt><dd className="font-heading text-4xl leading-none font-extrabold tabular-nums">{money(cart.total)}</dd></div>
          </dl>
          <div>
            <Check name="terms" defaultChecked aria-invalid={!!errors.terms}><span className="text-sm">{t('Погоджуюся з')} <Link href="/offer" className="underline">{t('офертою')}</Link> {t('та')} <Link href="/privacy" className="underline">{t('політикою конфіденційності')}</Link></span></Check>
            {errors.terms && <p className="text-sm text-destructive">{t(errors.terms)}</p>}
          </div>
          <Btn type="submit" size="lg" loading={sending} className="hidden lg:inline-flex">{t(payment === 'cod' ? 'Підтвердити замовлення' : 'Підтвердити й оплатити')}</Btn>
          <button type="button" onClick={() => setBill(!bill)} aria-expanded={bill} className="text-left text-sm text-primary hover:underline">{t('Чому сума може змінитися?')}</button>
          {bill && <p className="text-sm">{t('Якщо товару не виявиться в аптеці, фармацевт зателефонує й запропонує заміну або поверне різницю.')}</p>}
          <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t bg-background p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
            <b className="font-heading text-2xl font-extrabold whitespace-nowrap">{money(cart.total)}</b><Btn type="submit" size="lg" loading={sending} className="min-w-0 flex-1 shrink">{t('Підтвердити')}</Btn>
          </div>
        </aside>
      </form>
    </div>
  )
}
