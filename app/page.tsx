import { ArrowRight, BadgeCheck, Clock3, Snowflake, Store } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Kit } from '@/components/home/kit'
import { ForYou, Viewed } from '@/components/home/personal'
import { SymptomPicker } from '@/components/home/symptom-picker'
import { Capsules } from '@/components/home/capsule'
import { CardGrid, CardRail, ProductRow } from '@/components/product/product-card'
import { BtnLink, Head, Rating } from '@/components/ui/kit'
import { articles, promotions, shopReviews } from '@/data/content'
import { brands, byTypes, categories, getProduct, money, products, scoped } from '@/lib/catalog'
import { T } from '@/lib/i18n'

export default async function Home({ searchParams }: { searchParams: Promise<{ symptom?: string }> }) {
  const { symptom } = await searchParams
  const hits = products.filter((p) => p.hit && p.stock !== 'out')
  const fresh = scoped({ isNew: true }).filter((p) => p.stock !== 'out')
  const sale = scoped({ sale: true }).filter((p) => p.stock !== 'out')
  const week = getProduct('1045')!
  const [lead, ...posts] = articles
  const perks = [
    { icon: BadgeCheck, title: 'Перевірені постачальники', text: 'Копію сертифіката надішлемо за номером замовлення' },
    { icon: Clock3, title: 'Самовивіз від 1 години', text: 'Повідомимо, щойно все буде зібрано' },
    { icon: Snowflake, title: 'Температурний режим', text: 'Чутливі товари їдуть у термопакеті' },
    { icon: Store, title: 'Фармацевт на зв’язку', text: 'Щодня з 8:00 до 22:00, без роботів' },
  ]

  return (
    <div className="flex flex-col gap-12 pt-4 lg:gap-16">
      <section aria-labelledby="hero" className="wrap grid gap-3 lg:grid-cols-12 lg:grid-rows-2 lg:gap-4">
        <div className="relative isolate flex min-h-96 flex-col justify-between overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground sm:min-h-108 lg:col-span-7 lg:row-span-2 lg:p-9">
          <Image src="/scenes/hero.webp" alt="" fill priority sizes="(min-width:1024px) 60vw, 100vw" className="-z-10 object-cover object-[72%_50%] sm:object-right" />
          <div className="max-w-60 sm:max-w-sm">
            <h1 id="hero" className="text-4xl sm:text-5xl"><T>Чай, малина, лимон. Решта — у нас.</T></h1>
            <p className="mt-4 text-lg leading-snug max-sm:max-w-44"><T>Сезонна аптечка зі знижками до 30%</T></p>
          </div>
          <div className="flex flex-wrap gap-2">
            <BtnLink tone="lemon" size="lg" href="/promotions/winter-kit"><T>Зібрати аптечку</T></BtnLink>
            <BtnLink tone="light" size="lg" href="#symptoms" className="max-sm:hidden"><T>Знайти за симптомом</T></BtnLink>
          </div>
        </div>
        <Link href="/promotions/vitamins-week" className="group relative isolate flex min-h-52 items-end overflow-hidden rounded-xl bg-accent p-5 text-accent-foreground lg:col-span-5">
          <Image src="/scenes/vitamins.webp" alt="" fill sizes="(min-width:1024px) 40vw, 100vw" className="-z-10 object-cover transition-transform duration-500 group-hover:scale-105" />
          <span className="flex max-w-72 items-center gap-3 rounded-lg bg-background p-3.5 pl-4">
            <span><b className="font-heading text-xl leading-tight font-extrabold"><T>Вітаміни на всю зиму</T></b><br /><T>Запас на два місяці й довше</T></span>
            <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
        <div className="flex flex-col gap-3 rounded-xl border-2 border-foreground p-4 sm:flex-row lg:col-span-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="text-xl md:text-xl"><T>Товар тижня</T></h2>
            <Link href={`/product/${week.slug}`} className="mt-1 leading-snug hover:text-primary">{week.name}</Link>
            <Image src={week.image} alt="" width={170} height={170} className="mx-auto my-auto w-36" />
            <Capsules id={week.id} />
          </div>
        </div>
        <Link href="/promotions/malyna" className="group flex flex-col justify-between overflow-hidden rounded-xl bg-destructive p-4 text-destructive-foreground lg:col-span-2">
          <span className="font-heading text-2xl leading-none font-extrabold text-balance"><T>−50 ₴ за словом MALYNA</T></span>
          <span className="mx-auto my-3 rounded-full bg-background p-3 transition-transform group-hover:-rotate-6"><Image src="/p/13-1.webp" alt="" width={110} height={110} className="rounded-full" /></span>
          <span className="text-sm"><T>У кошику від 500 ₴</T></span>
        </Link>
      </section>

      <section className="wrap">
        <Head title="Каталог" href="/catalog" link="Увесь каталог" />
        <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4 xl:grid-cols-6">
          {categories.map((c, i) => (
            <div key={c.slug} className={i === 0 ? 'relative isolate col-span-2 row-span-2 min-h-72 overflow-hidden rounded-xl' : i === 3 || i === 5 ? 'group relative col-span-2 flex min-h-40 overflow-hidden rounded-xl bg-muted' : 'group relative flex min-h-40 flex-col justify-between overflow-hidden rounded-xl bg-muted'}>
              {i === 0 ? (
                <>
                  <Image src={c.scene} alt="" fill sizes="(min-width:1280px) 33vw, 100vw" className="-z-10 object-cover" />
                  <div className="absolute inset-x-3 bottom-3 rounded-lg bg-background p-4">
                    <Link href={`/catalog/${c.slug}`} className="font-heading text-2xl font-extrabold hover:text-primary"><T>{c.name}</T></Link>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">{c.subs.map((s) => <Link key={s.slug} href={`/catalog/${c.slug}/${s.slug}`} className="underline decoration-input underline-offset-4 hover:text-primary"><T>{s.name}</T></Link>)}</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="relative z-10 p-3.5">
                    <Link href={`/catalog/${c.slug}`} className="font-heading text-lg leading-tight font-extrabold after:absolute after:inset-0 hover:text-primary"><T>{c.name}</T></Link>
                    {(i === 3 || i === 5) && <p className="mt-1 max-w-44 text-sm text-muted-foreground"><T>{c.subs[0].name}</T>, <T>{c.subs[1].name}</T>, <T>{c.subs[2].name}</T></p>}
                  </div>
                  <Image src={c.image} alt="" width={200} height={200} className={i === 3 || i === 5 ? 'pack ml-auto h-40 w-auto self-end transition-transform duration-300 group-hover:scale-105' : 'pack -mt-4 ml-auto w-28 transition-transform duration-300 group-hover:scale-105'} />
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      <SymptomPicker initial={symptom} key={symptom} />

      <section className="wrap grid gap-8 xl:grid-cols-[1fr_23rem]">
        <div className="min-w-0">
          <Head title="Хіти продажів" href="/search?q=вітамін" link="Більше вітамінів" />
          <CardGrid items={hits.slice(0, 5)} className="2xl:grid-cols-5" />
        </div>
        <aside className="rounded-xl bg-muted p-5">
          <h2 className="mb-4 text-2xl md:text-2xl"><T>Цього тижня беруть частіше</T></h2>
          <ol className="flex flex-col gap-3">
            {hits.slice(5, 10).map((p, i) => <li key={p.id} className="flex items-center gap-3"><b className="w-5 font-heading text-2xl font-extrabold text-primary">{i + 1}</b><div className="min-w-0 flex-1 [&_a:first-child]:bg-background"><ProductRow p={p} /></div></li>)}
          </ol>
        </aside>
      </section>

      <section className="bg-accent py-9 text-accent-foreground">
        <div className="wrap grid gap-6 lg:grid-cols-[17rem_1fr]">
          <div className="flex flex-col items-start gap-3">
            <h2 className="text-4xl leading-none md:text-4xl"><T>Ціни збили, як температуру</T></h2>
            <p><T>Знижки вже враховано. Код вводити не треба.</T></p>
            <BtnLink href="/sale" className="lg:mt-auto"><T>Увесь розпродаж</T> <ArrowRight className="size-4" /></BtnLink>
          </div>
          <div className="min-w-0 rounded-xl bg-background p-4"><CardRail items={sale.slice(0, 10)} label="Розпродаж" /></div>
        </div>
      </section>

      <Kit items={byTypes(['Аптечка', 'Парацетамол', 'Термометр електронний', 'Антисептик-спрей', 'Пластирі', 'Бинт еластичний', 'Спрей назальний з морською водою', 'Серветки марлеві стерильні'])} />

      <section className="wrap">
        <Head title="Новинки" href="/new" />
        <CardGrid items={fresh.slice(0, 6)} />
      </section>

      <section className="wrap">
        <Head title="Бренди" href="/brands" link="Усі бренди" />
        <ul className="grid grid-cols-2 overflow-hidden rounded-xl border sm:grid-cols-4 lg:grid-cols-7">
          {brands.map((b) => (
            <li key={b.slug} className="-mr-px -mb-px border-r border-b">
              <Link href={`/brands/${b.slug}`} className="flex h-24 flex-col items-center justify-center transition-colors hover:bg-primary hover:text-primary-foreground">
                <span className="font-heading text-2xl font-extrabold">{b.name}</span><span className="text-sm opacity-75"><T>{b.focus}</T></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <ForYou />

      <section aria-label="Переваги" className="border-y">
        <ul className="wrap grid gap-x-8 gap-y-5 py-7 sm:grid-cols-2 xl:grid-cols-4">
          {perks.map(({ icon: Icon, title, text }) => <li key={title} className="flex gap-3"><Icon className="size-7 shrink-0 text-primary" /><p><b><T>{title}</T></b><br /><span className="text-muted-foreground"><T>{text}</T></span></p></li>)}
        </ul>
      </section>

      <section className="wrap">
        <Head title="Поради без паніки" href="/blog" link="Усі статті" />
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Link href={`/blog/${lead.slug}`} className="group grid overflow-hidden rounded-xl bg-muted sm:grid-cols-2">
            <Image src={lead.image} alt="" width={700} height={700} className="h-full min-h-64 object-cover" />
            <span className="flex flex-col gap-3 p-6"><span className="text-sm text-muted-foreground"><T>{lead.topic}</T> · {lead.minutes} <T>хв</T></span><span className="font-heading text-3xl leading-none font-extrabold text-balance group-hover:text-primary">{lead.title}</span><span>{lead.lead}</span></span>
          </Link>
          <ul className="flex flex-col justify-between gap-3">
            {posts.slice(0, 4).map((a) => (
              <li key={a.slug}><Link href={`/blog/${a.slug}`} className="group flex items-center gap-4"><Image src={a.image} alt="" width={110} height={80} className="h-20 w-28 rounded-lg object-cover" /><span><b className="font-heading text-lg leading-tight font-extrabold group-hover:text-primary">{a.title}</b><br /><span className="text-sm text-muted-foreground"><T>{a.topic}</T> · {a.minutes} <T>хв</T></span></span></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap grid gap-8 lg:grid-cols-[18rem_1fr]">
        <div>
          <h2><T>Що кажуть покупці</T></h2>
          <Link href="/reviews" className="mt-3 inline-block font-semibold text-primary hover:underline"><T>Усі відгуки</T></Link>
        </div>
        <div className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          {shopReviews.slice(0, 3).map((r) => <figure key={r.name} className="flex flex-col gap-2"><Rating value={r.rating} /><blockquote className="text-lg leading-snug">«{r.text}»</blockquote><figcaption className="text-sm text-muted-foreground">{r.name}, <T>{r.city}</T></figcaption></figure>)}
        </div>
      </section>

      <Viewed />

      <section className="wrap">
        <Head title="Діють зараз" href="/promotions" link="Усі акції" />
        <ul className="grid gap-x-8 md:grid-cols-3">{promotions.slice(0, 3).map((p) => <li key={p.slug} className="border-t py-3"><Link href={`/promotions/${p.slug}`} className="font-semibold hover:text-primary">{p.title}</Link><p className="text-sm text-muted-foreground"><T>до</T> {p.until}</p></li>)}</ul>
        <div className="mt-8 columns-1 gap-10 text-muted-foreground md:columns-2">
          <h2 className="mb-2 text-xl text-foreground md:text-xl">Онлайн-аптека flu.com.ua: ліки та товари для здоров’я з доставкою</h2>
          <p className="mb-3">У каталозі flu.com.ua зібрані безрецептурні препарати, вітаміни, медична техніка, товари для догляду за шкірою, дитячий асортимент та ортопедія. Шукайте за назвою, діючою речовиною або симптомом, порівнюйте форми випуску й дозування.</p>
          <p className="mb-3">Замовлення від {money(700)} доставляємо безкоштовно у відділення, поштомат або кур’єром. Рецептурні препарати можна забронювати й отримати в аптеці за електронним рецептом.</p>
          <p>Інформація на сайті має довідковий характер і не замінює консультації лікаря. Перед застосуванням будь-якого засобу прочитайте інструкцію.</p>
        </div>
      </section>
    </div>
  )
}
