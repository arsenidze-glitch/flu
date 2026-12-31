'use client'

import { CardGrid, CardRail } from '@/components/product/product-card'
import { Head } from '@/components/ui/kit'
import { byIds, products } from '@/lib/catalog'
import { useShop } from '@/lib/store'

export function useRecommended(n = 6) {
  const viewed = useShop((s) => s.viewed)
  const fav = useShop((s) => s.fav)
  const seen = byIds([...fav, ...viewed])
  const subs = seen.map((p) => p.sub)
  const cats = seen.map((p) => p.cat)
  return products
    .filter((p) => p.stock === 'in' && !p.rx && !viewed.includes(p.id))
    .map((p) => ({ p, score: (subs.includes(p.sub) ? 4 : 0) + (cats.includes(p.cat) ? 2 : 0) + p.rating / 5 + (Number(p.id) % 7) / 10 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.p)
}

export function ForYou() {
  const items = useRecommended()
  const known = useShop((s) => s.viewed.length + s.fav.length > 0)
  return (
    <section className="wrap">
      <Head title={known ? 'Підібрали для вас' : 'Може знадобитися'} />
      <CardGrid items={items} />
    </section>
  )
}

export function Viewed({ skip }: { skip?: string }) {
  const items = byIds(useShop((s) => s.viewed)).filter((p) => p.id !== skip)
  if (!items.length) return null
  return (
    <section className="wrap">
      <Head title="Ви дивилися" href="/account/viewed" />
      <CardRail items={items} label="Ви дивилися" />
    </section>
  )
}
