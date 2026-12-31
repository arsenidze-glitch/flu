'use client'

import { Star } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { Area, Btn, Field, Fold, Modal, Rating } from '@/components/ui/kit'
import { productReviews, questions } from '@/data/content'
import { useT } from '@/lib/i18n'
import { useShop, useUi } from '@/lib/store'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

export function StarsInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const t = useT()
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{t('Ваша оцінка')}</legend>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="grid size-11 place-items-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-ring">
            <input type="radio" name="stars" value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" aria-label={`${n} / 5`} />
            <Star className={cn('size-7', n <= value ? 'fill-accent stroke-foreground' : 'stroke-input')} />
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function ReviewForm({ onClose, onSend }: { onClose: () => void; onSend: (r: { name: string; text: string; rating: number }) => void }) {
  const t = useT()
  const user = useShop((s) => s.user)
  const [stars, setStars] = useState(5)
  const [err, setErr] = useState<{ name?: string; text?: string }>({})
  return (
    <Modal title="Залишити відгук" onClose={onClose} className="max-w-lg">
      <form noValidate className="flex flex-col gap-4" onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const name = String(f.get('name')).trim()
        const text = String(f.get('text')).trim()
        const next = { name: name ? undefined : 'Вкажіть ім’я', text: text.length > 9 ? undefined : 'Напишіть хоча б 10 символів' }
        setErr(next)
        if (next.name || next.text) return
        onSend({ name, text, rating: stars })
        onClose()
        useUi.getState().toast({ text: 'Дякуємо за відгук!' })
      }}>
        <StarsInput value={stars} onChange={setStars} />
        <Field label="Ім’я" name="name" autoComplete="given-name" required defaultValue={user?.name} error={err.name} />
        <Area label="Що сподобалося, а що ні?" name="text" error={err.text} />
        <Btn type="submit">{t('Надіслати відгук')}</Btn>
      </form>
    </Modal>
  )
}

export function Reviews({ p }: { p: Product }) {
  const t = useT()
  const [filter, setFilter] = useState<number | 'photo' | null>(null)
  const [form, setForm] = useState(false)
  const [own, setOwn] = useState<typeof productReviews>([])
  const all = [...own, ...productReviews]
  const shown = all.filter((r) => filter === null || (filter === 'photo' ? r.photo : r.rating === filter))
  const five = Math.round((p.rating - 3.6) * 65)
  const share: Record<number, number> = { 5: five, 4: Math.round((96 - five) * 0.75), 3: 0, 2: 2, 1: 2 }
  share[3] = 100 - share[5] - share[4] - 4
  return (
    <section id="reviews" className="border-t py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2>{t('Відгуки')} <span className="text-muted-foreground">{p.reviews + own.length}</span></h2><Btn tone="soft" onClick={() => setForm(true)}>{t('Залишити відгук')}</Btn></div>
      <div className="grid gap-8 md:grid-cols-[17rem_1fr]">
        <div className="self-start">
          <p className="font-heading text-6xl leading-none font-extrabold">{p.rating.toFixed(1).replace('.', ',')}</p>
          <div className="ruler mt-3 h-2.5 text-foreground/40" />
          {[5, 4, 3, 2, 1].map((n) => (
            <button key={n} type="button" aria-pressed={filter === n} onClick={() => setFilter(filter === n ? null : n)} className={cn('flex h-9 w-full items-center gap-3 rounded text-sm hover:bg-muted', filter === n && 'bg-accent text-accent-foreground')}>
              <span className="w-4 font-semibold">{n}</span><span className="h-2 flex-1 rounded-full bg-secondary"><span className="block h-2 rounded-full bg-destructive" style={{ width: `${share[n]}%` }} /></span><span className="w-9 text-right text-muted-foreground">{share[n]}%</span>
            </button>
          ))}
          <button type="button" aria-pressed={filter === 'photo'} onClick={() => setFilter(filter === 'photo' ? null : 'photo')} className={cn('mt-3 h-9 rounded-full border px-4 text-sm font-semibold', filter === 'photo' && 'border-primary bg-primary text-primary-foreground')}>{t('З фото')}</button>
        </div>
        <ul>
          {shown.map((r) => (
            <li key={r.name + r.date + r.text} className="flex gap-4 border-b py-4 first:pt-0">
              <div className="flex-1"><p className="flex flex-wrap items-center gap-x-3"><b>{r.name}</b><Rating value={r.rating} /><span className="text-sm text-muted-foreground">{r.date}</span></p><p className="mt-1.5">{r.text}</p>{r.plus && <p className="mt-1 text-sm text-muted-foreground">{t('Переваги')}: {r.plus.toLowerCase()}</p>}</div>
              {r.photo && <Image src={p.image} alt={`${t('Фото покупця')} ${r.name}`} width={88} height={88} className="size-22 rotate-2 rounded-lg border bg-muted object-cover" />}
            </li>
          ))}
          {!shown.length && <li className="py-6 text-muted-foreground">{t('Відгуків із такою оцінкою поки немає.')}</li>}
        </ul>
      </div>
      {form && <ReviewForm onClose={() => setForm(false)} onSend={(r) => setOwn([{ ...r, date: t('щойно'), plus: '', photo: false }, ...own])} />}
    </section>
  )
}

export function Questions() {
  const t = useT()
  const [asked, setAsked] = useState<string[]>([])
  const [error, setError] = useState('')
  return (
    <section id="questions" className="border-t py-8">
      <h2 className="mb-2">{t('Питання')}</h2>
      {asked.map((q) => <div key={q} className="border-b py-3"><b>{q}</b><p className="text-sm text-muted-foreground">{t('Фармацевт відповість протягом дня')}</p></div>)}
      {questions.map((q, i) => <Fold key={q.q} title={q.q} open={i === 0}><p>{q.a}</p><p className="mt-1 text-sm text-muted-foreground">{t('Відповідає фармацевт flu.com.ua')}</p></Fold>)}
      <form noValidate className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start" onSubmit={(e) => {
        e.preventDefault()
        const el = e.currentTarget
        const q = String(new FormData(el).get('q')).trim()
        if (q.length < 5) return setError('Сформулюйте питання докладніше')
        setError('')
        setAsked([q, ...asked])
        el.reset()
      }}>
        <Field label="Поставити питання" name="q" className="flex-1" error={error} />
        <Btn type="submit" tone="soft" className="sm:mt-6.5">{t('Запитати')}</Btn>
      </form>
    </section>
  )
}
