import { RANKS, SUIT_NAME, SUIT_SYMBOL, SUITS } from '@/lib/poker/cards'
import type { Card } from '@/lib/poker/types'
import { cn } from '@/lib/utils'
import { CardRow } from '../poker/playing-card'

const SUIT_COLOR = {
  s: 'var(--action-fold)',
  h: 'var(--action-allin)',
  d: 'var(--action-bet50)',
  c: 'var(--action-check)',
} as const

export function CardPicker({ value, onChange }: { value: Card[]; onChange: (v: Card[]) => void }) {
  const toggle = (c: Card) => {
    if (value.includes(c)) onChange(value.filter((x) => x !== c))
    else if (value.length < 3) onChange([...value, c])
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-background p-3 sm:flex-row sm:items-start">
      <div className="flex min-w-[140px] flex-col gap-2">
        <span className="text-xs text-muted-foreground">Выбрано {value.length}/3</span>
        {value.length ? <CardRow cards={value} size="sm" /> : null}
        {value.length < 3 && (
          <span className="text-pretty text-xs leading-relaxed text-muted-foreground">
            Пока не выбрано 3 карты, используется случайный флоп.
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 overflow-x-auto">
        {SUITS.map((suit) => (
          <div key={suit} className="flex gap-1">
            {RANKS.map((r) => {
              const c = r + suit
              const on = value.includes(c)
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${r} ${SUIT_NAME[suit]}`}
                  disabled={!on && value.length >= 3}
                  onClick={() => toggle(c)}
                  className={cn(
                    'flex h-8 w-7 shrink-0 flex-col items-center justify-center rounded font-mono text-xs font-semibold leading-none transition-opacity disabled:opacity-25',
                    on ? 'text-foreground ring-2 ring-primary' : 'bg-secondary text-muted-foreground hover:text-foreground',
                  )}
                  style={on ? { background: SUIT_COLOR[suit] } : undefined}
                >
                  {r}
                  <span aria-hidden className="text-[9px]" style={on ? undefined : { color: SUIT_COLOR[suit] }}>
                    {SUIT_SYMBOL[suit]}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
