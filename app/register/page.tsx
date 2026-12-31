import type { Metadata } from 'next'
import { AuthForm } from '@/components/account/auth-form'

export const metadata: Metadata = { title: 'Реєстрація', robots: { index: false } }

export default function Page() {
  return <AuthForm mode="register" />
}
