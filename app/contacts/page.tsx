import type { Metadata } from 'next'
import { ContactForm } from '@/components/content/contact-form'
import { Crumbs } from '@/components/ui/kit'
import { site } from '@/lib/config'
import { T } from '@/lib/i18n'

export const metadata: Metadata = { title: 'Контакти', description: `Телефон ${site.phone}, пошта ${site.email}.` }

export default function Page() {
  return (
    <div className="wrap">
      <Crumbs items={[['Контакти']]} />
      <div className="grid overflow-hidden rounded-xl border lg:grid-cols-2">
        <div className="flex flex-col gap-8 bg-primary p-6 text-primary-foreground lg:p-10">
          <h1 className="text-5xl"><T>Контакти</T></h1>
          <div><p><T>Фармацевт на зв’язку</T> <T>{site.hours}</T></p><a href={site.phoneHref} className="font-heading text-4xl font-extrabold hover:text-accent md:text-5xl">{site.phone}</a></div>
          <div><p><T>Пошта</T></p><a href={`mailto:${site.email}`} className="text-xl font-semibold underline underline-offset-4 hover:text-accent">{site.email}</a></div>
          <address className="not-italic"><p><T>Аптека й самовивіз</T></p><p className="text-xl font-semibold"><T>{site.address}</T></p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-accent"><T>Відкрити на мапі</T></a></address>
          <p className="mt-auto rounded-lg bg-destructive p-4 text-destructive-foreground"><T>Гострий біль, важке дихання, втрата свідомості — телефонуйте 103.</T></p>
        </div>
        <ContactForm />
      </div>
    </div>
  )
}
