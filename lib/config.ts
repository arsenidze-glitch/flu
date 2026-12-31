export const site = {
  name: 'flu.com.ua',
  url: 'https://flu.com.ua',
  tagline: 'онлайн-аптека',
  title: 'flu.com.ua — онлайн-аптека з доставкою по Україні',
  description:
    'Ліки, вітаміни, медтехніка та догляд за шкірою. Консультація фармацевта, доставка по Україні та самовивіз.',
  phone: '0 800 000 000',
  phoneHref: 'tel:0800000000',
  email: 'hello@flu.com.ua',
  hours: 'щодня 8:00–22:00',
  address: 'м. Київ, вул. Прикладна, 1',
  license: 'номер і дата — додати перед запуском',
  freeDelivery: 700,
}

export const cities = ['Київ', 'Львів', 'Одеса', 'Дніпро', 'Харків', 'Вінниця', 'Полтава', 'Чернівці', 'Івано-Франківськ', 'Ужгород']

export const deliveryMethods = [
  { id: 'branch', name: 'Відділення пошти', note: '1–2 дні', price: 65, field: 'Номер відділення' },
  { id: 'locker', name: 'Поштомат', note: '1–2 дні', price: 55, field: 'Номер поштомата' },
  { id: 'courier', name: 'Кур’єр', note: 'сьогодні або завтра', price: 110, field: 'Вулиця, будинок, квартира' },
  { id: 'pickup', name: 'Самовивіз з аптеки', note: 'від 1 години', price: 0, field: 'Аптека' },
] as const

export const paymentMethods = [
  { id: 'card', name: 'Карткою онлайн', note: 'Visa, Mastercard' },
  { id: 'wallet', name: 'Apple Pay / Google Pay', note: 'в один дотик' },
  { id: 'cod', name: 'При отриманні', note: 'готівка або картка' },
] as const

export const promoCodes: Record<string, { label: string; percent?: number; amount?: number; min?: number; freeDelivery?: boolean }> = {
  FLU10: { label: 'Знижка 10%', percent: 10 },
  MALYNA: { label: '−50 ₴ від 500 ₴', amount: 50, min: 500 },
  LEMON: { label: 'Безкоштовна доставка', freeDelivery: true },
}
