'use client'

import { BellRing, CalendarClock, Check, GitCompareArrows, Heart, Minus, Plus, ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { Btn, Field, Modal } from '@/components/ui/kit'
import { lineKey, money, resolve } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'
import type { Opts, Product } from '@/lib/types'
import { cn } from '@/lib/utils'

export function addToCart(p: Product, opts: Opts, qty = 1) {
  useShop.getState().add(p.id, opts, qty)
  const ui = useUi.getState()
  ui.toast({ text: 'Додано в кошик', image: resolve(p, opts).image, action: 'Відкрити', onAction: () => ui.set({ cartOpen: true }) })
}

export function FavButton({ id, className }: { id: string; className?: string }) {
  const on = useShop((s) => s.fav.includes(id))
  const t = useT()
  return (
    <button type="button" aria-pressed={on} aria-label={t('В обране')} title={t('В обране')} onClick={() => { const added = useShop.getState().toggleFav(id); useUi.getState().toast({ text: added ? 'Збережено в обраному' : 'Прибрано з обраного', action: added ? 'Дивитися' : undefined, href: '/favorites' }) }} className={cn('grid size-10 place-items-center rounded-full transition-colors hover:bg-background hover:text-destructive', on && 'text-destructive', className)}>
      <Heart className={cn('size-5', on && 'fill-current')} />
    </button>
  )
}

export function CompareButton({ id, className }: { id: string; className?: string }) {
  const on = useShop((s) => s.compare.includes(id))
  const t = useT()
  return (
    <button type="button" aria-pressed={on} aria-label={t('Порівняти')} title={t('Порівняти')} onClick={() => {
      const r = useShop.getState().toggleCompare(id)
      useUi.getState().toast(r === 'full' ? { text: 'Можна порівняти до 6 товарів', error: true } : { text: r === 'added' ? 'Додано до порівняння' : 'Прибрано з порівняння', action: r === 'added' ? 'Дивитися' : undefined, href: '/compare' })
    }} className={cn('grid size-10 place-items-center rounded-full transition-colors hover:bg-background hover:text-primary', on && 'text-primary', className)}>
      {on ? <Check className="size-5" /> : <GitCompareArrows className="size-5" />}
    </button>
  )
}

export function NotifyButton({ p, className, wide }: { p: Product; className?: string; wide?: boolean }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const on = useShop((s) => s.notify.includes(p.id))
  const user = useShop((s) => s.user)
  const t = useT()
  return (
    <>
      <button type="button" disabled={on} onClick={() => setOpen(true)} className={cn('flex h-11 w-full items-center justify-center gap-2 rounded-full bg-secondary px-3 text-sm font-semibold hover:bg-border', wide && 'h-13 text-base', className)}>
        {on ? <Check className="size-4" /> : <BellRing className="size-4" />}
        {t(on ? 'Повідомимо' : 'Сповістити')}
      </button>
      {open && (
        <Modal title="Повідомити про надходження" onClose={() => setOpen(false)} className="max-w-md">
          <form noValidate className="flex flex-col gap-4" onSubmit={(e) => {
            e.preventDefault()
            if (!/^\S+@\S+\.\S+$/.test(String(new FormData(e.currentTarget).get('email')))) return setError('Введіть коректну пошту')
            useShop.setState((s) => ({ notify: [...s.notify, p.id] }))
            setOpen(false)
            useUi.getState().toast({ text: 'Повідомимо, щойно товар з’явиться' })
          }}>
            <p>{p.name}</p>
            <Field label="Електронна пошта" name="email" type="email" required defaultValue={user?.email} error={error} />
            <Btn type="submit">{t('Повідомити мене')}</Btn>
          </form>
        </Modal>
      )}
    </>
  )
}

/** Two-tone capsule: price on one half, action on the other. Turns into a stepper once the item is in the cart. */
export function Capsule({ p, opts, big, className }: { p: Product; opts: Opts; big?: boolean; className?: string }) {
  const t = useT()
  const { price, stock } = resolve(p, opts)
  const key = lineKey({ id: p.id, opts })
  const qty = useShop((s) => s.cart.find((l) => lineKey(l) === key)?.qty ?? 0)
  const h = big ? 'h-14' : 'h-11'
  if (stock === 'out') return <NotifyButton p={p} wide={big} className={className} />
  if (qty > 0)
    return (
      <div className={cn('flex w-full items-center justify-between rounded-full bg-primary p-1 text-primary-foreground', h, className)}>
        <button type="button" aria-label={t('Зменшити кількість')} onClick={() => useShop.getState().setQty(key, qty - 1)} className="grid aspect-square h-full place-items-center rounded-full hover:bg-foreground"><Minus className="size-4" /></button>
        <span aria-live="polite" className="text-sm leading-tight font-semibold tabular-nums">{qty} <span className="max-sm:sr-only">× {money(price)}</span></span>
        <button type="button" aria-label={t('Збільшити кількість')} onClick={() => useShop.getState().setQty(key, qty + 1)} className="grid aspect-square h-full place-items-center rounded-full hover:bg-foreground"><Plus className="size-4" /></button>
      </div>
    )
  return (
    <button type="button" onClick={() => addToCart(p, opts)} aria-label={`${t(p.rx ? 'Забронювати' : stock === 'order' ? 'Замовити' : 'В кошик')}: ${p.name}, ${price} ₴`} className={cn('group/cap flex w-full items-stretch overflow-hidden rounded-full border-2 border-foreground transition-colors hover:border-primary active:translate-y-px', h, className)}>
      <span className={cn('grid flex-1 place-items-center font-heading font-extrabold tabular-nums', big ? 'text-2xl' : 'text-lg sm:text-xl')}>{money(price)}</span>
      <span className={cn('flex items-center justify-center gap-2 px-3 text-sm font-semibold transition-colors sm:px-4', stock === 'order' ? 'bg-accent text-accent-foreground' : 'bg-foreground text-background', 'group-hover/cap:bg-primary group-hover/cap:text-primary-foreground')}>
        {stock === 'order' ? <CalendarClock className="size-5" /> : <ShoppingBasket className="size-5" />}
        {big && t(p.rx ? 'Забронювати' : stock === 'order' ? 'Замовити' : 'В кошик')}
      </span>
    </button>
  )
}
