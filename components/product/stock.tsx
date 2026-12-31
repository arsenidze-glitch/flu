'use client'

import { useT } from '@/lib/i18n'
import type { Stock } from '@/lib/types'
import { cn } from '@/lib/utils'

export const stockText: Record<Stock, string> = { in: 'В наявності', low: 'Закінчується', order: 'Під замовлення, 3–5 днів', out: 'Немає в наявності' }
const level: Record<Stock, string> = { in: 'w-full bg-primary', low: 'w-1/3 bg-destructive', order: 'w-2/3 bg-accent', out: 'w-0' }

export function StockLine({ stock, className }: { stock: Stock; className?: string }) {
  const t = useT()
  return (
    <span className={cn('flex items-center gap-1.5 text-sm', stock === 'out' ? 'text-muted-foreground' : 'text-foreground', className)}>
      <span aria-hidden="true" className="flex h-1.5 w-5 shrink-0 overflow-hidden rounded-full bg-border"><span className={cn('rounded-full', level[stock])} /></span>
      {t(stockText[stock])}
    </span>
  )
}
