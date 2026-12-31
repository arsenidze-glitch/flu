'use client'

import { ChevronDown, GitCompareArrows, Heart, LayoutGrid, MapPin, Phone, ShoppingBasket, User, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Logo } from '@/components/brand/logo'
import { Btn, Modal } from '@/components/ui/kit'
import { symptoms } from '@/data/content'
import { money } from '@/lib/catalog'
import { cities, site } from '@/lib/config'
import { useT } from '@/lib/i18n'
import { useCart, useShop, useUi } from '@/lib/store'
import { cn } from '@/lib/utils'
import { MegaMenu } from './mega-menu'
import { SearchBox } from './search-box'

const util: [string, string][] = [['Доставка й оплата', '/delivery'], ['Повернення', '/warranty'], ['Поради', '/blog'], ['Питання', '/faq'], ['Контакти', '/contacts']]
const promo: [string, string][] = [['Акції', '/promotions'], ['Розпродаж', '/sale'], ['Новинки', '/new'], ['Бренди', '/brands']]

export function LangSwitch() {
  const { lang, set } = useShop()
  return (
    <div role="group" aria-label="Мова / Язык" className="flex text-sm">
      {(['uk', 'ru'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => set({ lang: l })} className={cn('h-8 rounded-full px-2.5 font-semibold', lang === l ? 'bg-accent text-accent-foreground' : 'hover:underline')}>
          {l === 'uk' ? 'UA' : 'RU'}
        </button>
      ))}
    </div>
  )
}

export function CityButton({ className }: { className?: string }) {
  const { city, set } = useShop()
  const [open, setOpen] = useState(false)
  const t = useT()
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn('inline-flex h-9 items-center gap-1.5 text-sm font-medium hover:underline', className)}>
        <MapPin className="size-4" /> {t(city)} <ChevronDown className="size-3.5" />
      </button>
      {open && (
        <Modal title="Куди доставити?" onClose={() => setOpen(false)} className="max-w-lg">
          <div className="grid grid-cols-2 gap-2">
            {cities.map((c) => (
              <Btn key={c} tone={c === city ? 'primary' : 'soft'} onClick={() => { set({ city: c }); setOpen(false) }}>
                {t(c)}
              </Btn>
            ))}
          </div>
        </Modal>
      )}
    </>
  )
}

function Icon({ href, label, count, children }: { href: string; label: string; count?: number; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={count ? `${label}: ${count}` : label} className="relative flex h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-2 hover:bg-secondary xl:px-2.5">
      {children}
      <span className="hidden text-xs leading-none text-muted-foreground xl:block">{label}</span>
      {!!count && <span className="absolute top-0 right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-destructive px-1 text-xs leading-none font-bold text-destructive-foreground">{count}</span>}
    </Link>
  )
}

export function Header() {
  const t = useT()
  const pathname = usePathname()
  const [menu, setMenu] = useState(false)
  const fav = useShop((s) => s.fav.length)
  const compare = useShop((s) => s.compare.length)
  const user = useShop((s) => s.user)
  const ui = useUi()
  const { sum, count } = useCart()
  const level = Math.min(1, sum / site.freeDelivery)

  useEffect(() => setMenu(false), [pathname])
  useEffect(() => {
    if (!menu) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menu])

  return (
    <>
      <div className="hidden bg-foreground text-background lg:block">
        <div className="wrap flex h-10 items-center gap-6 text-sm">
          <CityButton />
          <a href={site.phoneHref} className="inline-flex items-center gap-1.5 font-semibold hover:underline">
            <Phone className="size-4" /> {site.phone}
          </a>
          <span className="hidden text-background/75 xl:block">{t('Фармацевт на зв’язку')} {t(site.hours)}</span>
          <nav aria-label={t('Покупцям')} className="ml-auto flex gap-5">
            {util.map(([n, h]) => <Link key={h} href={h} className="hover:underline">{t(n)}</Link>)}
          </nav>
          <LangSwitch />
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-background">
        <div className="wrap flex h-15 items-center gap-3 lg:h-19 lg:gap-5">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5 text-primary">
            <Logo level={level} className="h-9 lg:h-11" />
            <span className="hidden text-xs leading-tight font-semibold sm:block lg:hidden 2xl:block">
              flu.com.ua<br />
              <span className="font-normal text-muted-foreground">{t(site.tagline)}</span>
            </span>
          </Link>
          <div className="flex min-w-0 flex-1 items-center rounded-full bg-primary p-1">
            <button type="button" aria-expanded={menu} aria-controls="mega" onClick={() => setMenu(!menu)} className="hidden h-10 shrink-0 items-center gap-2 rounded-full pr-5 pl-4 font-semibold text-primary-foreground hover:bg-foreground lg:inline-flex">
              {menu ? <X className="size-5" /> : <LayoutGrid className="size-5" />} {t('Каталог')}
            </button>
            <SearchBox onFocus={() => setMenu(false)} />
          </div>
          <nav aria-label={t('Моє')} className="hidden items-center lg:flex">
            <Icon href={user ? '/account' : '/login'} label={user ? user.name.split(' ')[0] : t('Увійти')}><User className="size-5" /></Icon>
            <Icon href="/compare" label={t('Порівняння')} count={compare}><GitCompareArrows className="size-5" /></Icon>
            <Icon href="/favorites" label={t('Обране')} count={fav}><Heart className="size-5" /></Icon>
          </nav>
          <button type="button" onClick={() => ui.set({ cartOpen: true })} aria-label={`${t('Кошик')}: ${count}`} className="hidden h-12 shrink-0 items-stretch overflow-hidden rounded-full border-2 border-foreground font-semibold transition-colors hover:border-primary lg:flex">
            <span className="grid min-w-22 place-items-center px-3 tabular-nums">{money(sum)}</span>
            <span className="flex items-center gap-1.5 bg-accent px-3.5 text-accent-foreground"><ShoppingBasket className="size-5" /> {count}</span>
          </button>
          <Link href="/favorites" aria-label={t('Обране')} className="relative grid size-11 shrink-0 place-items-center lg:hidden">
            <Heart className="size-6" />
            {fav > 0 && <span className="absolute top-0.5 right-0 grid size-5 place-items-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">{fav}</span>}
          </Link>
        </div>
        <FreeScale level={level} />
        {menu && <MegaMenu onClose={() => setMenu(false)} />}
      </header>

      <div className="hidden border-b lg:block">
        <div className="wrap no-bar flex h-12 items-center gap-1 overflow-x-auto text-[15px]">
          <span className="mr-2 text-sm text-muted-foreground">{t('Що турбує?')}</span>
          {symptoms.map((s) => (
            <Link key={s.id} href={`/?symptom=${s.id}#symptoms`} className="rounded-full px-3 py-1.5 font-medium whitespace-nowrap hover:bg-secondary">
              {t(s.name)}
            </Link>
          ))}
          <span className="mx-auto" />
          {promo.map(([n, h], i) => (
            <Link key={h} href={h} className={cn('rounded-full px-3 py-1.5 font-semibold whitespace-nowrap hover:bg-secondary', i < 2 && 'text-destructive')}>
              {t(n)}
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

function FreeScale({ level }: { level: number }) {
  return (
    <div aria-hidden="true" className="relative h-2.5 border-b border-foreground/25">
      <div className="ruler absolute inset-0 rotate-180 text-foreground/25" />
      <div className="absolute bottom-0 left-0 h-1 rounded-r-full bg-destructive transition-[width] duration-700" style={{ width: `${level * 100}%` }} />
    </div>
  )
}
