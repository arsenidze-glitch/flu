export type Stock = 'in' | 'low' | 'order' | 'out'

export interface OptionValue {
  id: string
  label: string
  delta?: number
  stock?: Stock
  image?: string
  note?: string
}

export interface Axis {
  id: string
  name: string
  view: 'button' | 'card' | 'image' | 'select'
  values: OptionValue[]
}

export interface Product {
  id: string
  sku: string
  slug: string
  name: string
  type: string
  brand: string
  cat: string
  sub: string
  image: string
  price: number
  old?: number
  rating: number
  reviews: number
  stock: Stock
  hit?: boolean
  isNew?: boolean
  rx?: boolean
  medicine?: boolean
  video?: string
  form: string
  audience: string
  country: string
  axes: Axis[]
  specs: [string, string][]
  highlights: string[]
  description: string[]
}

export interface Subcategory {
  slug: string
  name: string
  image: string
}

export interface Category {
  slug: string
  name: string
  image: string
  scene: string
  subs: Subcategory[]
  text: string
}

export interface Brand {
  slug: string
  name: string
  country: string
  focus: string
  text: string
}

export type Opts = Record<string, string>

export interface CartLine {
  id: string
  opts: Opts
  qty: number
}

export interface Order {
  id: string
  date: string
  status: number
  lines: CartLine[]
  total: number
  delivery: string
  address: string
  payment: string
  failed?: boolean
}
