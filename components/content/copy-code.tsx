'use client'

import { Check, Tag } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'

export function CopyCode({ code }: { code: string }) {
  const t = useT()
  const on = useShop((s) => s.promo === code)
  return (
    <button type="button" aria-pressed={on} onClick={() => { useShop.getState().set({ promo: code }); useUi.getState().toast({ text: 'Код додано до кошика' }) }} className="flex h-13 items-center gap-3 rounded-full bg-background px-5 font-bold text-foreground hover:text-primary">
      {on ? <Check className="size-5" /> : <Tag className="size-5" />} {code} <span className="font-normal">{t(on ? 'Застосовано' : 'Застосувати')}</span>
    </button>
  )
}
