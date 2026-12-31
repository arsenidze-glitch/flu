import { Crumbs } from '@/components/ui/kit'
import type { Doc } from '@/data/pages'

export function DocPage({ doc }: { doc: Doc }) {
  return (
    <div className="wrap">
      <Crumbs items={[[doc.title]]} />
      <h1>{doc.title}</h1>
      <p className="mt-4 max-w-3xl text-xl leading-snug text-pretty">{doc.lead}</p>
      <div className="mt-8 grid gap-8 border-t pt-8 lg:grid-cols-[17rem_1fr]">
        <nav aria-label="Зміст" className="self-start lg:sticky lg:top-28"><ul className="flex flex-col gap-1">{doc.sections.map((s, i) => <li key={s.h}><a href={`#s${i}`} className="block py-1 hover:text-primary hover:underline">{s.h}</a></li>)}</ul></nav>
        <div className="flex max-w-3xl flex-col gap-8 text-base leading-relaxed">{doc.sections.map((s, i) => <section key={s.h} id={`s${i}`}><h2 className="mb-2">{s.h}</h2>{s.p.map((p) => <p key={p} className="mb-2">{p}</p>)}</section>)}</div>
      </div>
    </div>
  )
}
