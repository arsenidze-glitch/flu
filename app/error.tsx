'use client'

import { Btn, Empty } from '@/components/ui/kit'
import { useT } from '@/lib/i18n'

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useT()
  return <div className="wrap py-8"><Empty mood="sad" title="Щось пішло не так" text="Спробуйте оновити сторінку. Кошик і обране збережено."><Btn onClick={reset}>{t('Спробувати ще раз')}</Btn></Empty></div>
}
