'use client'

import { ACTION_META, BUCKETS } from '@/lib/poker/meta'
import { updateScenario } from '@/lib/poker/store'
import { coerceAction, contextActions } from '@/lib/poker/strategy'
import type { Action, BucketId, Scenario } from '@/lib/poker/types'
import { Segmented } from '../poker/segmented'

export function BucketRules({ scenario: s }: { scenario: Scenario }) {
  const actions = contextActions(s.villainAction)
  const setRule = (id: BucketId, p: Partial<{ action: Action; note: string }>) =>
    updateScenario(s.id, (cur) => ({ ...cur, rules: { ...cur.rules, [id]: { ...cur.rules[id], ...p } } }))

  return (
    <section aria-labelledby="rules-title" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-0.5">
        <h2 id="rules-title" className="text-sm font-semibold">
          Стратегия по категориям рук
        </h2>
        <p className="text-xs text-muted-foreground">
          {s.villainAction === 'bet'
            ? 'Мы отвечаем на ставку: Fold, Call или All-in.'
            : 'Мы действуем первыми или после чека: Check, Bet или All-in.'}
        </p>
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {BUCKETS.map((b) => {
          const rule = s.rules[b.id]
          return (
            <li key={b.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-col">
                  <span className="text-sm font-medium">{b.name}</span>
                  <span className="text-[11px] text-muted-foreground">{b.hint}</span>
                </div>
                <Segmented
                  size="sm"
                  ariaLabel={`Действие: ${b.name}`}
                  value={coerceAction(rule.action, s.villainAction)}
                  onChange={(action) => setRule(b.id, { action })}
                  options={actions.map((a) => ({ value: a, label: ACTION_META[a].label, color: ACTION_META[a].color }))}
                />
              </div>
              <label className="sr-only" htmlFor={`note-${b.id}`}>
                Пояснение к правилу: {b.name}
              </label>
              <textarea
                id={`note-${b.id}`}
                rows={2}
                maxLength={1000}
                value={rule.note}
                placeholder="Пояснение к правилу — почему эта категория играется именно так"
                onChange={(e) => setRule(b.id, { note: e.target.value })}
                className="resize-y rounded-md border border-input bg-background px-3 py-2 text-sm leading-relaxed placeholder:text-muted-foreground/60"
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
