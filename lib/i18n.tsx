'use client'

import { ru } from '@/data/ru'
import { useShop } from './store'

/** Ukrainian strings are the keys; Russian is looked up with a fallback to the original. */
export function useT() {
  const lang = useShop((s) => s.lang)
  return (text: string) => (lang === 'ru' ? (ru[text] ?? text) : text)
}

export function T({ children }: { children: string }) {
  return <>{useT()(children)}</>
}
