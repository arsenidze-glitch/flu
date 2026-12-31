'use client'

import { useState } from 'react'
import { Face } from '@/components/brand/logo'
import { Area, Btn, Field, Select } from '@/components/ui/kit'
import { useT } from '@/lib/i18n'

export function ContactForm() {
  const t = useT()
  const [err, setErr] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)
  if (sent) return <div role="status" className="flex flex-col items-center justify-center gap-4 p-10 text-center"><Face mood="happy" className="text-primary" /><h2>{t('Дякуємо, отримали')}</h2><Btn tone="soft" onClick={() => setSent(false)}>{t('Написати ще')}</Btn></div>
  return (
    <form noValidate className="flex flex-col gap-4 p-6 lg:p-10" onSubmit={(e) => {
      e.preventDefault()
      const f = new FormData(e.currentTarget)
      const x: Record<string, string> = {}
      if (!String(f.get('name')).trim()) x.name = 'Вкажіть ім’я'
      if (!/^\S+@\S+\.\S+$/.test(String(f.get('email')))) x.email = 'Введіть коректну пошту'
      if (String(f.get('text')).trim().length < 10) x.text = 'Напишіть хоча б 10 символів'
      setErr(x)
      if (!Object.keys(x).length) setSent(true)
    }}>
      <h2>{t('Напишіть нам')}</h2>
      <Select label="Тема" name="topic">{['Питання фармацевту', 'Замовлення', 'Повернення', 'Співпраця'].map((x) => <option key={x}>{t(x)}</option>)}</Select>
      <Field label="Ім’я" name="name" autoComplete="given-name" required error={err.name} />
      <Field label="Електронна пошта" name="email" type="email" autoComplete="email" required error={err.email} />
      <Area label="Повідомлення" name="text" rows={5} error={err.text} />
      <Btn type="submit" size="lg" className="self-start">{t('Надіслати')}</Btn>
    </form>
  )
}
