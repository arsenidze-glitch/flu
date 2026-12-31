import { Face } from '@/components/brand/logo'
import { ForYou } from '@/components/home/personal'
import { BtnLink } from '@/components/ui/kit'
import { T } from '@/lib/i18n'

export default function NotFound() {
  return (
    <div className="flex flex-col gap-12 pt-6">
      <div className="wrap flex flex-col items-center gap-4 py-10 text-center">
        <Face mood="sick" className="w-52 text-primary" />
        <h1 className="text-5xl"><T>Сторінка захворіла</T></h1>
        <p className="max-w-md text-lg"><T>Помилка 404. Такої адреси немає або її перенесли. Пошук і каталог здорові.</T></p>
        <div className="flex flex-wrap justify-center gap-2"><BtnLink href="/catalog"><T>До каталогу</T></BtnLink><BtnLink tone="outline" href="/"><T>На головну</T></BtnLink></div>
      </div>
      <ForYou />
    </div>
  )
}
