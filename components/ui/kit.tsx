'use client'

import { ChevronDown, ChevronRight, Minus, Plus, Star, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'
import { Face } from '@/components/brand/logo'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const tones = {
  primary: 'bg-primary text-primary-foreground hover:bg-foreground',
  outline: 'border border-input bg-background text-foreground hover:border-primary hover:text-primary',
  soft: 'bg-secondary text-secondary-foreground hover:bg-border',
  lemon: 'bg-accent text-accent-foreground hover:bg-foreground hover:text-background',
  light: 'bg-background text-foreground hover:bg-accent hover:text-accent-foreground',
  ghost: 'text-foreground hover:bg-secondary',
}
const sizes = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-5', lg: 'h-13 px-6 text-base' }

export function btn(tone: keyof typeof tones = 'primary', size: keyof typeof sizes = 'md', className?: string) {
  return cn('inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold transition-colors active:translate-y-px disabled:pointer-events-none disabled:opacity-50', tones[tone], sizes[size], className)
}

type BtnProps = { tone?: keyof typeof tones; size?: keyof typeof sizes; loading?: boolean }
export function Btn({ tone, size, loading, className, children, ...rest }: BtnProps & ComponentProps<'button'>) {
  return (
    <button type="button" {...rest} disabled={rest.disabled || loading} aria-busy={loading} className={btn(tone, size, className)}>
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  )
}
export function BtnLink({ tone, size, className, ...rest }: Omit<BtnProps, 'loading'> & ComponentProps<typeof Link>) {
  return <Link {...rest} className={btn(tone, size, className)} />
}

export function Field({ label, error, hint, className, ...rest }: { label: string; error?: string; hint?: string } & ComponentProps<'input'>) {
  const id = useId()
  const t = useT()
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {t(label)}
        {rest.required && <span className="text-destructive"> *</span>}
      </label>
      <input id={id} {...rest} className="field" aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} />
      {(error || hint) && (
        <p id={`${id}-note`} className={cn('text-sm', error ? 'text-destructive' : 'text-muted-foreground')}>
          {t(error ?? hint!)}
        </p>
      )}
    </div>
  )
}

export function Area({ label, error, className, ...rest }: { label: string; error?: string } & ComponentProps<'textarea'>) {
  const id = useId()
  const t = useT()
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {t(label)}
      </label>
      <textarea id={id} rows={3} {...rest} aria-invalid={!!error} className="field h-auto py-2.5" />
      {error && <p className="text-sm text-destructive">{t(error)}</p>}
    </div>
  )
}

export function Select({ label, hideLabel, className, children, ...rest }: { label: string; hideLabel?: boolean } & ComponentProps<'select'>) {
  const id = useId()
  const t = useT()
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-sm font-medium'}>
        {t(label)}
      </label>
      <span className="relative">
        <select id={id} {...rest} className="field cursor-pointer appearance-none pr-9">
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute top-3.5 right-3 size-4" />
      </span>
    </div>
  )
}

export function Check({ children, className, ...rest }: ComponentProps<'input'>) {
  return (
    <label className={cn('flex min-h-8 items-center gap-2.5 text-[15px] has-disabled:opacity-50', className)}>
      <input type="checkbox" {...rest} className="size-5 shrink-0 accent-primary" />
      {children}
    </label>
  )
}

export function Switch({ children, ...rest }: ComponentProps<'input'>) {
  return (
    <label className="flex items-center justify-between gap-4 py-3">
      <span>{children}</span>
      <input type="checkbox" role="switch" {...rest} className="peer sr-only" />
      <span className="relative h-7 w-12 shrink-0 rounded-full bg-input transition-colors after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-background after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring" />
    </label>
  )
}

