import { cn } from '@/lib/utils'

/**
 * flü: "l" is a thermometer, "ü" is a smiling face.
 * `level` (0..1) moves the mercury; the header binds it to free-delivery progress.
 */
export function Logo({ level = 0.45, className }: { level?: number; className?: string }) {
  return (
    <svg viewBox="4 0 106 65" role="img" aria-label="flu.com.ua" className={cn('logo-hover h-10 w-auto', className)} fill="none" strokeLinecap="round">
      <path d="M34 11.500h-2A12.500 12.500 0 0 0 19.500 24v33.500M10 29.500h21" stroke="currentColor" strokeWidth="11" />
      <path d="M48.500 11.500V50" stroke="currentColor" strokeWidth="14" />
      <circle cx="48.500" cy="52" r="11" fill="currentColor" />
      <path d="M48.500 11.500V48" className="stroke-background" strokeWidth="6" />
      <circle cx="48.500" cy="52" r="6.500" className="fill-destructive" />
      <path d="M48.500 13V50" className="logo-mercury stroke-destructive" strokeWidth="6" style={{ transform: `scaleY(${0.2 + 0.8 * Math.min(1, level)})` }} />
      <path d="M74 31v12.500a14 14 0 0 0 28 0V31" stroke="currentColor" strokeWidth="11" />
      <circle className="logo-eye" cx="79" cy="13" r="5.500" fill="currentColor" />
      <circle className="logo-eye" cx="97" cy="13" r="5.500" fill="currentColor" />
    </svg>
  )
}

/** The ü from the logo as a mood indicator for empty, success and error states. */
export function Face({ mood, className }: { mood: 'happy' | 'neutral' | 'sad' | 'sick'; className?: string }) {
  const mouth = { happy: 'M20 44v4a20 20 0 0 0 40 0v-4', neutral: 'M24 56h32', sad: 'M22 64v-2a18 18 0 0 1 36 0v2', sick: 'M24 56h32' }[mood]
  return (
    <svg viewBox="0 0 96 80" aria-hidden="true" className={cn('face-live w-28', className)} fill="none" strokeLinecap="round">
      <circle className="logo-eye" cx="27" cy="20" r="7.500" fill="currentColor" />
      <circle className="logo-eye" cx="53" cy="20" r="7.500" fill="currentColor" />
      <path d={mouth} stroke="currentColor" strokeWidth="14" />
      {mood === 'sick' && (
        <>
          <path d="M52 56 86 34" stroke="currentColor" strokeWidth="13" />
          <path d="M52 56 86 34" className="stroke-background" strokeWidth="6" />
          <path d="M52 56 74 41.800" className="stroke-destructive" strokeWidth="6" />
        </>
      )}
    </svg>
  )
}

export function Scale({ value, className, label }: { value: number; className?: string; label?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className={cn('relative h-5', className)}>
      <div className="ruler absolute inset-x-1 top-0 h-2.5 text-foreground/30" />
      <div className="absolute inset-x-0 bottom-0 h-2 rounded-full bg-foreground/15" />
      <div className="absolute bottom-0 left-0 h-2 min-w-3 rounded-full bg-destructive transition-[width] duration-700" style={{ width: `${pct}%` }} />
      <div className="absolute -bottom-0.5 left-0 size-3 rounded-full bg-destructive" />
    </div>
  )
}
