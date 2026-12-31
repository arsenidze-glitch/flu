'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Face } from '@/components/brand/logo'
import { ForYou } from '@/components/home/personal'
import { Btn, BtnLink, Skeleton } from '@/components/ui/kit'
import { money } from '@/lib/catalog'
import { site } from '@/lib/config'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'

export function Result({ ok }: { ok: boolean }) {
  const t = useT()
  const router = useRouter()
  const hydrated = useUi((s) => s.hydrated)
  const order = useShop((s) => s.orders.find((o) => !!o.failed === !ok))
  const [busy, setBusy] = useState(false)
  if (!hydrated) return <div className="wrap py-8"><Skeleton className="h-96" /></div>
  const retry = async () => {
    setBusy(true)
    await new Promise((r) => setTimeout(r, 1000))
    useShop.setState((s) => ({ cart: [], promo: null, orders: s.orders.map((o) => (o.id === order?.id ? { ...o, failed: false } : o)) }))
    router.push('/checkout/success')
  }
  return (
    <div className="flex flex-col gap-12 pt-6">
      <div className="wrap">
        <div className={`grid items-center gap-8 rounded-xl p-6 md:grid-cols-[auto_1fr] md:p-12 ${ok ? 'bg-accent text-accent-foreground' : 'bg-muted'}`}>
          <Face mood={ok ? 'happy' : 'sad'} className={ok ? 'w-36 md:w-60' : 'w-36 text-destructive md:w-60 [&_.stroke-background]:stroke-muted'} />
          <div className="flex flex-col items-start gap-4">
            <h1 className="text-4xl md:text-5xl">{t(ok ? 'Замовлення прийнято' : 'Оплата не пройшла')}</h1>
            {order ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1"><dt>{t('Номер')}</dt><dd className="font-bold">{order.id}</dd><dt>{t('Доставка')}</dt><dd>{t(order.delivery)}, {order.address}</dd><dt>{t('Оплата')}</dt><dd>{t(order.payment)}</dd><dt>{t('Сума')}</dt><dd className="font-bold">{money(order.total)}</dd></dl>
            ) : <p>{t('Останнє замовлення не знайдено на цьому пристрої.')}</p>}
            <p className="max-w-lg">{t(ok ? 'Надішлемо SMS, коли замовлення зберуть. Якщо виникнуть питання, фармацевт зателефонує.' : 'Гроші не списано, товари залишилися в кошику. Спробуйте ще раз або змініть спосіб оплати.')}</p>
            <div className="flex flex-wrap gap-2">
              {ok ? <>{order && <BtnLink href={`/account/orders/${order.id}`}>{t('Відстежити замовлення')}</BtnLink>}<BtnLink tone="light" href="/catalog">{t('Продовжити покупки')}</BtnLink></> : <>{order && <Btn loading={busy} onClick={retry}>{t('Спробувати ще раз')}</Btn>}<BtnLink tone="outline" href="/checkout">{t('Змінити спосіб оплати')}</BtnLink><a href={site.phoneHref} className="self-center px-2 font-semibold hover:underline">{site.phone}</a></>}
            </div>
          </div>
        </div>
      </div>
      <ForYou />
    </div>
  )
}
