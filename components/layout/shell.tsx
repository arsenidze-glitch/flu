'use client'

import { ChevronRight, Heart, Home, LayoutGrid, Phone, ShoppingBasket, User, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Scale } from '@/components/brand/logo'
import { CartItem } from '@/components/cart/cart-item'
import { QuickView } from '@/components/product/quick-view'
import { Btn, BtnLink, Empty, Modal } from '@/components/ui/kit'
import { categories, money, scoped } from '@/lib/catalog'
import { site } from '@/lib/config'
import { useT } from '@/lib/i18n'
import { useCart, useShop, useUi } from '@/lib/store'
import { cn } from '@/lib/utils'
import { CityButton, LangSwitch } from './header'

export function Shell() {
  const pathname = usePathname()
  const ui = useUi()
  const lang = useShop((s) => s.lang)

  useEffect(() => {
    Promise.resolve(useShop.persist.rehydrate()).then(() => useUi.getState().set({ hydrated: true }))
  }, [])
  useEffect(() => useUi.getState().set({ cartOpen: false, menuOpen: false, quick: null }), [pathname])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return (
    <>
      <BottomNav hidden={pathname.startsWith('/product/') || pathname === '/checkout'} />
      {ui.cartOpen && <MiniCart />}
      {ui.menuOpen && <MobileMenu />}
      {ui.quick && <QuickView key={ui.quick} id={ui.quick} />}
      <Toasts />
    </>
  )
}

function BottomNav({ hidden }: { hidden: boolean }) {
  const t = useT()
  const pathname = usePathname()
  const ui = useUi()
  const { count } = useCart()
  const user = useShop((s) => s.user)
  if (hidden) return null
  const cls = (on: boolean) => cn('relative flex h-15 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium', on ? 'text-primary' : 'text-muted-foreground')
  return (
    <nav aria-label={t('Основна навігація')} className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
      <Link href="/" className={cls(pathname === '/')}><Home className="size-5" />{t('Головна')}</Link>
      <button type="button" onClick={() => ui.set({ menuOpen: true })} className={cls(pathname.startsWith('/catalog'))}><LayoutGrid className="size-5" />{t('Каталог')}</button>
      <button type="button" onClick={() => ui.set({ cartOpen: true })} className={cls(false)}>
        <span className="flex h-7 items-center gap-1 rounded-full bg-accent px-3 text-accent-foreground"><ShoppingBasket className="size-5" />{count > 0 && <b>{count}</b>}</span>{t('Кошик')}
      </button>
      <Link href="/favorites" className={cls(pathname === '/favorites')}><Heart className="size-5" />{t('Обране')}</Link>
      <Link href={user ? '/account' : '/login'} className={cls(pathname.startsWith('/account'))}><User className="size-5" />{t('Кабінет')}</Link>
    </nav>
  )
}

