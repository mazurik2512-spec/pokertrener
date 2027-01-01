import { ACTION_META } from '@/lib/poker/meta'
import { actionAmount, contextActions, fmtBB } from '@/lib/poker/strategy'
import type { Action, Scenario } from '@/lib/poker/types'
import { cn } from '@/lib/utils'

interface Props {
  scenario: Scenario
  disabled: boolean
  onAction: (a: Action) => void
  chosen: Action | null
  correct: Action | null
}

export function ActionBar({ scenario, disabled, onAction, chosen, correct }: Props) {
  const actions = contextActions(scenario.villainAction)
  return (
    <div className={cn('grid gap-2', actions.length === 3 ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-5')}>
      {actions.map((a, i) => {
        const amt = actionAmount(scenario, a)
        const isWrong = chosen === a && correct !== null && correct !== a
        const isCorrect = correct === a
        return (
          <button
            key={a}
            type="button"
            disabled={disabled}
            onClick={() => onAction(a)}
            className={cn(
              'group relative flex flex-col items-center justify-center gap-0.5 rounded-lg px-3 py-3 text-foreground transition-[filter,opacity,transform] enabled:hover:brightness-110 enabled:active:scale-[0.98] disabled:cursor-not-allowed',
              disabled && !isWrong && !isCorrect && 'opacity-40',
              isWrong && 'ring-2 ring-destructive ring-offset-2 ring-offset-background',
              isCorrect && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
            )}
            style={{ background: ACTION_META[a].color }}
          >
            <span className="text-sm font-semibold">{ACTION_META[a].label}</span>
            <span className="font-mono text-[11px] opacity-80">{amt !== null ? `${fmtBB(amt)}bb` : '—'}</span>
            <kbd className="absolute left-2 top-1.5 font-mono text-[10px] opacity-60">{i + 1}</kbd>
          </button>
        )
      })}
    </div>
  )
}
