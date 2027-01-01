import { cn } from '@/lib/utils'

interface Option<T extends string> {
  value: T
  label: string
  color?: string
}

interface Props<T extends string> {
  value: T
  options: Option<T>[]
  onChange: (v: T) => void
  ariaLabel: string
  size?: 'sm' | 'md'
}

export function Segmented<T extends string>({ value, options, onChange, ariaLabel, size = 'md' }: Props<T>) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex flex-wrap gap-1 rounded-md bg-background p-0.5">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex items-center gap-1.5 rounded-[5px] font-medium transition-colors',
              size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
              active ? 'bg-secondary text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
            style={active && o.color ? { background: o.color, color: 'var(--foreground)' } : undefined}
          >
            {o.color && !active && (
              <span aria-hidden className="size-2 rounded-sm" style={{ background: o.color }} />
            )}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
