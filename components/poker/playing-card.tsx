import { cardSuit, SUIT_NAME, SUIT_SYMBOL } from '@/lib/poker/cards'
import type { Card } from '@/lib/poker/types'
import { cn } from '@/lib/utils'

const SUIT_BG = {
  s: 'bg-action-fold',
  h: 'bg-action-allin',
  d: 'bg-action-bet50',
  c: 'bg-action-check',
} as const

const SIZES = {
  xs: 'h-7 w-5 text-xs rounded-[3px]',
  sm: 'h-10 w-7 text-sm rounded',
  md: 'h-16 w-12 text-2xl rounded-md',
  lg: 'h-20 w-14 text-3xl rounded-lg sm:h-24 sm:w-[4.25rem] sm:text-4xl',
} as const

export function PlayingCard({ card, size = 'md' }: { card: Card; size?: keyof typeof SIZES }) {
  const suit = cardSuit(card)
  const rank = card[0]
  return (
    <div
      role="img"
      aria-label={`${rank === 'T' ? '10' : rank} ${SUIT_NAME[suit]}`}
      className={cn(
        'relative flex shrink-0 flex-col items-center justify-center font-mono font-bold text-foreground shadow-sm ring-1 ring-foreground/10',
        SUIT_BG[suit],
        SIZES[size],
      )}
    >
      <span className="leading-none">{rank}</span>
      {size !== 'xs' && (
        <span aria-hidden className="text-[0.5em] leading-none opacity-80">
          {SUIT_SYMBOL[suit]}
        </span>
      )}
    </div>
  )
}

export function CardRow({ cards, size = 'md' }: { cards: Card[]; size?: keyof typeof SIZES }) {
  return (
    <div className={cn('flex', size === 'xs' ? 'gap-0.5' : 'gap-1.5')}>
      {cards.map((c) => (
        <PlayingCard key={c} card={c} size={size} />
      ))}
    </div>
  )
}
