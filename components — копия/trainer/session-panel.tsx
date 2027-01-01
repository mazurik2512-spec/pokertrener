'use client'

import { Check, RotateCcw, X } from 'lucide-react'
import { ACTION_META } from '@/lib/poker/meta'
import { resetStats } from '@/lib/poker/store'
import type { Action, Card, Stats } from '@/lib/poker/types'
import { CardRow } from '../poker/playing-card'

export interface HistoryEntry {
  id: string
  label: string
  hole: [Card, Card]
  board: Card[]
  scenarioName: string
  chosen: Action
  correct: Action
  ok: boolean
}

export function SessionPanel({ stats, history }: { stats: Stats; history: HistoryEntry[] }) {
  const accuracy = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0
  const items = [
    { label: 'Точность', value: `${accuracy}%` },
    { label: 'Серия', value: stats.streak },
    { label: 'Рекорд', value: stats.bestStreak },
    { label: 'Раздач', value: stats.total },
  ]

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Статистика</h2>
        <button
          type="button"
          onClick={() => window.confirm('Сбросить всю статистику?') && resetStats()}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" aria-hidden />
          Сбросить
        </button>
      </div>
      <dl className="grid grid-cols-4 gap-2">
        {items.map((it) => (
          <div key={it.label} className="flex flex-col gap-0.5 rounded-lg bg-background p-2.5">
            <dt className="text-[11px] text-muted-foreground">{it.label}</dt>
            <dd className="font-mono text-lg font-semibold">{it.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Последние раздачи</h3>
        {history.length === 0 ? (
          <p className="text-pretty rounded-lg bg-background p-3 text-sm leading-relaxed text-muted-foreground">
            Выберите действие кнопками под столом или клавишами 1–4. При ошибке здесь откроется разбор с
            матрицей стратегии.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-lg bg-background">
            {history.map((h) => (
              <li key={h.id} className="flex items-center gap-2.5 px-2.5 py-2">
                {h.ok ? (
                  <Check className="size-4 shrink-0 text-action-check" aria-label="Верно" />
                ) : (
                  <X className="size-4 shrink-0 text-destructive" aria-label="Ошибка" />
                )}
                <CardRow cards={h.hole} size="xs" />
                <CardRow cards={h.board} size="xs" />
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{h.scenarioName}</span>
                <span className="font-mono text-[11px]">
                  {h.ok ? (
                    ACTION_META[h.correct].label
                  ) : (
                    <>
                      <span className="text-muted-foreground line-through">{ACTION_META[h.chosen].label}</span>{' '}
                      {ACTION_META[h.correct].label}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
