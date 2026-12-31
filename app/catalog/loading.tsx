import { Skeleton } from '@/components/ui/kit'

export default function Loading() {
  return (
    <div className="wrap grid gap-6 py-8 lg:grid-cols-[16.5rem_1fr]" aria-busy="true">
      <Skeleton className="hidden h-120 lg:block" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="flex flex-col gap-2"><Skeleton className="aspect-square" /><Skeleton className="h-5" /><Skeleton className="h-5 w-2/3" /><Skeleton className="h-11 rounded-full" /></div>)}</div>
    </div>
  )
}
