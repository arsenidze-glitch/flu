'use client'

import Image from 'next/image'
import { Select } from '@/components/ui/kit'
import { money } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import type { Opts, Product } from '@/lib/types'
import { cn } from '@/lib/utils'

export function OptionPicker({ p, opts, onChange }: { p: Product; opts: Opts; onChange: (o: Opts) => void }) {
  const t = useT()
  return (
    <>
      {p.axes.map((axis) => {
        const current = axis.values.find((v) => v.id === opts[axis.id])
        const pick = (id: string) => onChange({ ...opts, [axis.id]: id })
        if (axis.view === 'select')
          return (
            <Select key={axis.id} label={axis.name} value={opts[axis.id]} onChange={(e) => pick(e.target.value)}>
              {axis.values.map((v) => <option key={v.id} value={v.id}>{v.label}{v.stock === 'out' ? ` — ${t('немає')}` : ''}</option>)}
            </Select>
          )
        return (
          <fieldset key={axis.id}>
            <legend className="mb-2 text-sm">{t(axis.name)}: <b>{t(current?.label ?? '')}</b></legend>
            <div className="flex flex-wrap gap-2">
              {axis.values.map((v) => {
                const on = opts[axis.id] === v.id
                return (
                  <button key={v.id} type="button" aria-pressed={on} aria-label={`${t(v.label)}${v.stock === 'out' ? `, ${t('немає')}` : ''}`} onClick={() => pick(v.id)}
                    className={cn('rounded-lg border-2 text-left transition-colors', on ? 'border-primary' : 'border-border hover:border-input', v.stock === 'out' && 'border-dashed text-muted-foreground', axis.view === 'button' && 'grid h-11 min-w-12 place-items-center px-3 font-semibold', axis.view === 'card' && 'flex min-w-24 flex-1 flex-col px-3 py-2', axis.view === 'image' && 'size-18 p-1')}>
                    {axis.view === 'image' && v.image ? <Image src={v.image} alt="" width={64} height={64} className={cn(v.stock === 'out' && 'opacity-40')} /> : axis.view === 'card' ? (
                      <><b>{t(v.label)}</b><span className="text-sm">{money(p.price + (v.delta ?? 0))}</span>{v.note && <span className="text-sm text-muted-foreground">{t(v.note)}</span>}</>
                    ) : t(v.label)}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </>
  )
}