function MobileMenu() {
  const t = useT()
  const [active, setActive] = useState(categories[0])
  const close = () => useUi.getState().set({ menuOpen: false })
  return (
    <Modal side="full" title="Каталог" onClose={close} footer={<div className="flex items-center justify-between"><CityButton /><LangSwitch /><a href={site.phoneHref} aria-label={site.phone} className="grid size-10 place-items-center rounded-full bg-secondary"><Phone className="size-4" /></a></div>}>
      <div className="-mx-4 -my-4 grid min-h-full grid-cols-[6.5rem_1fr]">
        <ul className="bg-muted">
          {categories.map((c) => (
            <li key={c.slug}>
              <button type="button" aria-pressed={c.slug === active.slug} onClick={() => setActive(c)} className={cn('flex min-h-22 w-full flex-col items-center justify-center gap-1 px-1.5 py-2 text-center text-xs leading-tight', c.slug === active.slug && 'bg-background font-bold text-primary')}>
                <Image src={c.image} alt="" width={44} height={44} className="pack" />{t(c.name)}
              </button>
            </li>
          ))}
        </ul>
        <div className="p-4">
          <Link href={`/catalog/${active.slug}`} onClick={close} className="flex min-h-11 items-center justify-between font-heading text-xl font-extrabold">{t(active.name)}<ChevronRight className="size-5" /></Link>
          <ul>
            {active.subs.map((s) => (
              <li key={s.slug} className="border-t">
                <Link href={`/catalog/${active.slug}/${s.slug}`} onClick={close} className="flex min-h-16 items-center gap-3">
                  <Image src={s.image} alt="" width={48} height={48} className="pack" /><span className="flex-1 font-medium">{t(s.name)}</span>
                  <span className="text-sm text-muted-foreground">{scoped({ cat: active.slug, sub: s.slug }).length}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col border-t pt-3 font-medium">
            {[['Акції', '/promotions'], ['Розпродаж', '/sale'], ['Новинки', '/new'], ['Бренди', '/brands'], ['Порівняння', '/compare'], ['Поради', '/blog'], ['Доставка й оплата', '/delivery'], ['Контакти', '/contacts']].map(([n, h]) => <Link key={h} href={h} onClick={close} className="flex min-h-11 items-center">{t(n)}</Link>)}
          </div>
        </div>
      </div>
    </Modal>
  )
}

function MiniCart() {
  const t = useT()
  const { lines, sum, saved } = useCart()
  const left = site.freeDelivery - sum
  const close = () => useUi.getState().set({ cartOpen: false })
  return (
    <Modal side="right" title="Кошик" onClose={close} footer={lines.length > 0 && (
      <div className="flex flex-col gap-3">
        <div className="flex items-end justify-between"><span>{t('Разом')}{saved > 0 && <span className="block text-sm text-destructive">{t('Ваша вигода')} {money(saved)}</span>}</span><b className="font-heading text-3xl font-extrabold">{money(sum)}</b></div>
        <BtnLink href="/checkout" size="lg">{t('Оформити замовлення')}</BtnLink>
        <Btn tone="ghost" size="sm" onClick={close}>{t('Продовжити покупки')}</Btn>
      </div>
    )}>
      {lines.length === 0 ? (
        <Empty title="Кошик порожній" text="Почніть із популярних товарів або знайдіть потрібне за симптомом."><BtnLink href="/catalog">{t('До каталогу')}</BtnLink></Empty>
      ) : (
        <>
          <div className="mb-3 rounded-lg bg-muted p-3">
            <p className="mb-2 text-sm">{left > 0 ? <>{t('До безкоштовної доставки')} <b>{money(left)}</b></> : <b className="text-primary">{t('Доставка безкоштовна')}</b>}</p>
            <Scale value={sum / site.freeDelivery} label={t('До безкоштовної доставки')} />
          </div>
          <ul>{lines.map((l) => <CartItem key={l.key} item={l} compact />)}</ul>
        </>
      )}
    </Modal>
  )
}

function Toasts() {
  const { toasts, dismiss } = useUi()
  const t = useT()
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 top-3 z-50 flex flex-col items-end gap-2 lg:top-24 lg:right-8 lg:left-auto">
      {toasts.map((x) => (
        <div key={x.id} className={cn('pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl p-3 shadow-xl [animation:pop_.25s]', x.error ? 'bg-destructive text-destructive-foreground' : 'bg-foreground text-background')}>
          {x.image && <span className="size-11 shrink-0 rounded-lg bg-background p-0.5"><Image src={x.image} alt="" width={44} height={44} /></span>}
          <p className="flex-1 text-sm leading-snug">{t(x.text)}</p>
          {x.action && (x.href ? <Link href={x.href} className="text-sm font-semibold text-accent">{t(x.action)}</Link> : <button type="button" onClick={() => { x.onAction?.(); dismiss(x.id) }} className="text-sm font-semibold text-accent">{t(x.action)}</button>)}
          <button type="button" aria-label={t('Закрити')} onClick={() => dismiss(x.id)} className="grid size-8 place-items-center"><X className="size-4" /></button>
        </div>
      ))}
    </div>
  )
}