const sides = {
  center: 'm-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-3xl rounded-xl [animation:pop_.25s]',
  right: 'ml-auto h-dvh w-full max-w-md [animation:from-right_.28s_ease-out]',
  left: 'mr-auto h-dvh w-[calc(100%-2.5rem)] max-w-sm [animation:from-left_.28s_ease-out]',
  bottom: 'mt-auto max-h-[92dvh] w-full rounded-t-xl [animation:from-bottom_.28s_ease-out]',
  full: 'h-dvh w-full',
}
/** Native dialog: focus trap, Escape and inert background come from the platform. Mount it only while open. */
export function Modal({ side = 'center', title, onClose, children, footer, className, hideTitle }: { side?: keyof typeof sides; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; className?: string; hideTitle?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const t = useT()
  useEffect(() => {
    const el = ref.current
    if (el && !el.open) el.showModal()
    return () => el?.close()
  }, [])
  return (
    <dialog ref={ref} aria-label={t(title)} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => e.target === ref.current && onClose()} className={cn('fixed inset-0 overflow-hidden bg-background text-foreground', sides[side], className)}>
      <div className="flex h-full max-h-[inherit] flex-col">
        <div className={cn('flex shrink-0 items-center justify-between gap-4 px-4 py-3 md:px-5', !hideTitle && 'border-b')}>
          <h2 className={cn('text-xl md:text-xl', hideTitle && 'sr-only')}>{t(title)}</h2>
          <button type="button" onClick={onClose} aria-label={t('Закрити')} className="-mr-1 ml-auto grid size-10 place-items-center rounded-full hover:bg-secondary">
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 md:px-5">{children}</div>
        {footer && <div className="shrink-0 border-t p-4 md:px-5">{footer}</div>}
      </div>
    </dialog>
  )
}

export function Crumbs({ items }: { items: [string, string?][] }) {
  const t = useT()
  return (
    <nav aria-label={t('Навігація сторінкою')} className="no-bar overflow-x-auto py-3 text-sm whitespace-nowrap text-muted-foreground">
      <ol className="flex items-center gap-1.5">
        {([['Головна', '/'], ...items] as [string, string?][]).map(([name, href], i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5" />}
            {href ? <Link href={href} className="hover:text-primary">{t(name)}</Link> : <span aria-current="page" className="text-foreground">{t(name)}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function Fold({ title, children, open, className }: { title: ReactNode; children: ReactNode; open?: boolean; className?: string }) {
  return (
    <details open={open} className={cn('group/fold border-b', className)}>
      <summary className="flex min-h-12 list-none items-center justify-between gap-3 py-2 font-semibold hover:text-primary">
        {title}
        <ChevronDown className="size-4 shrink-0 transition-transform group-open/fold:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  )
}

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-sm', className)}>
      <Star className="size-4 fill-accent stroke-foreground/60" aria-hidden="true" />
      <b className="font-semibold">{value.toFixed(1).replace('.', ',')}</b>
      {count !== undefined && <span className="text-muted-foreground">({count})</span>}
    </span>
  )
}

export function Stepper({ value, onChange, min = 1, className }: { value: number; onChange: (n: number) => void; min?: number; className?: string }) {
  const t = useT()
  return (
    <div className={cn('inline-flex h-11 items-center rounded-full bg-secondary', className)}>
      <button type="button" aria-label={t('Зменшити кількість')} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid size-11 place-items-center rounded-full hover:text-primary disabled:opacity-40">
        <Minus className="size-4" />
      </button>
      <span aria-live="polite" className="min-w-6 flex-1 text-center font-semibold tabular-nums">{value}</span>
      <button type="button" aria-label={t('Збільшити кількість')} disabled={value >= 99} onClick={() => onChange(value + 1)} className="grid size-11 place-items-center rounded-full hover:text-primary disabled:opacity-40">
        <Plus className="size-4" />
      </button>
    </div>
  )
}

export function Empty({ mood = 'neutral', title, text, children }: { mood?: 'happy' | 'neutral' | 'sad' | 'sick'; title: string; text: string; children?: ReactNode }) {
  const t = useT()
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-muted px-4 py-12 text-center">
      <Face mood={mood} className="w-24 text-primary" />
      <h2>{t(title)}</h2>
      <p className="max-w-md text-pretty text-muted-foreground">{t(text)}</p>
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}

export function Head({ title, href, link = 'Дивитися всі', children }: { title: string; href?: string; link?: string; children?: ReactNode }) {
  const t = useT()
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h2>{t(title)}</h2>
      {children}
      {href && (
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          {t(link)} <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  )
}

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-lg bg-secondary', className)} />
