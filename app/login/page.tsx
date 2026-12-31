import type { Metadata } from 'next'
import { AuthForm } from '@/components/account/auth-form'

export const metadata: Metadata = { title: 'Вхід', robots: { index: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  return <AuthForm mode="login" next={next === '/checkout' ? next : '/account'} />
}
