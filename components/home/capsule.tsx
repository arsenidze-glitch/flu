'use client'

import { Capsule } from '@/components/product/actions'
import { defaultOpts, getProduct } from '@/lib/catalog'

export function Capsules({ id }: { id: string }) {
  const p = getProduct(id)!
  return <Capsule p={p} opts={defaultOpts(p)} />
}
