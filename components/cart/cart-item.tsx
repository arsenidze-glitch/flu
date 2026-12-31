'use client'

import { Heart, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Stepper } from '@/components/ui/kit'
import { money, type detailLines } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'

export function CartItem({ item, compact }: { item: ReturnType<typeof detailLines>[number]; compact?: boolean }) {
  const { product: p, line, key, price, old, image, label, stock } = item
  const t = useT()
  const shop = useShop.getState()
  const remove = () => {
    shop.setQty(key, 0)
    useUi.getState().toast({ text: 'Товар прибрано', image, action: 'Повернути', onAction: () => useShop.getState().add(line.id, line.opts, line.qty) })
  }
  const toFav = () => {
    if (!shop.fav.includes(p.id)) shop.toggleFav(p.id)
    shop.setQty(key, 0)
    useUi.getState().toast({ text: 'Перенесено в обране', action: 'Дивитися', href: '/favorites' })
  }
  const icon = 'grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-secondary'
  return (
    <li className="flex gap-3 border-b py-4 last:border-0">
      <Link href={`/product/${p.slug}`} className="size-20 shrink-0 rounded-lg bg-muted p-1.5"><Image src={image} alt="" width={80} height={80} className="pack" /></Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link href={`/product/${p.slug}`} className="leading-snug hover:text-primary">{p.name}</Link>
        <p className="text-sm text-muted-foreground">
          {label}{label && !compact && ' · '}{!compact && p.sku}
          {stock === 'order' && <span className="block text-foreground">{t('Під замовлення, 3–5 днів')}</span>}
          {p.rx && <span className="block font-semibold text-destructive">{t('Лише самовивіз за е-рецептом')}</span>}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <Stepper value={line.qty} onChange={(n) => shop.setQty(key, n)} />
          <button type="button" onClick={toFav} aria-label={t('Перенести в обране')} title={t('Перенести в обране')} className={icon}><Heart className="size-4.5" /></button>
          <button type="button" onClick={remove} aria-label={t('Видалити')} title={t('Видалити')} className={icon}><Trash2 className="size-4.5" /></button>
          <span className="ml-auto text-right leading-tight"><b className="text-lg">{money(price * line.qty)}</b>{old && <s className="block text-sm text-muted-foreground">{money(old * line.qty)}</s>}</span>
        </div>
      </div>
    </li>
  )
}
