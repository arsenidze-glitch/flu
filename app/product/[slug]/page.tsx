import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductView } from '@/components/product/product-view'
import { brandName, getProductBySlug } from '@/lib/catalog'
import { site } from '@/lib/config'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProductBySlug((await params).slug)
  return p ? { title: `${p.name} — купити за ${p.price} ₴`, description: p.description[0], openGraph: { images: [p.image] }, alternates: { canonical: `/product/${p.slug}` } } : {}
}

export default async function Page({ params }: Props) {
  const p = getProductBySlug((await params).slug)
  if (!p) notFound()
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.sku,
    image: site.url + p.image,
    description: p.description[0],
    brand: { '@type': 'Brand', name: brandName(p.brand) },
    offers: { '@type': 'Offer', price: p.price, priceCurrency: 'UAH', availability: `https://schema.org/${p.stock === 'out' ? 'OutOfStock' : p.stock === 'order' ? 'BackOrder' : 'InStock'}` },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <ProductView id={p.id} />
    </>
  )
}
