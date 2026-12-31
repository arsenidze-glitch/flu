'use client'

import { Bell, Clock, Gift, Heart, LogOut, MapPin, Package, Sparkles, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BtnLink, Crumbs, Empty, Skeleton } from '@/components/ui/kit'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'
import { cn } from '@/lib/utils'

const links = [
  ['/account', 'Профіль', User], ['/account/orders', 'Замовлення', Package], ['/account/bonus', 'Бонуси', Gift], ['/account/offers', 'Пропозиції', Sparkles], ['/account/addresses', 'Адреси', MapPin], ['/favorites', 'Обране', Heart], ['/account/viewed', 'Переглянуті', Clock], ['/account/notifications', 'Сповіщення', Bell],
] as const

export function AccountShell({ children }: { children: React.ReactNode }) {
  const t = useT()
  const pathname = usePathname()
  const router = useRouter()
  const user = useShop((s) => s.user)
  const hydrated = useUi((s) => s.hydrated)
  const open = pathname === '/account/viewed' || pathname.startsWith('/account/orders/')
  if (!hydrated) return <div className="wrap py-8"><Skeleton className="h-96" /></div>
  if (!user && !open)
    return <div className="wrap py-6"><Empty title="Увійдіть до кабінету" text="Тут зберігаються замовлення, адреси та бонуси."><BtnLink href="/login">{t('Увійти')}</BtnLink><BtnLink tone="light" href="/register">{t('Створити кабінет')}</BtnLink></Empty></div>
  return (
    <div className="wrap">
      <Crumbs items={[['Мій кабінет', '/account']]} />
      <div className="grid gap-6 lg:grid-cols-[15rem_1fr] lg:gap-10">
        <nav aria-label={t('Мій кабінет')} className="no-bar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
          {user && <p className="mb-3 hidden font-heading text-2xl leading-tight font-extrabold lg:block">{user.name}</p>}
          {links.map(([h, n, Icon]) => {
            const on = h === '/account' ? pathname === h : pathname.startsWith(h)
            return <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={cn('flex h-11 shrink-0 items-center gap-3 rounded-full px-4 font-medium', on ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary')}><Icon className="size-4.5" />{t(n)}</Link>
          })}
          {user && <button type="button" onClick={() => { useShop.getState().set({ user: null }); router.push('/') }} className="flex h-11 shrink-0 items-center gap-3 rounded-full px-4 text-muted-foreground hover:bg-secondary"><LogOut className="size-4.5" />{t('Вийти')}</button>}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}
