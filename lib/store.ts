'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { promoCodes, site } from './config'
import { detailLines, lineKey } from './catalog'
import type { CartLine, Opts, Order } from './types'

export type Lang = 'uk' | 'ru'
export interface User {
  name: string
  email: string
  phone: string
  birthday?: string
}
export interface Address {
  id: string
  title: string
  city: string
  text: string
}

interface ShopState {
  cart: CartLine[]
  fav: string[]
  compare: string[]
  viewed: string[]
  searches: string[]
  notify: string[]
  lang: Lang
  city: string
  promo: string | null
  user: User | null
  orders: Order[]
  addresses: Address[]
  settings: Record<string, boolean>
  add: (id: string, opts: Opts, qty?: number) => void
  setQty: (key: string, qty: number) => void
  toggleFav: (id: string) => boolean
  toggleCompare: (id: string) => 'added' | 'removed' | 'full'
  view: (id: string) => void
  remember: (q: string) => void
  set: (patch: Partial<ShopState>) => void
}

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      fav: [],
      compare: [],
      viewed: [],
      searches: [],
      notify: [],
      lang: 'uk',
      city: 'Київ',
      promo: null,
      user: null,
      orders: [],
      addresses: [],
      settings: { orders: true, stock: true, promo: false, sms: true },
      add: (id, opts, qty = 1) => {
        const key = lineKey({ id, opts })
        const cart = get().cart
        set({
          cart: cart.some((l) => lineKey(l) === key)
            ? cart.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(99, l.qty + qty) } : l))
            : [...cart, { id, opts, qty }],
        })
      },
      setQty: (key, qty) =>
        set({ cart: qty < 1 ? get().cart.filter((l) => lineKey(l) !== key) : get().cart.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(99, qty) } : l)) }),
      toggleFav: (id) => {
        const has = get().fav.includes(id)
        set({ fav: has ? get().fav.filter((x) => x !== id) : [id, ...get().fav] })
        return !has
      },
      toggleCompare: (id) => {
        const list = get().compare
        if (list.includes(id)) {
          set({ compare: list.filter((x) => x !== id) })
          return 'removed'
        }
        if (list.length >= 6) return 'full'
        set({ compare: [...list, id] })
        return 'added'
      },
      view: (id) => set({ viewed: [id, ...get().viewed.filter((x) => x !== id)].slice(0, 16) }),
      remember: (q) => q.trim() && set({ searches: [q.trim(), ...get().searches.filter((x) => x !== q.trim())].slice(0, 6) }),
      set: (patch) => set(patch),
    }),
    { name: 'flu-shop', version: 1, skipHydration: true },
  ),
)

export interface Toast {
  id: number
  text: string
  image?: string
  href?: string
  action?: string
  onAction?: () => void
  error?: boolean
}
interface UiState {
  toasts: Toast[]
  cartOpen: boolean
  menuOpen: boolean
  quick: string | null
  hydrated: boolean
  toast: (t: Omit<Toast, 'id'>) => void
  dismiss: (id: number) => void
  set: (patch: Partial<UiState>) => void
}

let toastId = 0
export const useUi = create<UiState>()((set, get) => ({
  toasts: [],
  cartOpen: false,
  menuOpen: false,
  quick: null,
  hydrated: false,
  toast: (t) => {
    const id = ++toastId
    set({ toasts: [...get().toasts.slice(-2), { ...t, id }] })
    setTimeout(() => get().dismiss(id), 4500)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  set: (patch) => set(patch),
}))

export function cartTotals(cart: CartLine[], promo: string | null, deliveryPrice = 0) {
  const lines = detailLines(cart)
  const sum = lines.reduce((s, l) => s + l.price * l.line.qty, 0)
  const full = lines.reduce((s, l) => s + (l.old ?? l.price) * l.line.qty, 0)
  const code = promo ? promoCodes[promo] : undefined
  const promoValid = !!code && (!code.min || sum >= code.min)
  const promoOff = promoValid ? Math.round(code.amount ?? (sum * (code.percent ?? 0)) / 100) : 0
  const freeDelivery = sum >= site.freeDelivery || (promoValid && !!code.freeDelivery)
  const delivery = freeDelivery ? 0 : deliveryPrice
  return { lines, sum, full, saved: full - sum, promoOff, promoValid, freeDelivery, delivery, total: sum - promoOff + delivery, count: cart.reduce((s, l) => s + l.qty, 0) }
}
export const useCart = (deliveryPrice = 0) => {
  const cart = useShop((s) => s.cart)
  const promo = useShop((s) => s.promo)
  return cartTotals(cart, promo, deliveryPrice)
}
