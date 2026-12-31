/**
 * Single access point to product data. UI never imports data/* products directly,
 * so connecting a real backend means replacing the functions in this file.
 */
import { products } from '@/data/products'
import { brands, categories } from '@/data/taxonomy'
import type { CartLine, Opts, Product, Stock } from './types'

export { brands, categories, products }

const byId = new Map(products.map((p) => [p.id, p]))
const bySlug = new Map(products.map((p) => [p.slug, p]))

export const getProduct = (id: string) => byId.get(id)
export const getProductBySlug = (slug: string) => bySlug.get(slug)
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug)
export const getBrand = (slug: string) => brands.find((b) => b.slug === slug)
export const brandName = (slug: string) => getBrand(slug)?.name ?? slug
export const byIds = (ids: string[]) => ids.map(getProduct).filter((p): p is Product => !!p)
export const byTypes = (types: string[]) => types.map((t) => products.find((p) => p.type === t && p.stock !== 'out')).filter((p): p is Product => !!p)
export const sceneOf = (p: Product) => getCategory(p.cat)!.scene

export interface Scope {
  cat?: string
  sub?: string
  brand?: string
  sale?: boolean
  isNew?: boolean
  q?: string
}

export function scoped(scope: Scope): Product[] {
  const base = scope.q !== undefined ? searchProducts(scope.q) : products
  return base.filter(
    (p) =>
      (!scope.cat || p.cat === scope.cat) &&
      (!scope.sub || p.sub === scope.sub) &&
      (!scope.brand || p.brand === scope.brand) &&
      (!scope.sale || !!p.old) &&
      (!scope.isNew || !!p.isNew),
  )
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/ё/g, 'е')
    .replace(/[ыи]/g, 'и')
    .replace(/э/g, 'е')

const synonyms: Record<string, string> = {
  температура: 'жар', градусник: 'термометр', давление: 'тиск', тонометри: 'тонометр', витамин: 'вітамін', витамини: 'вітамін',
  горло: 'горл', насморк: 'ніс', нежить: 'ніс', кашель: 'каш', маска: 'маск', бинт: 'бинт', подгузники: 'підгузки', грелка: 'грілка',
  аллергия: 'алергія', магний: 'магній', цинк: 'цинк', пластир: 'пластир', глаза: 'оч', глаз: 'оч', ибупрофен: 'ібупрофен', ингалятор: 'небулайзер', інгалятор: 'небулайзер', крем: 'крем', аптечка: 'аптечк', омега: 'омега',
}
const synonymMap = new Map(Object.entries(synonyms).map(([k, v]) => [norm(k), norm(v)]))

const index = products.map((p) => {
  const c = getCategory(p.cat)!
  return { p, name: norm(p.name), text: norm([p.name, p.sku, c.name, c.subs.find((s) => s.slug === p.sub)?.name, p.form, p.audience, p.specs.map((s) => s[1]).join(' ')].join(' ')) }
})

