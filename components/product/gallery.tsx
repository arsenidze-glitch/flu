'use client'

import { ChevronLeft, ChevronRight, Expand, Play } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Modal } from '@/components/ui/kit'
import { sceneOf } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

type Shot = { kind: 'photo' | 'detail' | 'scene' | 'video'; src: string; label: string }

export function Gallery({ p, image, dim }: { p: Product; image: string; dim?: boolean }) {
  const t = useT()
  const [i, setI] = useState(0)
  const [full, setFull] = useState(false)
  const [zoom, setZoom] = useState<string | null>(null)
  const touch = useRef(0)
  const shots: Shot[] = [
    { kind: 'photo', src: image, label: 'Загальний вигляд' },
    { kind: 'detail', src: image, label: 'Крупний план' },
    { kind: 'scene', src: sceneOf(p), label: 'У використанні' },
    ...(p.video ? [{ kind: 'video' as const, src: p.video, label: 'Відео' }] : []),
  ]
  useEffect(() => setI(0), [image])
  const shot = shots[i]
  const step = (d: number) => setI((i + d + shots.length) % shots.length)
  const arrow = 'grid size-11 place-items-center rounded-full bg-background shadow-md hover:bg-accent'

  const picture = (s: Shot, large: boolean) =>
    s.kind === 'video' ? (
      <video src={s.src} controls autoPlay muted loop playsInline poster={image} aria-label={`${t('Відео')}: ${p.name}`} className="size-full object-contain" />
    ) : (
      <Image src={s.src} alt={`${p.name}: ${t(s.label)}`} width={800} height={800} priority={!large} className={cn('size-full', s.kind === 'scene' ? 'object-cover' : 'object-contain', s.kind === 'photo' && 'p-[7%]', s.kind === 'detail' && 'scale-[1.9]', s.kind !== 'scene' && 'pack', dim && 'opacity-60 grayscale')} />
    )

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row" onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}>
      <div className="no-bar flex gap-2 overflow-x-auto sm:flex-col">
        {shots.map((s, n) => (
          <button key={s.label} type="button" aria-label={t(s.label)} aria-pressed={n === i} onClick={() => setI(n)} className={cn('relative size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted lg:size-18', n === i ? 'border-primary' : 'border-transparent hover:border-input')}>
            <Image src={s.kind === 'video' ? image : s.src} alt="" width={72} height={72} className={cn('size-full object-cover', s.kind === 'detail' && 'scale-[1.9]', s.kind !== 'scene' && 'pack')} />
            {s.kind === 'video' && <span className="absolute inset-0 grid place-items-center bg-foreground/50 text-background"><Play className="size-5 fill-current" /></span>}
          </button>
        ))}
      </div>
      <div className="relative aspect-square min-w-0 flex-1 overflow-hidden rounded-xl bg-muted" onTouchStart={(e) => { touch.current = e.touches[0].clientX }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 45) step(d < 0 ? 1 : -1) }}>
        {shot.kind === 'video' ? picture(shot, false) : (
          <button type="button" aria-label={t('Відкрити на весь екран')} onClick={() => setFull(true)} onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`) }} onPointerLeave={() => setZoom(null)} className="size-full cursor-zoom-in!">
            <span className="block size-full transition-transform duration-200" style={zoom && shot.kind === 'photo' ? { transform: 'scale(1.8)', transformOrigin: zoom } : undefined}>{picture(shot, false)}</span>
          </button>
        )}
        {shot.kind !== 'video' && <span className="pointer-events-none absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-background"><Expand className="size-4.5" /></span>}
      </div>
      {full && (
        <Modal side="full" title={p.name} onClose={() => setFull(false)}>
          <div className="flex h-full flex-col gap-4">
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-muted">
              <div className="mx-auto aspect-square h-full max-w-full overflow-hidden">{picture(shot, true)}</div>
              <button type="button" aria-label={t('Попереднє фото')} onClick={() => step(-1)} className={cn(arrow, 'absolute top-1/2 left-3')}><ChevronLeft /></button>
              <button type="button" aria-label={t('Наступне фото')} onClick={() => step(1)} className={cn(arrow, 'absolute top-1/2 right-3')}><ChevronRight /></button>
            </div>
            <p className="text-center text-sm">{t(shot.label)} · {i + 1} / {shots.length}</p>
          </div>
        </Modal>
      )}
    </div>
  )
}
