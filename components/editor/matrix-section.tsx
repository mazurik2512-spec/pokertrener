'use client'

import { RefreshCw, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { combosOf } from '@/lib/poker/cards'
import { categorize, describeCategory } from '@/lib/poker/evaluate'
import { ACTION_META, BUCKET_NAME } from '@/lib/poker/meta'
import { updateScenario } from '@/lib/poker/store'
import { actionForCategory, buildMatrix, coerceAction, contextActions, generateBoard } from '@/lib/poker/strategy'
import type { Action, Card, Scenario } from '@/lib/poker/types'
import { ActionLegend, HandMatrix } from '../poker/hand-matrix'
import { CardRow } from '../poker/playing-card'
import { Segmented } from '../poker/segmented'

export function MatrixSection({ scenario: base }: { scenario: Scenario }) {
  const [seed, setSeed] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [stackPick, setStackPick] = useState<number | null>(null)
  const previewStack = Math.min(base.stackTo, Math.max(base.stack, stackPick ?? base.stack))
  const s = useMemo(() => ({ ...base, stack: previewStack }), [base, previewStack])
  const fixed = s.flop?.length === 3
  const flopKey = s.flop?.join('') ?? ''

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const board = useMemo(() => generateBoard(s), [s.texture, flopKey, seed])
  const cells = useMemo(() => buildMatrix(s, board), [s, board])
  const stacks = Array.from({ length: base.stackTo - base.stack + 1 }, (_, i) => base.stack + i)

  return (
    <section aria-labelledby="matrix-title" className="mx-auto flex w-full max-w-[600px] flex-col gap-3 rounded-xl border border-border bg-card p-4 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:self-start xl:overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 id="matrix-title" className="text-sm font-semibold">
            Матрица 13×13
          </h2>
          <p className="text-xs text-muted-foreground">Клик по руке — точечное переопределение</p>
        </div>
        <div className="flex items-center gap-2">
          {stacks.length > 1 && (
            <label className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="sr-only">Стек для превью</span>
              <select
                value={previewStack}
                onChange={(e) => setStackPick(Number(e.target.value))}
                className="rounded-md border border-input bg-background px-1.5 py-1 font-mono text-xs text-foreground"
              >
                {stacks.map((n) => (
                  <option key={n} value={n}>
                    {n}bb
                  </option>
                ))}
              </select>
            </label>
          )}
          <CardRow cards={board} size="sm" />
          {!fixed && (
            <button
              type="button"
              onClick={() => setSeed((n) => n + 1)}
              aria-label="Сгенерировать другой борд"
              title="Другой борд"
              className="flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <RefreshCw className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <HandMatrix cells={cells} selected={selected} onSelect={(l) => setSelected((cur) => (cur === l ? null : l))} />
      <ActionLegend actions={contextActions(s.villainAction)} />

      {selected && <OverridePanel scenario={s} label={selected} board={board} onClose={() => setSelected(null)} />}
    </section>
  )
}

function OverridePanel({
  scenario: s,
  label,
  board,
  onClose,
}: {
  scenario: Scenario
  label: string
  board: Card[]
  onClose: () => void
}) {
  const ov = s.overrides[label]
  const actions = contextActions(s.villainAction)
  const combos = combosOf(label).filter(([a, b]) => !board.includes(a) && !board.includes(b))
  const cats = [...new Map(combos.map((c) => {
    const cat = categorize(c, board)
    return [describeCategory(cat), { bucket: cat.bucket, act: actionForCategory(s, cat, board) }] as const
  })).entries()]

  const setOverride = (p: Partial<{ action: Action; note: string }>) =>
    updateScenario(s.id, (cur) => {
      const prev = cur.overrides[label] ?? { action: actions[0], note: '' }
      return { ...cur, overrides: { ...cur.overrides, [label]: { ...prev, ...p } } }
    })

  const clear = () =>
    updateScenario(s.id, (cur) => {
      const { [label]: _removed, ...rest } = cur.overrides
      return { ...cur, overrides: rest }
    })

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-3 animate-in fade-in">
      <div className="flex items-center justify-between">
        <h3 className="font-mono text-base font-semibold">{label}</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      {combos.length > 0 ? (
        <div className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Категории на этом борде:</span>
          <ul className="flex flex-wrap gap-1.5">
            {cats.map(([desc, { bucket, act }]) => (
              <li key={desc} className="rounded bg-secondary px-2 py-1">
                {desc}{' '}
                <span className="font-mono" style={{ color: ACTION_META[act].color }}>
                  → {ACTION_META[act].label}
                </span>
                <span className="sr-only"> ({BUCKET_NAME[bucket]})</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Все комбинации заблокированы бордом.</p>
      )}

      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">
          {ov ? 'Переопределение активно (на любом борде)' : 'Сейчас действует правило категории. Выберите действие для переопределения:'}
        </span>
        <Segmented
          size="sm"
          ariaLabel={`Переопределение для ${label}`}
          value={(ov ? coerceAction(ov.action, s.villainAction) : '') as Action}
          onChange={(action) => setOverride({ action })}
          options={actions.map((a) => ({ value: a, label: ACTION_META[a].label, color: ACTION_META[a].color }))}
        />
      </div>

      {ov && (
        <>
          <label className="sr-only" htmlFor="ov-note">
            Пояснение для {label}
          </label>
          <textarea
            id="ov-note"
            rows={2}
            maxLength={1000}
            value={ov.note}
            placeholder={`Почему ${label} играется именно так`}
            onChange={(e) => setOverride({ note: e.target.value })}
            className="resize-y rounded-md border border-input bg-card px-3 py-2 text-sm leading-relaxed placeholder:text-muted-foreground/60"
          />
          <button
            type="button"
            onClick={clear}
            className="self-start text-xs text-destructive underline-offset-2 hover:underline"
          >
            Сбросить переопределение
          </button>
        </>
      )}
    </div>
  )
}