export function searchProducts(query: string): Product[] {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return index
    .map(({ p, name, text }) => {
      let score = 0
      for (const w of words) {
        const alt = synonymMap.get(w)
        const hit = (t: string) => t.includes(w) || (!!alt && t.includes(alt))
        if (hit(name)) score += 3
        else if (hit(text)) score += 1
        else return { p, score: 0 }
      }
      return { p, score: score + (p.stock === 'out' ? 0 : 0.5) + (p.hit ? 0.2 : 0) }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p)
}

export function suggest(query: string) {
  const q = norm(query.trim())
  const found = searchProducts(query)
  const cats = categories
    .flatMap((c) => [{ name: c.name, href: `/catalog/${c.slug}`, image: c.image, parent: '' }, ...c.subs.map((s) => ({ name: s.name, href: `/catalog/${c.slug}/${s.slug}`, image: s.image, parent: c.name }))])
    .filter((c) => q && norm(c.name).includes(q))
  const subsOfFound = [...new Set(found.map((p) => `${p.cat}/${p.sub}`))].slice(0, 3).map((k) => {
    const [cat, sub] = k.split('/')
    const c = getCategory(cat)!
    const s = c.subs.find((x) => x.slug === sub)!
    return { name: s.name, href: `/catalog/${k}`, image: s.image, parent: c.name }
  })
  const seen = new Set<string>()
  return {
    products: found.slice(0, 5),
    total: found.length,
    categories: [...cats, ...subsOfFound].filter((c) => !seen.has(c.href) && seen.add(c.href)).slice(0, 4),
    brands: brands.filter((b) => q && norm(b.name).includes(q)).slice(0, 3),
  }
}

export const defaultOpts = (p: Product): Opts => Object.fromEntries(p.axes.map((a) => [a.id, a.values[0].id]))

const rank: Record<Stock, number> = { in: 0, low: 1, order: 2, out: 3 }

export function resolve(p: Product, opts: Opts) {
  const chosen = p.axes.map((a) => ({ axis: a, value: a.values.find((v) => v.id === opts[a.id]) ?? a.values[0] }))
  const delta = chosen.reduce((s, c) => s + (c.value.delta ?? 0), 0)
  const stock = chosen.reduce<Stock>((s, c) => (c.value.stock && rank[c.value.stock] > rank[s] ? c.value.stock : s), p.stock)
  const price = p.price + delta
  return {
    price,
    old: p.old ? Math.round((price * p.old) / p.price) : undefined,
    stock,
    image: chosen.find((c) => c.value.image)?.value.image ?? p.image,
    label: chosen.map((c) => c.value.label).join(' · '),
  }
}

export const lineKey = (l: Pick<CartLine, 'id' | 'opts'>) => `${l.id}:${Object.values(l.opts).join('.')}`

export function detailLines(lines: CartLine[]) {
  return lines.flatMap((line) => {
    const product = getProduct(line.id)
    return product ? [{ line, product, key: lineKey(line), ...resolve(product, line.opts) }] : []
  })
}

export const analogs = (p: Product, n = 8) =>
  products
    .filter((x) => x.id !== p.id && x.cat === p.cat && x.stock !== 'out' && !x.rx)
    .sort((a, b) => Number(b.type === p.type) - Number(a.type === p.type) || Number(b.sub === p.sub) - Number(a.sub === p.sub))
    .slice(0, n)

const pairs: Record<string, string[]> = {
  cold: ['Термометр електронний', 'Трав’яний чай', 'Вітамін C', 'Маски медичні тришарові'],
  medicine: ['Термометр електронний', 'Пробіотик', 'Маски медичні тришарові', 'Краплі для очей'],
  vitamins: ['Омега-3', 'Магній цитрат + B6', 'Пробіотик', 'Вітамін D3'],
  devices: ['Антисептик-спрей', 'Ватні диски', 'Пульсоксиметр', 'Аптечка'],
  'first-aid': ['Антисептик-спрей', 'Пластирі', 'Серветки марлеві стерильні', 'Термометр електронний'],
  skin: ['Ватні диски', 'Бальзам для губ', 'Крем для рук', 'Сонцезахисний крем'],
  kids: ['Крем під підгузок', 'Аспіратор назальний', 'Ватні диски', 'Термометр безконтактний'],
  hygiene: ['Крем для рук', 'Антисептик-спрей', 'Ватні диски', 'Зубна паста'],
  ortho: ['Бинт еластичний', 'Устілки ортопедичні', 'Грілка гумова', 'Бальзам зігрівальний'],
}
export const companions = (p: Product) => byTypes(pairs[p.cat].filter((t) => t !== p.type))

export const money = (n: number) => `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0₴`
export const plural = (n: number, one: string, few: string, many: string) => {
  const m = n % 100
  const d = n % 10
  return m > 10 && m < 20 ? many : d === 1 ? one : d > 1 && d < 5 ? few : many
}
