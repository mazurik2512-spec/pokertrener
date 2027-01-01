import { Check, Flame } from 'lucide-react'
import { ACTION_META, POT_TYPE_LABEL } from '@/lib/poker/meta'
import { fmtBB, tableMath, type DealtHand } from '@/lib/poker/strategy'
import type { Action, Scenario, Stats } from '@/lib/poker/types'
import { CardRow } from '../poker/playing-card'

function Seat({
  position,
  stack,
  label,
  hero,
}: {
  position: string
  stack: number
  label: string
  hero?: boolean
}) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-border bg-background/80 py-1 pl-1 pr-3">
      <span
        className={
          hero
            ? 'rounded-full bg-primary px-2 py-0.5 font-mono text-[11px] font-bold text-primary-foreground'
            : 'rounded-full bg-secondary px-2 py-0.5 font-mono text-[11px] font-bold text-foreground'
        }
      >
        {position}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-mono text-sm font-semibold">{fmtBB(stack)}bb</span>
    </div>
  )
}

function ActionChip({ children, tone }: { children: React.ReactNode; tone: 'check' | 'bet' }) {
  return (
    <span
      className="rounded-md px-2 py-1 font-mono text-xs font-semibold text-foreground"
      style={{ background: tone === 'check' ? 'var(--action-check)' : 'var(--action-bet50)' }}
    >
      {children}
    </span>
  )
}

interface Props {
  scenario: Scenario
  hand: DealtHand
  stats: Stats
  flash: Action | null
}

export function PokerTable({ scenario, hand, stats, flash }: Props) {
  const m = tableMath(scenario)
  const villainPos = scenario.position === 'SB' ? 'BB' : 'SB'
  const accuracy = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 className="truncate text-sm font-semibold">{scenario.name}</h2>
          <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {POT_TYPE_LABEL[scenario.potType]}
          </span>
          <span className="rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
            {scenario.stack}bb eff
          </span>
          <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            SPR {m.spr}
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="flex items-center gap-1" aria-label={`Серия: ${stats.streak}`}>
            <Flame className="size-3.5 text-primary" aria-hidden />
            <span className="font-semibold">{stats.streak}</span>
          </span>
          <span className="text-muted-foreground">
            Точность <span className="font-semibold text-foreground">{accuracy}%</span>
          </span>
        </div>
      </div>

      <div className="relative flex min-h-[340px] flex-col items-center justify-between gap-4 overflow-hidden rounded-[40px] border border-border bg-felt px-4 py-5 sm:min-h-[400px] sm:rounded-[200px] sm:px-10 sm:py-7">
        <div className="flex flex-col items-center gap-2">
          <Seat position={villainPos} stack={m.villainStack} label="Villain" />
          <div className="flex min-h-7 flex-wrap items-center justify-center gap-1.5">
            {scenario.villainAction === 'check' && <ActionChip tone="check">{villainPos}: Check</ActionChip>}
            {scenario.villainAction === 'bet' && (
              <>
                {scenario.position === 'BB' && <ActionChip tone="check">Hero: Check</ActionChip>}
                <ActionChip tone="bet">
                  {villainPos}: Bet {fmtBB(m.bet)}bb ({scenario.villainBetPct}%)
                </ActionChip>
              </>
            )}
            {scenario.villainAction === 'none' && (
              <span className="text-xs text-muted-foreground">Hero ходит первым</span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2.5">
          <div className="font-mono text-xs text-muted-foreground">
            Банк <span className="text-sm font-semibold text-foreground">{fmtBB(m.pot)}bb</span>
            {m.bet > 0 && <span> + {fmtBB(m.bet)}bb</span>}
          </div>
          <CardRow cards={hand.board} size="md" />
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <CardRow cards={hand.hole} size="lg" />
            {flash && (
              <div
                role="status"
                className="absolute inset-0 flex items-center justify-center gap-1 rounded-lg bg-background/70 text-sm font-semibold text-action-check animate-in fade-in zoom-in-95"
              >
                <Check className="size-4" aria-hidden />
                {ACTION_META[flash].label}
              </div>
            )}
          </div>
          <Seat position={scenario.position} stack={m.heroStack} label="Hero" hero />
        </div>
      </div>
    </div>
  )
}
