'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Btn, Field } from '@/components/ui/kit'
import { useT } from '@/lib/i18n'
import { useShop } from '@/lib/store'

type Mode = 'login' | 'register' | 'recover'
const copy = {
  login: { title: 'Вхід', button: 'Увійти', text: 'Замовлення, бонуси та адреси чекають на вас.' },
  register: { title: 'Реєстрація', button: 'Створити кабінет', text: 'Одразу нарахуємо 50 бонусів на перше замовлення.' },
  recover: { title: 'Відновлення пароля', button: 'Надіслати посилання', text: 'Вкажіть пошту, з якою ви реєструвалися.' },
}

export function AuthForm({ mode, next = '/account' }: { mode: Mode; next?: string }) {
  const t = useT()
  const router = useRouter()
  const [err, setErr] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const c = copy[mode]
  return (
    <div className="wrap py-6">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl border md:grid-cols-2">
        <Image src="/scenes/pharmacist.webp" alt="" width={600} height={700} className="hidden h-full object-cover md:block" priority />
        <div className="flex flex-col gap-5 p-6 md:p-10">
          <div><h1>{t(c.title)}</h1><p className="mt-2 text-muted-foreground">{t(c.text)}</p></div>
          {sent ? <p role="status" className="rounded-lg bg-accent p-4 text-accent-foreground">{t('Якщо така пошта зареєстрована, на неї прийде посилання для нового пароля.')}</p> : (
            <form noValidate className="flex flex-col gap-4" onSubmit={async (e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              const v = (k: string) => String(f.get(k) ?? '').trim()
              const x: Record<string, string> = {}
              if (!/^\S+@\S+\.\S+$/.test(v('email'))) x.email = 'Введіть коректну пошту'
              if (mode !== 'recover' && v('password').length < 8) x.password = 'Щонайменше 8 символів'
              if (mode === 'register' && !v('name')) x.name = 'Вкажіть ім’я'
              setErr(x)
              if (Object.keys(x).length) return
              setBusy(true)
              await new Promise((r) => setTimeout(r, 700))
              setBusy(false)
              if (mode === 'recover') return setSent(true)
              useShop.getState().set({ user: { name: v('name') || v('email').split('@')[0], email: v('email'), phone: v('phone') } })
              router.push(next)
            }}>
              {mode === 'register' && <><Field label="Ім’я та прізвище" name="name" autoComplete="name" required error={err.name} /><Field label="Телефон" name="phone" type="tel" autoComplete="tel" placeholder="067 123 45 67" /></>}
              <Field label="Електронна пошта" name="email" type="email" autoComplete="email" required error={err.email} />
              {mode !== 'recover' && <Field label="Пароль" name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required error={err.password} hint={mode === 'register' ? 'Щонайменше 8 символів' : undefined} />}
              <Btn type="submit" size="lg" loading={busy}>{t(c.button)}</Btn>
            </form>
          )}
          <p className="text-sm text-muted-foreground">{t('Демо-версія: дані зберігаються лише у вашому браузері, пароль не зберігається.')}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t pt-4 text-sm font-semibold text-primary">
            {mode !== 'login' && <Link href="/login" className="hover:underline">{t('Увійти')}</Link>}
            {mode !== 'register' && <Link href="/register" className="hover:underline">{t('Створити кабінет')}</Link>}
            {mode !== 'recover' && <Link href="/recover" className="hover:underline">{t('Забули пароль?')}</Link>}
          </div>
        </div>
      </div>
    </div>
  )
}
