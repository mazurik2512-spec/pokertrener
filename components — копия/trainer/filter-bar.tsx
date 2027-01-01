'use client'

import { Check } from 'lucide-react'
import { updateTrainer } from '@/lib/poker/store'
import type { AppData } from '@/lib/poker/types'
import { cn } from '@/lib/utils'

const STACKS = Array.from({ length: 11 }, (_, i) => i + 5)

export function FilterBar({ data, poolSize }: { data: AppData; poolSize: number }) {
  const { scenarios, trainer } = data

  const toggle = (id: string) => {
    const sel = trainer.selectedIds.includes(id)
      ? trainer.selectedIds.filter((x) => x !== id)
      : [...trainer.selectedIds, id]
    updateTrainer({ selectedIds: sel })
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 md:flex-row md:items-center md:justify-between">
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="sr-only">Сценарии для микса</legend>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Микс</span>
          <button
            type="button"
            onClick={() =>
              updateTrainer({
                selectedIds:
                  trainer.selectedIds.length === scenarios.length ? [] : scenarios.map((s) => s.id),
              })
            }
            className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          >
            {trainer.selectedIds.length === scenarios.length ? 'Снять все' : 'Выбрать все'}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {scenarios.map((s) => {
            const checked = trainer.selectedIds.includes(s.id)
            const outOfRange = s.stackTo < trainer.stackMin || s.stack > trainer.stackMax
            return (
              <label
                key={s.id}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                  checked
                    ? 'border-primary/60 bg-primary/10 text-foreground'
                    : 'border-border text-muted-foreground hover:text-foreground',
                  outOfRange && 'opacity-50',
                )}
              >
                <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(s.id)} />
                <span
                  aria-hidden
                  className={cn(
                    'flex size-3.5 items-center justify-center rounded-[3px] border',
                    checked ? 'border-primary bg-primary text-primary-foreground' : 'border-input',
                  )}
                >
                  {checked && <Check className="size-2.5" strokeWidth={3} />}
                </span>
                <span className="truncate">{s.name}</span>
                <span className="font-mono text-muted-foreground">
                  {s.stackTo > s.stack ? `${s.stack}–${s.stackTo}` : s.stack}bb
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="flex shrink-0 items-center gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium uppercase tracking-wide text-muted-foreground">Стек</span>
          <label className="sr-only" htmlFor="stack-min">
            Минимальный стек
          </label>
          <select
            id="stack-min"
            value={trainer.stackMin}
            onChange={(e) => {
              const v = Number(e.target.value)
              updateTrainer({ stackMin: v, stackMax: Math.max(v, trainer.stackMax) })
            }}
            className="rounded-md border border-input bg-background px-2 py-1 font-mono"
          >
            {STACKS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span className="text-muted-foreground">–</span>
          <label className="sr-only" htmlFor="stack-max">
            Максимальный стек
          </label>
          <select
            id="stack-max"
            value={trainer.stackMax}
            onChange={(e) => {
              const v = Number(e.target.value)
              updateTrainer({ stackMax: v, stackMin: Math.min(v, trainer.stackMin) })
            }}
            className="rounded-md border border-input bg-background px-2 py-1 font-mono"
          >
            {STACKS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span className="text-muted-foreground">bb</span>
        </div>
        <span className="rounded-md bg-secondary px-2 py-1 font-mono text-xs text-muted-foreground">
          {poolSize} в миксе
        </span>
      </div>
    </div>
  )
}
