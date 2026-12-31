'use client'

import Image from 'next/image'
import { useState } from 'react'
import { BtnLink, Modal, Rating } from '@/components/ui/kit'
import { defaultOpts, getProduct, money, resolve } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useUi } from '@/lib/store'
import { Capsule, CompareButton, FavButton } from './actions'
import { OptionPicker } from './option-picker'
import { Labels } from './product-card'
import { StockLine } from './stock'

export function QuickView({ id }: { id: string }) {
  const p = getProduct(id)!
  const [opts, setOpts] = useState(() => defaultOpts(p))
  const now = resolve(p, opts)
  const t = useT()
  return (
    <Modal title="Швидкий перегляд" onClose={() => useUi.getState().set({ quick: null })} className="max-w-4xl">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative aspect-square rounded-xl bg-muted p-8">
          <Image src={now.image} alt={p.name} width={500} height={500} className="pack" />
          <Labels p={p} className="absolute top-3 left-3" />
          <span className="absolute top-2 right-2 flex flex-col"><FavButton id={p.id} /><CompareButton id={p.id} /></span>
        </div>
        <div className="flex flex-col gap-4">
          <h3 className="text-2xl">{p.name}</h3>
          <Rating value={p.rating} count={p.reviews} />
          <OptionPicker p={p} opts={opts} onChange={setOpts} />
          <ul className="list-inside list-disc text-muted-foreground">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          <div className="mt-auto flex flex-col gap-2">
            <StockLine stock={now.stock} />
            {now.old && <s className="text-muted-foreground">{money(now.old)}</s>}
            <Capsule p={p} opts={opts} big />
            <BtnLink tone="ghost" href={`/product/${p.slug}`}>{t('Уся інформація про товар')}</BtnLink>
          </div>
        </div>
      </div>
    </Modal>
  )
}
